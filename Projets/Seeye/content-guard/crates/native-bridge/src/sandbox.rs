//! Windows AppContainer + job object. No unrestricted fallback on any setup failure.
use serde_json::{Value, json};
use std::{
    ffi::c_void,
    fs::File,
    io,
    mem::{size_of, zeroed},
    os::windows::io::FromRawHandle,
    path::Path,
    ptr::{null, null_mut},
};
use windows_sys::Win32::{
    Foundation::*,
    Security::{Authorization::ConvertSidToStringSidW, Isolation::*, *},
    System::{JobObjects::*, Pipes::CreatePipe, ProcessStatus::*, Threading::*},
};

pub const PROFILE: &str = "Seeye.LocalWorker.v2";
fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(Some(0)).collect()
}
fn ok(b: i32) -> io::Result<()> {
    if b == 0 {
        Err(io::Error::last_os_error())
    } else {
        Ok(())
    }
}
struct Handle(HANDLE);
impl Drop for Handle {
    fn drop(&mut self) {
        if !self.0.is_null() {
            unsafe {
                CloseHandle(self.0);
            }
        }
    }
}
#[allow(dead_code)] // Native host uses this; the diagnostic launcher deliberately does not.
pub struct InferenceLock(Handle);
#[allow(dead_code)]
impl InferenceLock {
    pub fn acquire() -> io::Result<Self> {
        unsafe {
            let handle = Handle(CreateMutexW(
                null(),
                0,
                wide("Local\\Seeye.LocalWorker.v2.SingleInference").as_ptr(),
            ));
            if handle.0.is_null() {
                return Err(io::Error::last_os_error());
            }
            match WaitForSingleObject(handle.0, 2000) {
                WAIT_OBJECT_0 | WAIT_ABANDONED => Ok(Self(handle)),
                _ => Err(io::Error::other("inference_lock_busy")),
            }
        }
    }
}
impl Drop for InferenceLock {
    fn drop(&mut self) {
        unsafe {
            ReleaseMutex(self.0.0);
        }
    }
}
struct Sid(PSID);
impl Drop for Sid {
    fn drop(&mut self) {
        unsafe {
            FreeSid(self.0);
        }
    }
}
fn sid(create: bool) -> io::Result<Sid> {
    let name = wide(PROFILE);
    let mut ptr = null_mut();
    unsafe {
        if create {
            let result = CreateAppContainerProfile(
                name.as_ptr(),
                name.as_ptr(),
                name.as_ptr(),
                null(),
                0,
                &mut ptr,
            );
            if result >= 0 {
                return Ok(Sid(ptr));
            }
            if result as u32 != 0x800700b7 {
                return Err(io::Error::other(format!(
                    "CreateAppContainerProfile HRESULT {result:#x}"
                )));
            }
        }
        let result = DeriveAppContainerSidFromAppContainerName(name.as_ptr(), &mut ptr);
        if result < 0 {
            return Err(io::Error::other(format!(
                "AppContainer SID HRESULT {result:#x}"
            )));
        }
    }
    Ok(Sid(ptr))
}
#[allow(dead_code)] // Used by the separate provisioning/diagnostic binary.
pub fn prepare_profile() -> io::Result<String> {
    let s = sid(true)?;
    let mut ptr = null_mut();
    unsafe {
        ok(ConvertSidToStringSidW(s.0, &mut ptr))?;
        let mut n = 0;
        while *ptr.add(n) != 0 {
            n += 1;
        }
        let text = String::from_utf16_lossy(std::slice::from_raw_parts(ptr, n));
        LocalFree(ptr.cast());
        Ok(text)
    }
}
#[allow(dead_code)]
pub fn remove_profile() -> io::Result<()> {
    let result = unsafe { DeleteAppContainerProfile(wide(PROFILE).as_ptr()) };
    if result < 0 {
        Err(io::Error::other(format!(
            "Delete profile HRESULT {result:#x}"
        )))
    } else {
        Ok(())
    }
}
fn pipe(parent_reads: bool) -> io::Result<(File, Handle)> {
    unsafe {
        let mut a = null_mut();
        let mut b = null_mut();
        let sa = SECURITY_ATTRIBUTES {
            nLength: size_of::<SECURITY_ATTRIBUTES>() as u32,
            lpSecurityDescriptor: null_mut(),
            bInheritHandle: 1,
        };
        ok(CreatePipe(&mut a, &mut b, &sa, 0))?;
        let (parent, child) = if parent_reads { (a, b) } else { (b, a) };
        let child = Handle(child);
        let parent = File::from_raw_handle(parent);
        // Access via a temporary borrowed raw handle, retaining ownership in File.
        use std::os::windows::io::AsRawHandle;
        ok(SetHandleInformation(
            parent.as_raw_handle(),
            HANDLE_FLAG_INHERIT,
            0,
        ))?;
        Ok((parent, child))
    }
}
struct Attributes {
    _storage: Vec<usize>,
    ptr: LPPROC_THREAD_ATTRIBUTE_LIST,
}
impl Drop for Attributes {
    fn drop(&mut self) {
        unsafe {
            DeleteProcThreadAttributeList(self.ptr);
        }
    }
}
impl Attributes {
    fn new(count: u32) -> io::Result<Self> {
        unsafe {
            let mut bytes = 0;
            InitializeProcThreadAttributeList(null_mut(), count, 0, &mut bytes);
            let mut storage = vec![0usize; bytes.div_ceil(size_of::<usize>())];
            let ptr = storage.as_mut_ptr().cast();
            ok(InitializeProcThreadAttributeList(ptr, count, 0, &mut bytes))?;
            Ok(Self {
                _storage: storage,
                ptr,
            })
        }
    }
    fn set<T>(&self, key: u32, value: &T) -> io::Result<()> {
        unsafe {
            ok(UpdateProcThreadAttribute(
                self.ptr,
                0,
                key as usize,
                (value as *const T).cast(),
                size_of::<T>(),
                null_mut(),
                null(),
            ))
        }
    }
}
pub struct Child {
    process: Handle,
    job: Handle,
    #[allow(dead_code)]
    pub startup_timings: Value,
    pub stdin: Option<File>,
    pub stdout: Option<File>,
    pub stderr: Option<File>,
}
impl Child {
    pub fn spawn(runtime: &Path, script: &str, memory_mb: usize, cpu_ms: i64) -> io::Result<Self> {
        let started = std::time::Instant::now();
        if !matches!(
            script,
            "real_worker.py" | "probe_worker.py" | "mock_worker.py"
        ) {
            return Err(io::Error::other("worker_not_allowlisted"));
        }
        let runtime = runtime.canonicalize()?;
        let python = runtime.join("python.exe");
        let worker = runtime.join(script);
        if !python.is_file() || !worker.is_file() {
            return Err(io::Error::other("runtime_missing"));
        }
        let s = sid(false)?;
        let (stdin, child_in) = pipe(false)?;
        let (stdout, child_out) = pipe(true)?;
        let (stderr, child_err) = pipe(true)?;
        unsafe {
            let job = Handle(CreateJobObjectW(null(), null()));
            if job.0.is_null() {
                return Err(io::Error::last_os_error());
            }
            let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = zeroed();
            limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
                | JOB_OBJECT_LIMIT_ACTIVE_PROCESS
                | JOB_OBJECT_LIMIT_PROCESS_MEMORY
                | JOB_OBJECT_LIMIT_PROCESS_TIME;
            limits.BasicLimitInformation.ActiveProcessLimit = 1;
            limits.BasicLimitInformation.PerProcessUserTimeLimit = cpu_ms * 10_000;
            limits.ProcessMemoryLimit = memory_mb * 1024 * 1024;
            ok(SetInformationJobObject(
                job.0,
                JobObjectExtendedLimitInformation,
                (&limits as *const JOBOBJECT_EXTENDED_LIMIT_INFORMATION).cast(),
                size_of_val(&limits) as u32,
            ))?;
            let mut rate: JOBOBJECT_CPU_RATE_CONTROL_INFORMATION = zeroed();
            rate.ControlFlags =
                JOB_OBJECT_CPU_RATE_CONTROL_ENABLE | JOB_OBJECT_CPU_RATE_CONTROL_HARD_CAP;
            rate.Anonymous.CpuRate = 2000; // 20% of total system CPU scheduling capacity.
            ok(SetInformationJobObject(
                job.0,
                JobObjectCpuRateControlInformation,
                (&rate as *const JOBOBJECT_CPU_RATE_CONTROL_INFORMATION).cast(),
                size_of_val(&rate) as u32,
            ))?;
            let attrs = Attributes::new(3)?;
            let caps = SECURITY_CAPABILITIES {
                AppContainerSid: s.0,
                Capabilities: null_mut(),
                CapabilityCount: 0,
                Reserved: 0,
            };
            attrs.set(PROC_THREAD_ATTRIBUTE_SECURITY_CAPABILITIES, &caps)?;
            attrs.set(PROC_THREAD_ATTRIBUTE_CHILD_PROCESS_POLICY, &1u32)?;
            let handles = [child_in.0, child_out.0, child_err.0];
            attrs.set(PROC_THREAD_ATTRIBUTE_HANDLE_LIST, &handles)?;
            let mut startup: STARTUPINFOEXW = zeroed();
            startup.StartupInfo.cb = size_of_val(&startup) as u32;
            startup.StartupInfo.dwFlags = STARTF_USESTDHANDLES;
            startup.StartupInfo.hStdInput = child_in.0;
            startup.StartupInfo.hStdOutput = child_out.0;
            startup.StartupInfo.hStdError = child_err.0;
            startup.lpAttributeList = attrs.ptr;
            let exe = wide(&python.to_string_lossy());
            let mut command = wide(&format!(
                "\"{}\" -I -B -u \"{}\"",
                python.display(),
                worker.display()
            ));
            let cwd = wide(&runtime.to_string_lossy());
            // No inherited user secrets, proxies, Python paths or credential environment.
            let root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".into());
            let mut environment = std::collections::BTreeMap::new();
            for key in [
                "APPDATA",
                "LOCALAPPDATA",
                "USERPROFILE",
                "USERNAME",
                "USERDOMAIN",
                "HOMEDRIVE",
                "HOMEPATH",
                "ProgramData",
                "ProgramFiles",
            ] {
                if let Ok(value) = std::env::var(key) {
                    environment.insert(key.to_string(), value);
                }
            }
            environment.insert("PATH".into(), runtime.to_string_lossy().into_owned());
            for key in ["OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"] {
                environment.insert(key.into(), "1".into());
            }
            environment.insert("SystemRoot".into(), root.clone());
            environment.insert("windir".into(), root);
            environment.insert("TEMP".into(), runtime.to_string_lossy().into_owned());
            environment.insert("TMP".into(), runtime.to_string_lossy().into_owned());
            let env = wide(
                &environment
                    .iter()
                    .map(|(k, v)| format!("{k}={v}\0"))
                    .collect::<String>(),
            );
            let mut info: PROCESS_INFORMATION = zeroed();
            let isolated_at = std::time::Instant::now();
            ok(CreateProcessW(
                exe.as_ptr(),
                command.as_mut_ptr(),
                null(),
                null(),
                1,
                EXTENDED_STARTUPINFO_PRESENT
                    | CREATE_SUSPENDED
                    | DETACHED_PROCESS
                    | CREATE_UNICODE_ENVIRONMENT,
                env.as_ptr().cast::<c_void>(),
                cwd.as_ptr(),
                &startup.StartupInfo,
                &mut info,
            ))
            .map_err(|e| io::Error::other(format!("CreateProcess AppContainer: {e}")))?;
            let created_at = std::time::Instant::now();
            let process = Handle(info.hProcess);
            let thread = Handle(info.hThread);
            if AssignProcessToJobObject(job.0, process.0) == 0 {
                TerminateProcess(process.0, 1);
                return Err(io::Error::last_os_error());
            }
            if ResumeThread(thread.0) == u32::MAX {
                TerminateJobObject(job.0, 1);
                return Err(io::Error::last_os_error());
            }
            Ok(Self {
                process,
                job,
                startup_timings: json!({"isolation_setup_ms":isolated_at.duration_since(started).as_secs_f64()*1000.0,"os_process_create_ms":created_at.duration_since(isolated_at).as_secs_f64()*1000.0,"job_assign_resume_ms":created_at.elapsed().as_secs_f64()*1000.0}),
                stdin: Some(stdin),
                stdout: Some(stdout),
                stderr: Some(stderr),
            })
        }
    }
    pub fn exited(&self) -> bool {
        unsafe { WaitForSingleObject(self.process.0, 0) == WAIT_OBJECT_0 }
    }
    pub fn kill(&self) {
        unsafe {
            TerminateJobObject(self.job.0, 1);
            WaitForSingleObject(self.process.0, 2000);
        }
    }
    pub fn metrics(&self) -> Value {
        unsafe {
            let mut exit_code = 0;
            GetExitCodeProcess(self.process.0, &mut exit_code);
            let mut creation: FILETIME = zeroed();
            let mut exit: FILETIME = zeroed();
            let mut kernel: FILETIME = zeroed();
            let mut user: FILETIME = zeroed();
            let times_ok = GetProcessTimes(
                self.process.0,
                &mut creation,
                &mut exit,
                &mut kernel,
                &mut user,
            ) != 0;
            let ticks = |t: FILETIME| ((t.dwHighDateTime as u64) << 32) | t.dwLowDateTime as u64;
            let mut memory: PROCESS_MEMORY_COUNTERS = zeroed();
            memory.cb = size_of_val(&memory) as u32;
            let memory_ok =
                GetProcessMemoryInfo(self.process.0, &mut memory, size_of_val(&memory) as u32) != 0;
            let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = zeroed();
            let job_ok = QueryInformationJobObject(
                self.job.0,
                JobObjectExtendedLimitInformation,
                (&mut limits as *mut JOBOBJECT_EXTENDED_LIMIT_INFORMATION).cast(),
                size_of_val(&limits) as u32,
                null_mut(),
            ) != 0;
            json!({"pid":GetProcessId(self.process.0),"exit_code":exit_code,"cpu_ms":if times_ok{Some((ticks(user)+ticks(kernel)) as f64/10000.0)}else{None},"peak_working_set_bytes":if memory_ok{Some(memory.PeakWorkingSetSize)}else{None},"peak_commit_bytes":if job_ok{Some(limits.PeakProcessMemoryUsed)}else{None},"sandbox":"windows-appcontainer-job-v1"})
        }
    }
}
impl Drop for Child {
    fn drop(&mut self) {
        self.kill();
    }
}
