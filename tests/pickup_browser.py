"""Offline Chromium regression test for the pickup viewer. Use a local origin for request interception, e.g. python tests/pickup_browser.py http://127.0.0.1:8080/ --output /tmp/review."""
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
    page.on("pageerror", lambda e:errors.append(str(e)))
    page.on("response",lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    def snap(name):
        if opt.output:
            page.wait_for_timeout(380)  # let native touch feedback clear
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
    page.goto(opt.url)
    act(pick("#buildings button").filter(has_text="ساختمان ۵۱۰"))
    el=pick('[data-pickup="menu"]' if flat else '[data-pickup="marker"]')
    expect(el).to_be_visible()
    if not flat:
        expect(pick('#canvaswrap canvas[data-rendered=true]')).to_be_visible()
    else:
        expect(pick('#fallback')).to_be_visible()
    snap('building')
    act(el)
    dialog=pick('#pickup510')
    expect(dialog).to_be_visible()
    expect(pick('[data-close]')).to_be_focused()
    assert dialog.evaluate('(e)=>e.scrollWidth<=e.clientWidth')
    snap('street')
    act(pick('.pk-pin'))
    expect(pick('[data-view="1"]')).to_have_attribute("aria-pressed","true")
    if not touch: page.wait_for_timeout(1200)  # capture the final eased camera position
    snap('close')
    svg=pick('.pk-scene svg')
    mat=svg.locator('[data-axis]').first
    before=mat.get_attribute("transform")
    act(pick('[data-turn="1"]'))
    expect(mat).not_to_have_attribute('transform',before)
    act(pick('[data-turn="0"]'))
    act(pick('[data-view="2"]'))
    expect(pick('#pk-bags')).to_have_attribute("visibility","visible")
    expect(pick('.pk-copy')).to_contain_text('چیدمان شماتیک')
    snap('parcels')
    page.keyboard.press("Escape")
    expect(dialog).to_be_hidden()
    expect(el).to_be_focused()
    page.keyboard.press("Enter")
    expect(dialog).to_be_visible()
    act(pick('[data-close]'))
    expect(dialog).to_be_hidden()
    pick('#floorPicker').select_option('pickup')
    expect(dialog).to_be_visible()
    act(pick('[data-close]'))
    expect(pick('#floorPicker')).to_have_value('')
    act(pick('[data-example="2.309B"]'))
    expect(pick('#selection')).to_contain_text('2.309B')
    act(pick('[data-example="5.222"]'))
    expect(pick('#searchout button')).to_have_count(2)
    page.goto(opt.url+'?warehouse=510&zone=pickup')
    expect(pick('[data-view="1"]')).to_have_attribute("aria-pressed","true")
    act(pick('[data-close]'))
    expect(page).to_have_url(opt.url+'?warehouse=510')
    if flat:
        page.goto(opt.url+'building.html?mode=accessible')
        act(pick('[data-pickup="accessible"]'))
        expect(dialog).to_be_visible()
    assert not errors, errors
    print(w,'PASS', 'fallback' if flat else 'WebGL',flush=True)
    page.close()

with sync_playwright() as pw:
    for flat in (False,True):
        browser=pw.chromium.launch(executable_path=opt.browser,args=['--disable-webgl'] if flat else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for w,h in ([(375,812)] if flat else [(1440,960),(390,844),(360,800),(768,1024)]):
            run(browser,w,h,flat)
        browser.close()
