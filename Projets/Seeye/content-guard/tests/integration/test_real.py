import base64
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import time
import pytest
import ctypes

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('measure_real',ROOT/'scripts/measure-real.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
Client=module.Client
IMAGE=base64.b64encode((ROOT/'tests/fixtures/images/allow.png').read_bytes()).decode()

def test_real_warm_and_correlation():
    c=Client()
    try:
        cold=c.classify(IMAGE);warm=c.classify(IMAGE)
        assert cold['cold'] is True and warm['cold'] is False
        assert cold['model_version']==module.MODEL
        assert cold['score_calibrated'] is False and cold['accuracy_validated'] is False
        assert 0<=cold['nsfw_score']<=1
        assert abs(cold['nsfw_score']-warm['nsfw_score'])<1e-6
        assert warm['generation']==2 and warm['epoch']==7
        assert warm['metrics']['sandbox']=='windows-appcontainer-job-v1'
    finally:c.close()

def test_bad_input_recovery():
    c=Client()
    try:
        assert c.classify('not base64')['status']=='error'
        assert c.classify(IMAGE)['reason']=='model_content_signal'
    finally:c.close()

def test_missing_sandbox_fails_closed(tmp_path):
    c=Client(tmp_path)
    try:assert c.classify(IMAGE)['reason']=='sandbox_unavailable'
    finally:c.close()

def test_disconnect_during_cold_start_releases_worker_lock():
    c=Client();c.submit(IMAGE);time.sleep(.1);c.close()
    replacement=Client()
    try:assert replacement.classify(IMAGE)['reason']=='model_content_signal'
    finally:replacement.close()

def test_native_host_death_kills_worker_job():
    c=Client()
    try:
        result=c.classify(IMAGE);pid=result['metrics']['pid']
        kernel=ctypes.WinDLL('kernel32',use_last_error=True)
        kernel.OpenProcess.restype=ctypes.c_void_p
        handle=kernel.OpenProcess(0x00100000,False,pid)
        assert handle
        c.process.kill();c.process.wait(timeout=3)
        try:
            assert kernel.WaitForSingleObject(ctypes.c_void_p(handle),3000)==0
        finally:kernel.CloseHandle(ctypes.c_void_p(handle))
    finally:c.close()

@pytest.fixture
def fault_runtime(tmp_path):
    """Deliberate synthetic failures in a separate runtime, never the real model files."""
    runtime=tmp_path/'fault-runtime';runtime.mkdir()
    source=ROOT/'work/isolated-runtime'
    for pattern in ['python.exe','python*.dll','vcruntime*.dll','python314.zip','python314._pth']:
        for path in source.glob(pattern):shutil.copy2(path,runtime/path.name)
    shutil.copytree(source/'DLLs',runtime/'DLLs')
    (runtime/'real_worker.py').write_text('''import json,sys,time,os
print(json.dumps({'event':'ready','timings':{}}),flush=True)
for line in sys.stdin.buffer:
 request=json.loads(line)
 if request['image']=='crash':os._exit(42)
 if request['image']=='timeout':time.sleep(60)
 print(json.dumps({'status':'allow','reason':'model_content_signal','model':'opennsfw-864bb37b-pre1','nsfw_score':0.01,'score_calibrated':False,'accuracy_validated':False,'timings':{}}),flush=True)
''',encoding='utf-8')
    sid=subprocess.check_output([str(ROOT/'target/debug/sandbox-run.exe'),'--prepare'],text=True).strip()
    subprocess.run(['icacls',str(runtime),'/grant:r',f'*{sid}:(OI)(CI)(RX)','/T','/Q'],check=True,capture_output=True)
    return runtime

def test_native_warm_timeout_and_crash_recovery(fault_runtime):
    c=Client(fault_runtime)
    try:
        assert c.classify(IMAGE)['status']=='allow'
        start=time.perf_counter();result=c.classify('timeout')
        assert result['reason']=='timeout'
        assert result['terminated'] is True
        assert result['metrics']['exit_code'] != 259
        assert 1.9<time.perf_counter()-start<4
        assert c.classify(IMAGE)['status']=='allow'
        assert c.classify('crash')['reason']=='worker_failed'
        assert c.classify(IMAGE)['status']=='allow'
    finally:c.close()


def test_readiness_timeout_kills_worker_and_recovers(fault_runtime):
    script=fault_runtime/'real_worker.py'
    original=script.read_text(encoding='utf-8')
    script.write_text("import json,time\nprint(json.dumps({'event':'phase','phase':'model_load'}),flush=True)\ntime.sleep(60)\n",encoding='utf-8')
    c=Client(fault_runtime)
    try:
        result=c.classify(IMAGE)
        assert result['reason']=='startup_timeout'
        assert result['stage']=='model_load'
        assert result['terminated'] is True
        assert result['metrics']['exit_code'] != 259
        script.write_text(original,encoding='utf-8')
        assert c.classify(IMAGE)['status']=='allow'
    finally:c.close()
