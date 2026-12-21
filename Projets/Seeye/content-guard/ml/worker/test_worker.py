import base64
import io
from PIL import Image
from mock_worker import classify

def sample(color, fmt="PNG"):
    out = io.BytesIO()
    Image.new("RGB", (8, 8), color).save(out, format=fmt)
    return base64.b64encode(out.getvalue()).decode()

def test_harmless_simulations():
    for color, result in [("red", "restricted"), ("yellow", "uncertain"), ("blue", "allow")]:
        assert classify(sample(color))["status"] == result

def test_jpeg_and_unsupported():
    assert classify(sample("blue", "JPEG"))["status"] == "allow"
    assert classify(sample("blue", "GIF"))["status"] == "unsupported"

def test_bad_and_oversized():
    assert classify("not base64")["status"] == "error"
    assert classify("A" * 349529)["reason"] == "encoded_limit"

def test_pixel_limit(monkeypatch):
    import mock_worker
    monkeypatch.setattr(mock_worker, "MAX_PIXELS", 32)
    assert classify(sample("blue"))["reason"] == "decoded_limit"
