"""Reproducible project-local extraction of Playwright's official Chromium archive."""
import hashlib
from pathlib import Path
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
URL = "https://storage.googleapis.com/chrome-for-testing-public/155.0.8059.39/win64/chrome-win64.zip"
SHA256 = "59ab2a6e99bde9c0bc180414988394f9f5355a0d3764c704151ee8ecea235c7e"
work = ROOT / "work"
work.mkdir(exist_ok=True)
archive = work / "chrome-stable-155.zip"
if not archive.exists():
    print("Downloading pinned Chromium fixture-test browser...", flush=True)
    urllib.request.urlretrieve(URL, archive)
with archive.open("rb") as stream:
    if hashlib.file_digest(stream, "sha256").hexdigest() != SHA256:
        raise RuntimeError("Browser archive checksum mismatch; refusing extraction")
target = (work / "browser-stable").resolve()
with zipfile.ZipFile(archive) as bundle:
    for item in bundle.infolist():
        if not (target / item.filename).resolve().is_relative_to(target):
            raise RuntimeError("Unsafe archive path")
    bundle.extractall(target)  # Verifies ZIP CRCs while reading every member.
print("Fixture-test browser installed under work/browser-stable.")
