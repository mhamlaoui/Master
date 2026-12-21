"""Local ONNX inference; run only through the AppContainer launcher for application use.

Preprocessing follows Sector Labs' MIT / opennsfw-onnx Apache-2.0 reference.
See docs/third-party. Output scores are uncalibrated and cannot establish intent.
"""
import base64
import hashlib
import io
import json
from pathlib import Path
import sys
import time
import warnings

SHA256="864bb37bf8863564b87eb330ab8c785a79a773f4e7c43cb96db52ed8611305fa"
MODEL="opennsfw-864bb37b-pre1"
MAX_BYTES=256*1024
MAX_PIXELS=16_000_000
session=None

def phase(name):
    print(json.dumps({"event":"phase","phase":name}),flush=True)

def initialize():
    global session,np,Image
    start=time.perf_counter()
    phase("numpy_import")
    import numpy as np
    numpy_done=time.perf_counter()
    phase("onnxruntime_import")
    import onnxruntime as ort
    ort_done=time.perf_counter()
    phase("pillow_import")
    from PIL import Image
    imported=time.perf_counter()
    ort.disable_telemetry_events()
    Image.MAX_IMAGE_PIXELS=MAX_PIXELS
    phase("model_checksum")
    model=Path(__file__).with_name("open-nsfw.onnx")
    with model.open("rb") as stream:
        if hashlib.file_digest(stream,"sha256").hexdigest()!=SHA256:raise ValueError("model_checksum")
    checksum_done=time.perf_counter()
    phase("model_load")
    options=ort.SessionOptions()
    options.intra_op_num_threads=1
    options.inter_op_num_threads=1
    options.execution_mode=ort.ExecutionMode.ORT_SEQUENTIAL
    options.log_severity_level=4
    options.enable_cpu_mem_arena=False
    session=ort.InferenceSession(str(model),sess_options=options,providers=["CPUExecutionProvider"])
    shape=session.get_inputs()[0].shape
    if shape[1:] != [224,224,3] or session.get_inputs()[0].type!="tensor(float)":raise ValueError("model_shape")
    loaded=time.perf_counter()
    phase("decoder_plugins")
    Image.init()
    return {"import_ms":(imported-start)*1000,"numpy_import_ms":(numpy_done-start)*1000,"ort_import_ms":(ort_done-numpy_done)*1000,"pillow_import_ms":(imported-ort_done)*1000,"checksum_ms":(checksum_done-imported)*1000,"model_load_ms":(loaded-checksum_done)*1000,"decoder_init_ms":(time.perf_counter()-loaded)*1000,"python_ready_ms":(time.perf_counter()-start)*1000}

def classify(encoded):
    start=time.perf_counter();cold=session is None
    timings={"import_ms":0.0,"model_load_ms":0.0}
    if not isinstance(encoded,str) or len(encoded)>349528:return {"status":"error","reason":"encoded_limit"}
    try:
        data=base64.b64decode(encoded,validate=True)
        if len(data)>MAX_BYTES:return {"status":"error","reason":"encoded_limit"}
        if cold:timings.update(initialize())
        decode=time.perf_counter()
        with warnings.catch_warnings():
            warnings.simplefilter("error",Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as original:
                if original.format not in ("PNG","JPEG") or getattr(original,"n_frames",1)!=1:return {"status":"unsupported","reason":"still_png_jpeg_only"}
                if original.width*original.height>MAX_PIXELS:return {"status":"error","reason":"decoded_limit"}
                original.load();image=original.convert("RGB")
        decoded=time.perf_counter();timings["decode_ms"]=(decoded-decode)*1000
        image=image.resize((256,256),Image.Resampling.BILINEAR).crop((16,16,240,240))
        buffer=io.BytesIO();image.save(buffer,format="JPEG",quality=75);buffer.seek(0)
        with Image.open(buffer) as jpeg:array=np.asarray(jpeg,dtype=np.float32)
        tensor=np.ascontiguousarray((array[:,:,::-1]-np.array([104,117,123],dtype=np.float32))[None,...])
        prepared=time.perf_counter();timings["preprocess_ms"]=(prepared-decoded)*1000
        output=session.run(None,{session.get_inputs()[0].name:tensor})[0]
        inferred=time.perf_counter();timings["inference_ms"]=(inferred-prepared)*1000
        values=np.asarray(output).reshape(-1)
        if len(values)!=2 or not np.isfinite(values).all() or (values<0).any() or (values>1).any() or abs(float(values.sum())-1)>0.01:raise ValueError("invalid_model_output")
        score=float(values[1])
        status="allow" if score<=0.15 else "restricted" if score>=0.85 else "uncertain"
        timings["worker_total_ms"]=(time.perf_counter()-start)*1000
        return {"status":status,"reason":"model_content_signal","nsfw_score":score,"score_calibrated":False,"accuracy_validated":False,"cold":cold,"timings":timings,"model":MODEL}
    except Exception:
        # Never print input, paths, raw media or an exception containing user data.
        return {"status":"error","reason":"model_or_image_error"}

if __name__=="__main__":
    try:
        startup=initialize()
        print(json.dumps({"event":"ready","timings":startup}),flush=True)
    except Exception:
        print(json.dumps({"event":"failed"}),flush=True)
        sys.exit(1)
    while True:
        line=sys.stdin.buffer.readline(360001)
        if not line:break
        if len(line)>360000:break
        request=None
        try:
            request=json.loads(line)
            if set(request)!={"image"}:raise ValueError("fields")
            response=classify(request["image"])
        except Exception:response={"status":"error","reason":"invalid_request"}
        print(json.dumps(response),flush=True)
        del request,line,response
