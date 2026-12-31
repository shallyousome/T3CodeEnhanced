"""Build a reproducible source archive from a fixed file list. Never upload it."""
from pathlib import Path
import hashlib
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
NAME = "frostline-sidebar-0.1.0"
FILES = (
    ".gitattributes", ".gitignore", "LICENSE", "LICENSE.lucide", "NOTICE.md",
    "README.md", "README.zh-CN.md", "MAINTAINING.md", "upstream.json",
    "MAINTAINING.zh-CN.md", "NOTICE.zh-CN.md",
    "screenshots/sidebar.zh-CN.png", "screenshots/group.zh-CN.png",
    "src/ProjectGroups.tsx", "src/labels.ts", "src/initials.ts", "src/sidebar.css",
    "src/ProjectDot.tsx", "src/WorkingRing.tsx", "patches/sidebar.patch",
    "screenshots/sidebar.png", "screenshots/group.png",
    "scripts/frostline.py", "scripts/source_zip.py", "tests/check.py",
)
SENSITIVE = re.compile(
    r"(?i)(?:\b[a-z]:[\\/](?!/)|/(?:home|Users)/[^/\s]+/|"
    r"-----BEGIN [A-Z ]*PRIVATE KEY-----|"
    r"\b(?:ghp_|github_pat_|sk-proj-|AKIA)[a-zA-Z0-9_-]{16,}|"
    r"https?://[^/\s:@]+:[^/\s@]+@|"
    r"\b(?:127\.0\.0\.1|localhost):\d+)"
)


def checked(name):
    file = ROOT / name
    if file.resolve() != file or not file.is_file():
        raise ValueError(f"Missing file or link: {name}")
    data = file.read_bytes()
    if name.endswith(".png"):
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            raise ValueError(name)
        pos = 8
        while pos < len(data):
            size = int.from_bytes(data[pos:pos+4], "big")
            kind = data[pos+4:pos+8]
            if kind not in (b"IHDR", b"IDAT", b"IEND", b"sRGB", b"gAMA", b"pHYs", b"cHRM"):
                raise ValueError(f"Review PNG chunk in {name}: {kind}")
            pos += 12 + size
        if pos != len(data) or kind != b"IEND":
            raise ValueError(name)
        return data
    text = data.decode("utf-8-sig").replace("\r\n", "\n")
    if SENSITIVE.search(text):
        raise ValueError(f"Review possible local path or secret in {name}")
    return text.encode()


def package():
    out = ROOT / "dist"
    if out.resolve() != out:
        raise ValueError("Refusing redirected output")
    out.mkdir(exist_ok=True)
    target = out / (NAME + ".zip")
    checksum = target.with_suffix(".zip.sha256")
    if any(p.resolve() != p for p in (target, checksum)):
        raise ValueError("Refusing redirected output")
    data = [(name, checked(name)) for name in FILES]
    with zipfile.ZipFile(target, "w") as archive:
        for name, body in data:
            info = zipfile.ZipInfo(NAME + "/" + name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, body, compress_type=zipfile.ZIP_DEFLATED)
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    checksum.write_text(f"{digest}  {target.name}\n", encoding="ascii", newline="\n")
    print(f"{target.name}  {len(data)} files  SHA256 {digest}")


if __name__ == "__main__":
    package()
