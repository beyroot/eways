"""Render the reader, role links and interchange documents from one source."""
from pathlib import Path
from .processes import flows, compensation
from .bpmn import export

def fa(n):
    return str(n).zfill(2).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))

def route(key):
    return '/sales/flows/'+key+'/'

def ladder(steps):
    if not steps:return ''
    parts=[]
    for s in steps:
        option=''
        if s.role=='فروش':
            option=f'<aside class="option"><strong>پیشنهاد جبرانی اختیاری</strong><p>{compensation}</p></aside>'
        parts.append(f'<li class="{s.kind}"><div class="role">{s.role}</div><h3>{s.title}</h3><p>{s.note}</p>{option}</li>')
    return '<ol class="ladder">'+''.join(parts)+'</ol>'

def page(key,header):
    f=flows[key]
    nav=''
    for i,(slug,item) in enumerate(flows.items(),1):
        state='aria-current="page"' if slug==key else ''
        nav+=f'<a href="{route(slug)}" {state}><span>{fa(i)}</span>{item.title}</a>'
    roleNames={'left':'کارشناسان سمت چپ','right':'کارشناسان سمت راست','staff':'کارشناسان ستادی','manager':'مدیر فروش'}
    places=''.join(f'<a href="/sales/?room={r}">{roleNames[r]}</a>' for r in f.rooms)
    if f.warehouse:places='<a href="/studio/#process">نمودارهای انبار و ارسال</a><a href="/operations/">بازپخش برداشت و ارسال</a>'
    paths=''
    for name,steps in f.branches:
        paths+=f'<section><h2>{name}</h2>{ladder(steps)}</section>'
    if paths:
        paths='<div class="fork '+('decision' if f.steps else 'parallel')+'">'+paths+'</div>'
    followup=''
    if key=='payment':
        followup='<section class="return"><h2>بازگشت به مسیر سفارش</h2><p>فقط با ثبت پرداخت موفق برای سفارش معتبر، ارجاع به انبار خودکار است. تماس یا رفع خطا به‌تنهایی برای ارجاع کافی نیست.</p><a href="/sales/flows/order/">ادامه در فرایند سفارش و انبار</a></section>'
    elif key=='order':
        followup='<a href="/sales/flows/payment/">مشاهدهٔ پیگیری پرداخت ناموفق</a>'
    return f"""<!doctype html>
<html dir="rtl" lang="fa">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{f.title} | فرایندهای فروش ایویز</title>
<link rel="canonical" href="https://eways3d.cv{route(key)}">
<link rel="icon" href="/studio/eways-logo.png">
<link rel="preload" href="/fonts/vazirmatn-arabic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/workspace.css?v=9">
<link rel="stylesheet" href="/studio/units.css?v=1">
<link rel="stylesheet" href="/sales/flows/reader.css?v=2">
</head>
<body>{header}
<main id="main"><section id="sales" aria-label="فرایندهای فروش">
<aside class="index">
 <a class="back" href="/sales/">بازگشت به پلان فروش</a>
 <h2>فرایندهای فروش</h2>
 <nav aria-label="انتخاب فرایند">{nav}</nav>
 <div class="related"><h3>{'ادامه در انبار' if f.warehouse else 'جایگاه روی پلان'}</h3>{places}</div>
</aside>
<article class="{key}">
 <header class="headline"><h1>{f.title}</h1>
 <a class="download" href="/sales/flows/{key}.bpmn" download="Eways-Sales-{key}.bpmn"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>دانلود <bdi>BPMN 2.0</bdi></a></header>
 <p class="intro">{f.intro}</p>
 <p class="basis">بر پایهٔ شرح واحد فروش · برای بازبینی</p>
 {ladder(f.steps)}{paths}
 {followup if key=='payment' else ''}
 <footer><h2>{'مسیر مرتبط' if key=='order' else 'پرسش باز'}</h2><p>{f.open_issue}</p>
 {followup if key=='order' else ''}
 <a href="/sales/?view=research">منابع عمومی و حدود اطلاعات</a></footer>
</article>
</section></main>
<script defer src="/studio/nav.js?v=9s"></script></body></html>"""

def generate(out,header):
    target=out/'sales/flows'
    target.mkdir(exist_ok=True)
    (target/'reader.css').write_text(Path('sales/reader.css').read_text())
    for key in flows:
        folder=target/key
        folder.mkdir(exist_ok=True)
        (folder/'index.html').write_text(page(key,header))
        (target/(key+'.bpmn')).write_bytes(export(key))

