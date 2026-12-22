"""Offline Chromium regression test for the supply viewer. Use a local origin for request interception, e.g. python tests/supply_browser.py http://127.0.0.1:8080/ --output /tmp/review."""
from pathlib import Path
import argparse
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

args = argparse.ArgumentParser()
args.add_argument("url")
args.add_argument("--output", type=Path)
args.add_argument("--browser")
opt = args.parse_args()
assert urlparse(opt.url).hostname in {"127.0.0.1", "localhost"}
if opt.output:
    opt.output.mkdir(exist_ok=True, parents=True)

def run(browser, w, h, flat=False):
    touch = w < 800
    page = browser.new_page(viewport={"width":w, "height":h}, is_mobile=touch, has_touch=touch,
                            reduced_motion="reduce" if touch else "no-preference")
    page.set_default_timeout(9500)
    errors = []
    page.on("pageerror",lambda e:print(str(e), flush=True))
    page.on("pageerror", lambda e:errors.append(str(e)))
    page.on("response",lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    def snap(name):
        if opt.output:
            page.wait_for_timeout(460 if touch else 1150)  # let native touch feedback clear
            page.screenshot(path=opt.output/f"{w}-{name}.png")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    pick=page.locator
    def act(el):
        el.tap() if touch else el.click()
    # Exercise the actual static site bytes without external requests or a test server.
    root = (Path(__file__).resolve().parents[1]/"site").resolve()
    def static_fixture(route):
        url=urlparse(route.request.url)
        if url.hostname!=urlparse(opt.url).hostname:
            return route.abort()
        path=(root/url.path.lstrip("/")).resolve()
        if not path.is_relative_to(root):
            return route.abort()
        if path.is_dir(): path=path/"index.html"
        if not path.exists() and not path.suffix: path=path.with_suffix(".html")
        if not path.is_file(): return route.fulfill(status=404)
        route.fulfill(path=path)
    page.route("**/*",static_fixture)
    direct='?warehouse=510&zone=supply-p3'
    page.goto(opt.url)
    act(pick("#buildings button").filter(has_text="ساختمان ۵۱۰"))
    marker=pick('#labels [data-supply-level]')
    if flat:
        act(pick('#zones button').filter(has_text='واحد خرید'))
    else:
        expect(marker).to_be_visible()
        snap('tower')
        act(marker)
    expect(pick('[data-unit=procurement]')).to_be_visible()
    expect(pick('#floorPicker')).to_have_value('supply-p3')
    expect(pick('#rackPicker')).to_be_hidden()
    expect(pick('#selection')).to_contain_text('شماتیک')
    tag='#supplyFallback ' if flat else '#labels '
    mobile=pick(tag+'[data-supply-team=mobile]')
    expect(mobile).to_be_visible()
    snap('p3')
    act(mobile)
    expect(pick('[data-team=mobile]')).to_have_attribute('aria-pressed','true')
    snap('mobile')
    if not flat:
        act(pick('#plan'))
        expect(pick('#plan')).to_have_attribute('aria-pressed','true')
    glass=pick('[data-team=glass]')
    glass.focus()
    page.keyboard.press('Enter')
    expect(glass).to_be_focused()
    expect(pick(tag+'[data-supply-team=glass]')).to_have_attribute('aria-pressed','true')
    act(pick('[data-team=accessories]'))
    expect(pick('#selection .supply-note')).to_contain_text('لوازم جانبی')
    act(pick('[data-team=accessories]'))
    expect(pick('[data-team][aria-pressed=true]')).to_have_count(0)
    pick('.stage').evaluate("el=>el.scrollIntoView({block:'start'})")
    snap('plan')
    act(pick('#backLevel'))
    expect(pick('[data-unit=procurement]')).to_have_count(0)
    act(pick('#zones button').filter(has_text='فروش'))
    expect(pick('#floorPicker')).to_have_value('sales-p1')
    expect(pick('#supplyFallback')).to_be_hidden()
    act(pick('#browse'))
    act(pick('#destinations a[href$="supply-p3"]'))
    expect(page).to_have_url(opt.url+direct)
    for flow in ['intake','sales-news']:
        act(pick('#selection a[href*="flow='+flow+'"]'))
        expect(page).to_have_url(opt.url+'studio/?flow='+flow+'#process')
        expect(pick('#process [data-flow="'+flow+'"][aria-pressed=true]')).to_be_visible()
        page.goto(opt.url+direct+'&team=glass')
        expect(pick('[data-team=glass]')).to_have_attribute('aria-pressed','true')
    if not flat:
        act(pick('[data-example="2.309B"]'))
        expect(pick('#selection')).to_contain_text("2.309")
        expect(pick('[data-unit=procurement]')).to_have_count(0)
        pick('#q').fill("5.222")
        pick('#q').press("Enter")
        expect(pick('#searchout button')).to_have_count(2)
    if flat:
        page.goto(opt.url+'building?mode=accessible')
        snap('accessible')
        pick('[data-floor=supply]').focus()
        page.keyboard.press('Enter')
        expect(page).to_have_url(opt.url+direct)
        expect(pick('#supplyFallback svg')).to_be_visible()
    assert not errors, errors
    print(w,'PASS','fallback' if flat else 'WebGL',flush=True)
    page.close()

with sync_playwright() as pw:
    for flat in (False,True):
        browser=pw.chromium.launch(executable_path=opt.browser,args=['--disable-webgl'] if flat else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for w,h in ([(375,812)] if flat else [(390,844),(1440,960),(360,800),(768,1024)]):
            run(browser,w,h,flat)
        browser.close()
