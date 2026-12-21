"""Adversarial local diagnostic worker, not accepted by the browser protocol."""
import ctypes
import json
from pathlib import Path
import socket
import subprocess
import sys

def attempt(action):
    try:
        action()
        return {"allowed":True}
    except Exception as exc:
        return {"allowed":False,"error":type(exc).__name__,"winerror":getattr(exc,"winerror",None)}

request=json.loads(sys.stdin.buffer.readline(360001))
mode=request.get("mode","access")
if mode=="memory":
    blocks=[]
    try:
        while True:
            block=bytearray(16*1024*1024)
            for offset in range(0,len(block),4096):block[offset]=1
            blocks.append(block)
    except MemoryError: print(json.dumps({"memory_denied":True,"allocated_mb":len(blocks)*16}),flush=True)
elif mode=="cpu":
    while True: pass
elif mode=="sleep":
    import time
    time.sleep(60)
elif mode=="crash":
    import os
    os._exit(42)
else:
    def connect(host,port,family):
        with socket.socket(family,socket.SOCK_STREAM) as sock:
            sock.settimeout(1);sock.connect((host,port))
    def child():
        subprocess.run([sys.executable,"-I","-c","pass"],check=True,timeout=2)
    def token():
        kernel=ctypes.WinDLL("kernel32",use_last_error=True);adv=ctypes.WinDLL("advapi32",use_last_error=True)
        kernel.GetCurrentProcess.restype=ctypes.c_void_p
        h=ctypes.c_void_p();flag=ctypes.c_uint32();length=ctypes.c_uint32()
        if not adv.OpenProcessToken(ctypes.c_void_p(kernel.GetCurrentProcess()),8,ctypes.byref(h)):raise ctypes.WinError(ctypes.get_last_error())
        try:
            if not adv.GetTokenInformation(h,29,ctypes.byref(flag),4,ctypes.byref(length)):raise ctypes.WinError(ctypes.get_last_error())
            return bool(flag.value)
        finally:kernel.CloseHandle(h)
    path=Path(request["sentinel"])
    result={"appcontainer":token(),"runtime_read":attempt(lambda:Path(__file__).read_bytes()),
        "outside_read":attempt(lambda:path.read_bytes()),"outside_write":attempt(lambda:path.with_suffix('.write').write_text('probe')),
        "runtime_write":attempt(lambda:Path(__file__).with_name('probe-write.txt').write_text('probe')),
        "child":attempt(child),"ipv4":attempt(lambda:connect('127.0.0.1',request['port'],socket.AF_INET)),
        "public_ipv4":attempt(lambda:connect('1.1.1.1',443,socket.AF_INET)),
        "ipv6":attempt(lambda:connect('::1',request['port6'],socket.AF_INET6))}
    print(json.dumps(result),flush=True)
