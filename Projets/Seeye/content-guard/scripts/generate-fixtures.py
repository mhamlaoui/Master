from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1] / "tests" / "fixtures" / "images"
root.mkdir(parents=True, exist_ok=True)
for name, color in [("allow", "#3070cf"), ("restricted", "#de3333"), ("uncertain", "#ebdc31"), ("timeout", "#dd22dd")]:
    Image.new("RGB", (96, 64), color).save(root / f"{name}.png")
Image.new("RGB", (96, 64), "#3070cf").save(root / "allow.jpg")
(root / "invalid.png").write_bytes(b"not an image")
(root / "large.png").write_bytes(b"x" * (256 * 1024 + 1))
print("Generated harmless, project-owned color fixtures.")
