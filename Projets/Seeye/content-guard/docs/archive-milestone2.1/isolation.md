# Windows worker isolation

The real worker always uses a Windows AppContainer with an empty capability list,
plus a kernel job object. There is no unrestricted real-mode fallback. Mock mode is
retained separately and does not claim this isolation.

## Enforced boundary

- A dedicated package SID receives read/execute access to `work/isolated-runtime`.
  No read/write ACL is added to system Python, the home directory, Documents or Downloads.
- Windows' standard AppContainer shared system resources and its own private profile
  storage are still part of the boundary. This is not a claim that every filesystem
  path except the runtime is inaccessible. Our user-data canary is denied, as are
  writes to the runtime. No image is intentionally saved to private profile storage.
- No network capabilities or loopback exemptions. Tests compare sandbox attempts
  against working local IPv4 and IPv6 listeners; public TCP returns WSAEACCES.
- Explicit inherited-handle list: stdin/stdout/stderr pipes only. Sanitized Windows
  environment excludes inherited tokens, proxies, arbitrary Python paths and secrets.
- Child-process mitigation denies creation; active-process job limit is also one.
- Process starts suspended, enters its job, then resumes. Failure at any step stops it.
- 512 MiB per-process committed-memory limit; this is not an RSS limit (shared mapped
  pages can contribute to RSS separately). A smaller 128 MiB limit is stress-tested.
- 30 user-mode CPU-seconds lifetime budget and 20% system CPU hard scheduling cap. Windows CPU
  budget enforcement is sampled and can overshoot; measured separately from wall time.
- Native wall deadlines: 30 s for explicit readiness, then 2 s for each inference request. A cold-start
  allowance is necessary for imports/model setup and is not an inference latency target.
- Job kill-on-close covers native-host death. Explicit cancellation terminates the job
  and waits for process exit. A named per-session mutex prevents overlapping real workers
  across native hosts; the process/job is destroyed before the lock is released.

The stronger LPAC launch option was investigated but failed during DLL initialization
on this machine. The implemented, tested mode is **standard AppContainer**, not LPAC.
Detached process launch avoids console-host initialization under child-process denial;
it opens no visible worker console. No desktop ACL or machine-wide firewall changes.

## Reproduce

```powershell
cargo build --locked
.\.venv\Scripts\python.exe scripts/prepare-isolated-runtime.py
.\.venv\Scripts\python.exe -m pytest tests/integration/test_isolation.py -q
.\.venv\Scripts\python.exe -m pytest tests/integration/test_real.py -q
```

`docs/isolation-results.json` contains actual outcomes, error codes, CPU, peak commit,
peak working set and wall time. These tests exercise OS denial, not monkeypatched Python
functions. `sandbox-run.exe` is a local diagnostic program, not a browser operation.
The production protocol never accepts script names, paths or shell commands.

After closing all demos/tests, remove the per-user profile with:

```powershell
.\target\debug\sandbox-run.exe --remove-profile
```

The project runtime ACL is harmless read/execute for that fixed SID and is scoped to
this generated directory. Re-running preparation restores the profile. There is no
service, administrator enrollment, installation persistence or anti-uninstall control.

Microsoft references: [AppContainer launch](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer),
[process attributes](https://learn.microsoft.com/en-us/windows/win32/api/processthreadsapi/nf-processthreadsapi-updateprocthreadattribute),
[job limits](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_extended_limit_information).

Milestone 2.1 precompiles trusted runtime bytecode before assigning RX permissions;
workers remain unable to write caches. Readiness timeout testing verifies terminated
process state and subsequent recovery. Instrumentation uses bounded phase names and
numeric counters, without request media or URLs.
