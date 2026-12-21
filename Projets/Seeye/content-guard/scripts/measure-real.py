"""Native framed real-inference benchmark; no browser polling in these timings."""
import base64
import json
import math
from pathlib import Path
import queue
import shutil
import statistics
import struct
import subprocess
import threading
import time

ROOT=Path(__file__).resolve().parents[1]
ORIGIN='chrome-extension://'+'a'*32+'/'
MODEL='opennsfw-864bb37b-pre1'

class Client:
    def __init__(self,runtime=None):
        folder=ROOT/'work/real-benchmark-host';folder.mkdir(parents=True,exist_ok=True)
        shutil.copy2(ROOT/'target/debug/native-bridge.exe',folder/'native-bridge.exe')
        config={'origin':ORIGIN,'python':'unused','worker':'unused','mode':'real','runtime':str(runtime or ROOT/'work/isolated-runtime')}
        (folder/'native-config.json').write_text(json.dumps(config),encoding='utf-8')
        self.process=subprocess.Popen([str(folder/'native-bridge.exe'),ORIGIN],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
        self.responses=queue.Queue()
        def reader():
            while True:
                header=self.process.stdout.read(4)
                if len(header)!=4:break
                length=struct.unpack('=I',header)[0]
                if length>8192:break
                self.responses.put(json.loads(self.process.stdout.read(length)))
        threading.Thread(target=reader,daemon=True).start()
        self.number=0
    def submit(self,image):
        self.number+=1
        request={'version':1,'id':str(self.number),'generation':self.number,'epoch':7,'model_version':MODEL,'policy_version':'fixture-policy-1','op':'classify','image':image}
        payload=json.dumps(request).encode();self.process.stdin.write(struct.pack('=I',len(payload))+payload);self.process.stdin.flush()
    def classify(self,image):
        start=time.perf_counter();self.submit(image);result=self.responses.get(timeout=40)
        result['measured_native_roundtrip_ms']=(time.perf_counter()-start)*1000
        return result
    def close(self):
        try:self.process.stdin.close()
        except OSError:pass
        try:self.process.wait(timeout=4)
        except subprocess.TimeoutExpired:self.process.kill();self.process.wait(timeout=2)
        self.process.stdout.close();self.process.stderr.close()

def summary(values):
    values=sorted(values)
    return {'n':len(values),'median':statistics.median(values),'p95_nearest_rank':values[math.ceil(.95*len(values))-1],'min':values[0],'max':values[-1]}

def main():
    encoded=base64.b64encode((ROOT/'tests/fixtures/images/allow.png').read_bytes()).decode()
    cold=[];warm=[]
    for cycle in range(5):
        client=Client()
        try:
            result=client.classify(encoded);assert result.get('cold') is True,result;cold.append(result)
            for _ in range(10):
                result=client.classify(encoded);assert result.get('cold') is False,result;warm.append(result)
        finally:client.close()
    report={'model':MODEL,'accuracy_validated':False,'input':'project-owned 96x64 blue PNG; plumbing/performance only','cold':cold,'warm':warm,'summary':{}}
    for name,rows in [('cold',cold),('warm',warm)]:
        report['summary'][name]={key:summary([r['timings'][key] for r in rows]) for key in ['import_ms','model_load_ms','decode_ms','preprocess_ms','inference_ms','worker_total_ms','process_create_ms','bridge_worker_roundtrip_ms','worker_cpu_ms']}
        report['summary'][name]['native_roundtrip_ms']=summary([r['measured_native_roundtrip_ms'] for r in rows])
        report['summary'][name]['peak_working_set_bytes']=max(r['metrics']['peak_working_set_bytes'] for r in rows)
        report['summary'][name]['peak_commit_bytes']=max(r['metrics']['peak_commit_bytes'] for r in rows)
    (ROOT/'docs/real-benchmark.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    print(json.dumps(report['summary'],indent=2))

if __name__=='__main__':main()
