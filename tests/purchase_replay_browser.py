"""Exercise the actual R09 controls and compare each replay step with the BPMN XML.

Run with --browser /path/to/chromium. Chromium's test clock advances the real
requestAnimationFrame loop. No app hooks, external services or live data.
"""
from datetime import datetime, timezone
from urllib.parse import parse_qs
from xml.etree import ElementTree as ET

from procurement_browser import args, base, expect, json, serve, site, sync_playwright, urlparse

models=json.loads((site/'procurement/index.json').read_text())['models']
assert len(models)==11 and sum(bool(m.get('evidence')) for m in models)==3

def state(t):
    return {k:v[0] for k,v in parse_qs(urlparse(t.url).query).items()}

def run(b,width,flat):
    t=b.new_page(viewport={'width':width,'height':820 if flat else 960},
                 reduced_motion='reduce' if flat else 'no-preference',is_mobile=flat,has_touch=flat)
    t.route('**/*',serve)
    t.set_default_timeout(20000)
    t.set_default_navigation_timeout(45000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    q=t.locator
    def ready():
        expect(q('#main:not([inert]) #stepTitle:not(:empty)')).to_be_visible(timeout=12000)
        assert q('#fallback').is_visible()==flat
        assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
    def press(selector):
        if flat:q(selector).tap()
        else:q(selector).click()
    def seek(s):
        q('#time').evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",s)
    def seconds():
        return float(q('#time').input_value())
    t.goto(base+'?warehouse=510&zone=supply-p3')
    expect(q('.floor-catalog a[href*="scenario="]')).to_have_count(11,timeout=15000)
    for m in models:
        expect(q('.floor-catalog a[href$="scenario='+m['id']+'"]')).to_have_count(1)
    press('.floor-catalog a[href$="scenario=buy-demand"]')
    ready()
    expect(q('#purchaseFlow option')).to_have_count(11)
    q('#purchaseSignal').select_option('sales')
    expect(q('#purchaseRoute')).to_contain_text('فروش')
    q('#purchaseTeam').select_option('glass')
    expect(q('#purchaseTeam')).to_have_value('glass')
    q('#scenarioUnit').select_option('sales')
    expect(q('#scenarioUnit')).to_have_value('sales')
    q('#scenarioUnit').select_option('warehouse')
    expect(q('#scenarioUnit')).to_have_value('warehouse')
    q('#scenarioUnit').select_option('purchase')
    expect(q('#purchaseFlow')).to_have_value('buy-demand')
    ready()
    q('#purchaseFlow').select_option('buy-quote')
    expect(q('#purchaseFlow')).to_have_value('buy-quote')
    ready()
    if flat:
        expect(q('#follow')).to_be_hidden()
    else:
        for button in ['#top','#zin','#zout','#iso','#follow']:
            press(button)
        expect(q('#follow')).to_have_attribute('aria-pressed','true')
        press('#play')
        t.wait_for_timeout(1200)
        press('#play')
        assert seconds()>0
        press('#follow')
    t.clock.install(time=datetime.now(timezone.utc))
    for m in models:
        slug=m['id']
        tree=ET.parse(site/'procurement'/(slug+'.bpmn'))
        roles={n.text:lane.get('name') for lane in tree.findall('.//{*}lane') for n in lane.findall('{*}flowNodeRef')}
        team=m['rooms'][-1]
        t.goto(base+'network/?scope=buy&team='+team+'&flow='+slug)
        press('.buy-nav a[href*="scenario='+slug+'"]')
        ready()
        expect(q('#purchaseStatus')).to_have_text(m['status'])
        expect(q('#purchaseTeam')).to_have_value(team)
        expect(q('#purchaseFlow')).to_have_value(slug)
        expect(q('#steps button')).to_have_count(6)
        for branch in ['0','1']:
            if branch=='1':
                q('#salesBranch').select_option(branch)
                expect(q('#salesBranch')).to_have_value(branch)
                assert state(t)['branch']==branch
            press('#restart')
            assert seconds()==0
            press('#play')
            t.clock.fast_forward(200)
            t.clock.fast_forward(900)
            press('#play')
            pause=seconds()
            t.clock.fast_forward(300)
            assert pause>0 and pause==seconds(),(pause,seconds())
            seek(13.42)
            assert state(t)['offset']=='1.42',state(t)
            if flat or branch=='1':
                t.reload(wait_until='domcontentloaded')
                ready()
            assert seconds()==13.42 and state(t)['branch']==branch
            press('#restart')
            press('#play')
            t.clock.fast_forward(60)
            keys=['start','define','verify','gate']+(['hold','pending'] if branch=='1' else ['accept','done'])
            for i,key in enumerate(keys):
                target=i*4+1
                if seconds()<target:t.clock.fast_forward(int(1000*(target-seconds())))
                expected=tree.find('.//*[@id="'+key+'"]').get('name')
                assert q('#stepTitle').text_content()==expected,(slug,key,expected,seconds(),t.url)
                assert roles[key] in q('#serial').text_content()
                assert state(t)['step']==str(i+1)
                assert 'branch='+branch+'&step='+str(i+1) in q('#benchLink').get_attribute('href')
                if flat:assert q('#motionFallback svg').is_visible()
                if i==4 and slug in ('buy-stagnant','buy-order') and branch=='0':
                    assert q('#stageChannel').get_attribute('data-channel')==('ticket' if slug=='buy-stagnant' else 'goods')
            t.clock.fast_forward(4500)
            assert seconds()==24 and state(t)['offset']=='4'
            expect(q('#play')).to_have_attribute('aria-pressed','false')
            press('#prev')
            assert seconds()==16
            press('#next')
            assert seconds()==20
            q('#time').focus()
            t.keyboard.press('Home')
            assert seconds()==0
            assert not errors,errors
        print('PASS',width,slug,'2 x 6 steps',flush=True)
    t.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        for width,flat in [(360,True),(1440,False)]:
            b=pw.chromium.launch(executable_path=args.browser,args=['--disable-webgl'] if flat else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            run(b,width,flat)
            b.close()
