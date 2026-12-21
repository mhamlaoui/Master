"""Exercise the compiled executable with actual native-messaging binary frames."""
import base64
import json
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import threading
import time
import pytest

ROOT = Path(__file__).resolve().parents[2]
ORIGIN = "chrome-extension://" + "a" * 32 + "/"

@pytest.fixture(scope="module")
def bridge(tmp_path_factory):
    folder = tmp_path_factory.mktemp("native-test")
    exe = folder / "native-bridge.exe"
    shutil.copy2(ROOT / "target/debug/native-bridge.exe", exe)
    (folder / "native-config.json").write_text(json.dumps({"origin": ORIGIN, "python": sys.executable, "worker": str(ROOT / "ml/worker/mock_worker.py")}), encoding="utf-8")
    return exe

def message(op="status", **extra):
    return {"version":1,"id":"test","generation":2,"epoch":3,"model_version":"simulated-colors-1","policy_version":"fixture-policy-1","op":op,**extra}

def invoke(bridge, value, origin=ORIGIN, raw=None):
    process = subprocess.Popen([str(bridge), origin], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    payload = json.dumps(value).encode()
    frame = raw if raw is not None else struct.pack("=I",len(payload)) + payload
    output = []
    def read():
        header = process.stdout.read(4)
        if len(header) == 4:
            size = struct.unpack("=I",header)[0]
            assert size < 1024 * 1024
            output.append(json.loads(process.stdout.read(size)))
    reader = threading.Thread(target=read, daemon=True)
    try:
        try: process.stdin.write(frame); process.stdin.flush()
        except BrokenPipeError: pass
        reader.start(); reader.join(6)
        assert not reader.is_alive(), "Native host hung"
        return output[0] if output else None
    finally:
        process.kill(); process.communicate(timeout=3)

def test_status_and_correlation(bridge):
    result = invoke(bridge,message())
    assert result["status"] == "simulation"
    assert (result["generation"],result["epoch"]) == (2,3)

def test_forged_origin_and_unknown_fields(bridge):
    assert invoke(bridge,message(),origin="chrome-extension://forged/") is None
    assert invoke(bridge,message(command="whoami")) is None
    assert invoke(bridge,message(version=2)) is None

def test_frame_limit(bridge):
    assert invoke(bridge,{},raw=struct.pack("=I",360001)) is None

def test_fixture_results(bridge):
    for name, status in [("allow","allow"),("restricted","restricted"),("uncertain","uncertain"),("invalid","error")]:
        encoded = base64.b64encode((ROOT / f"tests/fixtures/images/{name}.png").read_bytes()).decode()
        result = invoke(bridge,message("classify",image=encoded))
        assert result["status"] == status
        assert "image" not in result

def test_timeout_kills_worker(bridge):
    encoded = base64.b64encode((ROOT / "tests/fixtures/images/timeout.png").read_bytes()).decode()
    start = time.monotonic()
    result = invoke(bridge,message("classify",image=encoded))
    assert result["reason"] == "timeout"
    assert time.monotonic() - start < 3

def test_policy_never_echoes_sensitive_url(bridge):
    result = invoke(bridge,message("policy",url="https://secret:password@sub.blocked.example/?token=private"))
    assert result["status"] == "restricted"
    assert "secret" not in json.dumps(result)
