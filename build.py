"""Create a deployable Cloudflare Pages ZIP from the checked-out public site."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent
site = root / "site"
assert (site / "index.html").is_file(), "Missing public site"
target = root / "dist" / "eways-site.zip"
target.parent.mkdir(exist_ok=True)
with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=7) as bundle:
    for asset in sorted(site.rglob("*")):
        if not asset.is_file() or asset.is_symlink():
            continue
        relative=asset.relative_to(site)
        if any(p.startswith(".") or p in {"private", "review", "__pycache__"} for p in relative.parts):
            continue
        bundle.write(asset, relative.as_posix())
print(target)
