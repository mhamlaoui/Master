"""Windows security-boundary tests with known accessible control resources."""
import json
from pathlib import Path
import socket
import subprocess
import time
import pytest

ROOT=Path(__file__).resolve().parents[2]
RUNTIME=ROOT/"work/isolated-runtime"
RESULTS=[]

def run_probe(request,wall=10000,memory=128,cpu=30000):
    result=subprocess.run([str(ROOT/"target/debug/sandbox-run.exe"),str(RUNTIME),"probe_worker.py",str(wall),str(memory),str(cpu)],input=json.dumps(request)+"\n",text=True,capture_output=True,timeout=15,check=True)
    value=json.loads(result.stdout)
    RESULTS.append({"mode":request['mode'],**value})
    return value

@pytest.fixture(scope="module",autouse=True)
def report():
    yield
    (ROOT/"docs/isolation-results.json").write_text(json.dumps(RESULTS,indent=2),encoding="utf-8")

def test_access_restrictions_with_controls():
    sentinel=ROOT/"work/isolation-sentinel.txt"
    sentinel.write_text("test canary, not private user data",encoding="utf-8")
    assert sentinel.read_text()=="test canary, not private user data"
    # Outside write control, same path the adversarial worker will attempt.
    writable=sentinel.with_suffix('.write');writable.write_text('control');writable.unlink()
    with socket.socket(socket.AF_INET,socket.SOCK_STREAM) as v4, socket.socket(socket.AF_INET6,socket.SOCK_STREAM) as v6:
        v4.bind(('127.0.0.1',0));v4.listen(8);v6.bind(('::1',0));v6.listen(8)
        for address in [('127.0.0.1',v4.getsockname()[1]),('::1',v6.getsockname()[1])]:
            with socket.create_connection(address,timeout=1):pass
        v4.accept()[0].close();v6.accept()[0].close()
        outcome=run_probe({'mode':'access','sentinel':str(sentinel),'port':v4.getsockname()[1],'port6':v6.getsockname()[1]})
        result=json.loads(outcome['stdout'])
        assert result['appcontainer'] is True
        assert result['runtime_read']['allowed'] is True
        for name in ['outside_read','outside_write','runtime_write','child','ipv4','ipv6','public_ipv4']:
            assert result[name]['allowed'] is False,(name,result[name])
        assert result['outside_read']['error']=='PermissionError'
        assert result['child']['winerror'] in (5,367)
        assert result['public_ipv4']['winerror']==10013
        # Confirm no hidden successful loopback handshake reached either working server.
        for server in [v4,v6]:
            server.settimeout(.1)
            with pytest.raises(socket.timeout):server.accept()
    assert not writable.exists()

def test_memory_commit_limit():
    outcome=run_probe({'mode':'memory'},memory=128)
    result=json.loads(outcome['stdout'])
    assert result['memory_denied'] is True
    assert result['allocated_mb']<128
    assert outcome['metrics']['peak_commit_bytes']<=128*1024*1024

def test_wall_deadline_terminates_sleep():
    outcome=run_probe({'mode':'sleep'},wall=500)
    assert outcome['wall_timeout'] is True
    assert outcome['elapsed_ms']<2000

def test_os_cpu_budget_terminates_busy_loop():
    outcome=run_probe({'mode':'cpu'},wall=8000,cpu=250)
    assert outcome['wall_timeout'] is False
    assert outcome['metrics']['exit_code']!=0
    assert outcome['metrics']['cpu_ms']>=250
    assert outcome['elapsed_ms']<8000

def test_worker_crash_is_observed():
    outcome=run_probe({'mode':'crash'})
    assert outcome['metrics']['exit_code']==42
    assert outcome['wall_timeout'] is False
