"""Exercise deployed entry paths with the local site's static bytes and Chromium."""
import argparse,json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
p.add_argument('--browser')
p.add_argument('--out',type=Path,default=Path('dist/buy'))
args=p.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
site=Path(__file__).resolve().parents[1]/'site'
def serve(r):
 u=urlparse(r.request.url)
 f=(site/u.path.lstrip('/')).resolve()
 if u.hostname!='eways3d.cv' or not f.is_relative_to(site):return r.abort()
 if f.is_dir():f=f/'index.html'
 if not f.exists() and not f.suffix:f=f.with_suffix('.html')
 if not f.is_file():return r.fulfill(status=404)
 r.fulfill(path=f)
base='https://eways3d.cv/'
def run(b,w,h,flat):
 touch=w<800
 t=b.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
 t.route('**/*',serve);t.set_default_timeout(20000)
 errors=[]
 def err(x):errors.append(str(x));print(str(x)[:190],flush=True)
 t.on('pageerror',err)
 t.on('console',lambda m:err(m.text) if m.type=='error' else None)
 t.on('response',lambda r:err(r.url) if r.status>=400 else None)
 q=t.locator
 def act(l):
  if isinstance(l,str):l=q(l)
  l.tap() if touch else l.click()
 def snap(n,delay=220):
  t.wait_for_timeout(delay)
  t.screenshot(path=args.out/f'{w}-{n}.png')
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),n
  assert not errors,errors
 t.goto(base)
 act(q('#buildings button').filter(has_text='ساختمان ۵۱۰'))
 act(q('#zones button').filter(has_text='واحد خرید') if flat else '#labels [data-supply-level]')
 layer='#supplyFallback' if flat else '#labels'
 expect(q(layer+' [data-supply-team]')).to_have_count(6)
 snap('floor',550 if touch else 1450)
 if w==1440:q('#canvaswrap').screenshot(path=args.out/'stage.png')
 for key in ['corporate','b2c','marketing','glass','mobile','accessories']:
  control=q('[data-team='+key+']')
  if key=='corporate':act(layer+' [data-supply-team=corporate]')
  elif key=='marketing':control.focus();t.keyboard.press('Enter')
  else:act(control)
  expect(control).to_have_attribute('aria-pressed','true')
  if key=='corporate':snap('corp',1100)
  if key=='b2c':expect(q('#selection a[href*="via=ferfere"]')).to_be_visible()
  act(control)
 if not flat:
  act('#plan')
  snap('plan',450 if touch else 1350)
 if w==1440:q('#canvaswrap').screenshot(path=args.out/'top.png')
 act('[data-team=marketing]')
 act('#selection a[href*="/studio/?flow=buy-campaign"]')
 expect(q('.buy-svg')).to_be_visible()
 snap('studio')
 q('.buy-run select').select_option('1')
 act('.buy-run button:last-of-type')
 expect(q('.buy-current h2')).to_contain_text('متوقف')
 act('.buy-nav a[href*="/operations/"]')
 expect(q('#purchaseFlow')).to_have_value('buy-campaign')
 expect(q('#salesBranch')).to_have_value('1')
 expect(q('#stepTitle')).to_contain_text('متوقف')
 act('#restart')
 act('#play')
 expect(q('#serial')).to_contain_text('۲ از ۶',timeout=12000)
 act('#play')
 snap('replay')
 act('#atlasLink')
 expect(q('.buy-graph')).to_be_visible()
 snap('graph')
 act(q('.buy-graph a').filter(has_text='جانبی شرکتی'))
 expect(q('.buy-graph')).to_contain_text('انکر')
 t.goto(base+'network/?node=procurement')
 expect(q('#detail')).to_contain_text('کارگروه خرید')
 snap('network')
 act('#detail a[href*="supply-p3"]')
 expect(q('[data-team]')).to_have_count(6)
 t.goto(base+'studio/#docs')
 expect(q('.buy-guide')).to_be_visible()
 t.goto(base+'studio/?flow=intake#process')
 expect(q('#process [data-flow=intake][aria-pressed=true]')).to_be_visible()
 expect(q('#process .buy-switch')).to_be_visible()
 t.goto(base+'operations/?scenario=mixed')
 expect(q('#main:not([inert]) #stepTitle:not(:empty)')).to_be_visible()
 snap('existing')
 t.goto(base+'?warehouse=510&zone=sales-p1')
 act('[data-sales-role=staff]')
 act('.office-research')
 expect(q('#salePaths details')).to_have_count(6)
 for detail in q('#salePaths summary').all():act(detail)
 t.evaluate("scrollTo(0,0)")
 snap('sales')
 act('#research a[href*="buy-demand"]')
 expect(q('.buy-nav strong')).to_contain_text('گزارش‌شده')
 q('.buy-run select').select_option('1')
 act('.buy-run button:last-of-type')
 expect(q('.buy-current h2')).to_contain_text('دخالت نکنید')
 snap('daily')
 act('.buy-info a[href*="buy-stagnant"]')
 act('.buy-nav a[href*="operations"]')
 expect(q('#purchaseFlow')).to_have_value('buy-stagnant')
 act(q('#steps button').nth(4))
 expect(q('#stepTitle')).to_contain_text('مزایده')
 snap('auction')
 act('#processNetwork')
 expect(q('#detail')).to_contain_text('رسوب')
 snap('atlas')
 act('#detail [data-node=auction]')
 expect(q('#detail')).to_contain_text('آخرین')
 t.goto(base+'network/?node=buy-quote')
 expect(q('#detail')).to_contain_text('تکنوسان')
 act('#detail a[href*="scenario=buy-quote"]')
 expect(q('#purchaseFlow')).to_have_value('buy-quote')
 snap('quote')
 if w==1440:
  for old in json.loads((site/'studio/flows/graph.json').read_text())['models']:
   slug=old['id']
   t.goto(base+'studio/?flow='+slug+'#process')
   expect(q('#process [data-flow="'+slug+'"][aria-pressed=true]')).to_be_visible()
  for old in ['inbound','mixed','stock','sales-news','sales-order','sales-refund','sales-call','sales-payment','sales-claim']:
   t.goto(base+'operations/?scenario='+old)
   expect(q('#main:not([inert]) #stepTitle:not(:empty)')).to_be_visible()
   act('#next')
   expect(q('#scenarioUnit')).to_have_value('sales' if old.startswith('sales') else 'warehouse')
  for m in json.loads((site/'procurement/index.json').read_text())['models']:
   t.goto(base+'studio/?flow='+m['id']+'#process')
   expect(q('.buy-svg [data-step]')).to_have_count(8)
   for br in ['0','1']:
    q('.buy-run select').select_option(br)
    act('.buy-run button:last-of-type')
    expect(q('.buy-current h2')).to_have_text(m['steps'][int(br)+3].split('|')[0])
    act('.buy-run button:last-of-type')
    expect(q('.buy-run button:last-of-type')).to_be_disabled()
   with t.expect_download() as d:act('.buy-head a')
   assert d.value.path().read_bytes()==(site/'procurement'/(m['id']+'.bpmn')).read_bytes()
   t.goto(base+'operations/?scenario='+m['id']+'&branch=1&step=5')
   expect(q('#stepTitle')).to_have_text(m['steps'][4].split('|')[0])
 assert not errors,errors
 print('PASS',w,flat,flush=True);t.close()
if __name__=='__main__':
 with sync_playwright() as p:
  for flat in [False,True]:
   b=p.chromium.launch(executable_path=args.browser,args=['--disable-webgl'] if flat else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
   for w,h in ([(375,812)] if flat else [(390,844),(1440,960),(360,800),(768,1024)]):run(b,w,h,flat)
   b.close()
