"""Browser regression. Serve only checked-out files via Playwright interception."""
from pathlib import Path
import argparse, re
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser()
parser.add_argument('--browser')
parser.add_argument('--out',type=Path,default=Path('dist/screens'))
args=parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
repo=Path(__file__).resolve().parents[1]
base='https://eways3d.cv'
fer='https://ferfere.eways3d.cv'
roots={base:repo/'site',fer:repo/'ferfere/CLAUDE/prototype'}

def test(browser,w,h):
    p=browser.new_page(viewport={'width':w,'height':h},has_touch=w<800,is_mobile=w<800,reduced_motion='reduce' if w<800 else 'no-preference')
    p.set_default_timeout(7200)
    problems=[]
    p.on('pageerror',lambda e:problems.append(str(e)))
    p.on('console',lambda m:problems.append(m.text[:100]) if m.type=='error' else None)
    p.on('response',lambda r:problems.append(str(r.status)+r.url) if r.status>=400 else None)
    def serve(route):
        u=urlparse(route.request.url)
        origin=u.scheme+'://'+u.netloc
        if origin not in roots:
            problems.append('unexpected request '+origin)
            return route.abort()
        root=roots[origin]
        if origin==fer and u.path in ('/yalda','/yalda/','/christmas','/christmas/'):
            assert u.path+' /festival 302' in (root/'_redirects').read_text()
            # Redirects leave the Playwright interception chain. Navigate within the fixture.
            return route.fulfill(content_type="text/html",body='<script>location.replace("/festival")</script>')
        f=(root/u.path.lstrip('/')).resolve()
        assert f.is_relative_to(root)
        if f.is_dir():f=f/'index.html'
        if not f.exists() and not f.suffix:f=f.with_suffix('.html')
        if not f.is_file():return route.fulfill(status=404)
        route.fulfill(path=f)
    p.route('**/*',serve)
    find=p.locator
    def click(q):
        el=find(q).first
        el.tap() if w<800 else el.click()
    def snap(name):
        p.wait_for_timeout(425)
        p.screenshot(path=args.out/f'{w}-{name}.png')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,name)
        assert not problems,problems
    p.goto(base+'/building?mode=accessible')
    expect(find('[data-floor=pickup]')).to_be_visible()
    find('[data-floor=pickup]').focus()
    p.keyboard.press('Enter')
    expect(find('#pickup510')).to_be_visible()
    click('.pk-links a[href="/pickup/"]')
    expect(find('#eways')).to_be_visible()
    snap('ground')
    click('[data-via=ferfere]')
    expect(find('#ferfere')).to_be_visible()
    click('#ferfere a')
    expect(find('[data-live]').first).to_contain_text('ثبت')
    snap('design')
    click('[data-city=other]')
    expect(find('[data-eta-head]')).to_have_text('ارسال پستی')
    assert find('#spot a').first.get_attribute('href').startswith('https://ferfere.com/product/')
    click('.review a[href="/yalda/"]')
    expect(p).to_have_url(fer+'/festival')
    expect(find('#band-tabs button').first).to_be_visible()
    snap('yalda')
    click('#fal-btn')
    expect(find('#fal-out')).to_be_visible()
    click('.review a[href*="via=ferfere"]')
    expect(find('#ferfere')).to_be_visible()
    snap('consumer')
    click('#ferfere a[href*="node=ferfere"]')
    expect(find('#detail')).to_contain_text('فرفره')
    click('#detail [data-node=pickup]')
    expect(find('#detail')).to_contain_text('نگهداری موقت')
    snap('network')
    click('#detail a[href*="zone=pickup"]')
    expect(find('#pickup510')).to_be_visible()
    p.goto(base+'/studio/?flow=fulfillment#process')
    expect(find('#process')).to_be_visible()
    expect(find('#process')).to_contain_text('سفارش')
    expect(find('#process .sales-process-related a[href="/pickup/"]')).to_be_visible()
    p.goto(base+'/operations/?scenario=mixed')
    expect(find('#play')).to_be_visible()
    click('#next')
    snap('replay')
    p.goto(base+'/?warehouse=510&zone=sales-p1&room=supervisor')
    expect(find('#selection')).to_contain_text('سرپرست')
    assert not problems,problems
    p.close()
    print('PASS',w,flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=args.browser,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in [(390,844),(1440,960),(360,800),(768,1024)]:test(b,w,h)
    b.close()
