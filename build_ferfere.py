"""Build static Ferfere Pages review independently from Eways and the legacy Worker."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent
public=root/'ferfere/CLAUDE/prototype'
out=root/'dist/ferfere-review.zip'
out.parent.mkdir(exist_ok=True)
with ZipFile(out,'w',compression=ZIP_DEFLATED,compresslevel=7) as z:
    for path in sorted(public.rglob('*')):
        if path.is_dir():continue
        relative=path.relative_to(public)
        assert not path.is_symlink() and not any(p.startswith('.') for p in relative.parts)
        assert path.suffix in {'.html','.css','.js','.woff2','.webp'} or path.name in {'OFL.txt','_headers','_redirects'}
        z.write(path,relative.as_posix())
with ZipFile(out) as z:
    assert {'index.html','festival.html','data/images.js','_redirects','_headers'}<=set(z.namelist())
    assert z.testzip() is None
print(out)
