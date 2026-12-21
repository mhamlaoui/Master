"""Harmless color-fixture simulation. This is NOT a content classifier or sandbox."""
import base64
import io
import json
import sys
import time
import warnings
from PIL import Image

MAX_BYTES = 256 * 1024
MAX_PIXELS = 16_000_000
Image.MAX_IMAGE_PIXELS = MAX_PIXELS

def classify(encoded):
    if not isinstance(encoded, str) or len(encoded) > 349528:
        return {"status": "error", "reason": "encoded_limit"}
    try:
        data = base64.b64decode(encoded, validate=True)
        if len(data) > MAX_BYTES:
            return {"status": "error", "reason": "encoded_limit"}
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as image:
                if image.format not in ("PNG", "JPEG") or getattr(image, "n_frames", 1) != 1:
                    return {"status": "unsupported", "reason": "still_png_jpeg_only"}
                if image.width * image.height > MAX_PIXELS:
                    return {"status": "error", "reason": "decoded_limit"}
                image.load()
                r, g, b = image.convert("RGB").getpixel((0, 0))
        if r > 160 and b > 160 and g < 100:
            time.sleep(3)  # Deliberately exercise the bridge's killable deadline.
        status = "restricted" if r > 160 and g < 100 and b < 100 else "uncertain" if r > 160 and g > 160 and b < 100 else "allow"
        return {"status": status, "reason": "simulated_color_fixture"}
    except (Image.DecompressionBombError, Image.DecompressionBombWarning):
        return {"status": "error", "reason": "decoded_limit"}
    except Exception:
        return {"status": "error", "reason": "invalid_image"}

if __name__ == "__main__":
    try:
        raw = sys.stdin.buffer.read(360001)
        result = classify(json.loads(raw)["image"]) if len(raw) <= 360000 else {"status": "error", "reason": "input_limit"}
    except Exception:
        result = {"status": "error", "reason": "invalid_request"}
    sys.stdout.write(json.dumps(result))
