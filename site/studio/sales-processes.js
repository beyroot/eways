/* Sales and Warehouse share the original Studio viewer; this adds unit navigation,
   shareable selection and BPMN DI annotations/service-task markers to sales diagrams. */
(() => {
  'use strict';
  const process = document.getElementById('process');
  if (!process) return;
  const svgNS = 'http://www.w3.org/2000/svg';
  const cfg = new Map();
  let dataStarted = false;
  let displayed = '';
  let nav = null;
  let relatedBox = null;
  let requestQueued = false;

  const el = (name, cls, text) => {
    const node = document.createElement(name);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const svgEl = (name, attrs, text) => {
    const node = document.createElementNS(svgNS, name);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (text) node.textContent = text;
    return node;
  };
  function modelFromUrl() {
    return new URLSearchParams(location.search).get('flow') || '';
  }
  function currentTab() {
    return nav?.querySelector('[data-flow][aria-pressed="true"]');
  }
  function tab(id) {
    return [...(nav?.querySelectorAll('[data-flow]') || [])].find(b => b.dataset.flow === id);
  }
  function syncDeepLink() {
    if (process.hidden || location.hash !== '#process') return;
    const requested = modelFromUrl();
    const node = requested && tab(requested);
    if (node && node !== currentTab()) node.click();
  }
  function updateUrl(b) {
    if (!b || location.hash !== '#process') return;
    const url = new URL(location.href);
    if (b.dataset.flow.startsWith('sales-') || b.dataset.flow !== 'intake') {
      url.searchParams.set('flow', b.dataset.flow);
    } else {
      url.searchParams.delete('flow');
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url.href);
  }
  function unitGroup(title, cls, buttons) {
    const row = el('div', 'process-unit '+cls);
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', title);
    const heading = el('p', 'process-unit-title', title);
    heading.setAttribute('aria-hidden','true');
    const actions = el('div', 'process-unit-actions');
    actions.append(...buttons);
    row.append(heading, actions);
    return row;
  }
  function groupTabs() {
    const n = process.querySelector('.bpmn-tabs');
    if (!n || n.dataset.unitsGrouped) return;
    const buttons = [...n.querySelectorAll('button[data-flow]')];
    const sales = buttons.filter(b => b.dataset.flow.startsWith('sales-'));
    const warehouse = buttons.filter(b => !b.dataset.flow.startsWith('sales-'));
    if (sales.length !== 6 || warehouse.length !== 3) return;
    nav = n;
    const bar=el('div','buy-switch');
    bar.innerHTML='<div class="buy-switch"><span>انبار و فروش</span><a href="/sales/?view=research">راهنمای فروش</a><a href="/studio/?flow=buy-demand#process">خرید · روال‌ها و پیشنهادها</a></div>';
    n.before(bar.firstChild);
    const title = process.querySelector('.pagehead h1');
    if (title) title.textContent = 'فرایندهای انبار و فروش';
    n.dataset.unitsGrouped = '1';
    const groups = [unitGroup('انبار', 'unit-warehouse', warehouse), unitGroup('فروش', 'unit-sales', sales)];
    n.replaceChildren(...groups);
    n.addEventListener('click', e => {
      const selected = e.target.closest('button[data-flow]');
      if (selected) updateUrl(selected);
    });
    syncDeepLink();
  }
  function wrap(s, length) {
    const lines = [];
    let buf = '';
    for (const word of s.split(/\s+/)) {
      if (buf && buf.length + word.length + 1 > length) { lines.push(buf); buf = ''; }
      buf += (buf ? ' ' : '') + word;
    }
    if (buf) lines.push(buf);
    return lines;
  }
  function addDi(svg, m) {
    if (svg.dataset.salesDi === m.id) return;
    svg.dataset.salesDi = m.id;
    for (const a of (m.annotations || [])) {
      const group = svgEl('g', {class:'sales-di-annotation', role:'note', 'aria-label':a.text});
      let {x,y,w,h} = a;
      group.append(svgEl('polyline', {class:'sales-di-association', points:a.points.map(pt => pt.join(',')).join(' ')}));
      group.append(svgEl('rect', {x,y,width:w,height:h,class:'sales-di-note-bg'}));
      group.append(svgEl('path', {d:`M ${x+12} ${y} H ${x} v ${h} h 12`,class:'sales-di-note-bracket'}));
      const lines = wrap(a.text, 50), label = svgEl('text', {x:x+w/2,y:y+Math.max(16,(h-(lines.length-1)*15)/2),'text-anchor':'middle',direction:'rtl'});
      lines.forEach((line,i) => label.append(svgEl('tspan', {x:x+w/2,dy:i ? 15 : 0},line)));
      group.append(label);
      svg.append(group);
    }
    for (const n of m.nodes.filter(n => n.type === 'service')) {
      const node = [...svg.querySelectorAll('.wf-node[data-node]')].find(g => g.dataset.node === n.id);
      if (!node) continue;
      const icon = svgEl('g', {class:'sales-di-service','aria-hidden':'true',transform:`translate(${n.x+14},${n.y+14})`});
      icon.append(svgEl('circle',{r:4.4}), svgEl('circle',{r:1.35}));
      for (let i=0;i<8;i++) icon.append(svgEl('line',{x1:0,y1:4.4,x2:0,y2:6.4,transform:`rotate(${i*45})`}));
      node.append(icon);
    }
  }
  function addRelated(m) {
    if (displayed === m.id && relatedBox?.isConnected) return;
    displayed = m.id;
    relatedBox?.remove();
    const stack = el('div','sales-process-related');
    stack.append(el('p','sales-process-label','مسیرهای مرتبط'));
    for (const entry of (m.related || [])) {
      const b = el('button','',entry.label);
      b.type = 'button';
      b.onclick = () => tab(entry.model)?.click();
      stack.append(b);
    }
    if (m.replay) {
      const a = el('a','','بازپخش سه‌بعدی همین مسیر');
      a.href = '/operations/?scenario='+encodeURIComponent(m.replay);
      stack.append(a);
    }
    if (m.id==='fulfillment'||m.id==='sales-order'){
      const link=el('a','','مسیر تحویل حضوری پس از آماده‌سازی');
      link.href='/pickup/';
      stack.append(link);
    }
    const room = {'intake':'mobile','sales-news':'marketing','sales-call':'accessories','sales-order':'b2c'}[m.id];
    if(room){
      const a=el('a','',m.id==='sales-order'?'فضای جداگانهٔ فرفره':'پلان طبقهٔ سوم');
      a.href='/?warehouse=510&zone=supply-p3&team='+room;
      stack.append(a);
    }
    relatedBox = stack;
    process.append(stack);
  }
  function sync() {
    if (!dataStarted && process.querySelector('.bpmn-tabs')) {
      dataStarted = true;
      fetch('/studio/flows/graph.json?v=r09s2').then(r => {
        if (!r.ok) throw new Error('process data unavailable');
        return r.json();
      }).then(({models}) => {
        models.filter(m => m.unit === 'sales').forEach(m => cfg.set(m.id, m));
        queue();
      }).catch(() => {});
    }
    groupTabs();
    const id = currentTab()?.dataset.flow;
    if (id==='intake'){addRelated({id,replay:'inbound'});return}
    if (id==='fulfillment'){
      addRelated({id,replay:'mixed'});
      return;
    }
    const model = cfg.get(id);
    if (!model) {
      if (relatedBox?.isConnected) relatedBox.remove();
      displayed = '';
      return;
    }
    const svg = process.querySelector('.bpmn-board svg.bpmn-svg');
    if (svg) addDi(svg,model);
    addRelated(model);
  }
  function queue() {
    if (requestQueued) return;
    requestQueued = true;
    queueMicrotask(() => { requestQueued = false; sync(); });
  }
  new MutationObserver(queue).observe(process,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-pressed']});
  addEventListener('hashchange', () => { groupTabs(); syncDeepLink(); });
  addEventListener('popstate', () => { groupTabs(); syncDeepLink(); });
  queue();
})();
