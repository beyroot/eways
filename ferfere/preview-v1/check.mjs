import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const raw=readFileSync('snapshot.json','utf8').trim();
const db=JSON.parse(raw);
assert.equal(db.schemaVersion,1);
assert.equal(db.products.length,15);
assert.equal(db.categories.length,6);
assert.equal(new Set(db.products.map(p=>p.slug)).size,15);
assert.equal(new Set(db.products.map(p=>p.productId)).size,15);
const seen=new Set();
const status={purchase_control:0,unavailable:0,null:0};
function reference(sku,variantKey) {
  assert(/^\d+$/.test(sku)&&/^\d+=\d+(,\d+=\d+)*$/.test(variantKey));
  const key=sku+'@'+variantKey;
  assert(!seen.has(key));seen.add(key);
}
for(const p of db.products){
  assert(p.url==='https://ferfere.com/product/'+p.slug);
  assert(p.httpStatus===200&&p.image.status===200&&existsSync(p.image.file));
  assert(Number.isFinite(Date.parse(p.retrievedAt)));
  assert(db.categories[p.categoryId].id===p.categoryId);
  if(p.sku) {
    reference(p.sku,p.variantKey);
    assert.equal(p.variantKey,p.selectedAttributes.map(a=>a.attributeId+'='+a.valueId).join(','));
    assert.equal(p.color,p.selectedAttributes[0].label);
    assert.equal(p.warranty,p.selectedAttributes[1].label);
  } else {
    assert.deepEqual([p.variantKey,p.color,p.warranty,p.selectedAttributes],[null,null,null,null]);
    for(const v of p.unselectedReferences)reference(v.sku,v.variantKey);
  }
  assert(Object.hasOwn(status,p.purchaseState));status[p.purchaseState]++;
  if(p.purchaseState==='purchase_control'){
    assert(p.sku&&Number.isSafeInteger(p.priceToman)&&p.priceToman>0);
    assert(p.previousPriceToman===null||p.previousPriceToman>p.priceToman);
  }else{
    assert.deepEqual([p.priceToman,p.previousPriceToman],[null,null]);
    assert(p.notes.length);
  }
}
for(const entry of [...db.categories,...Object.values(db.services)])assert(entry.url.startsWith('https://ferfere.com/')&&entry.status===200);
const js='// Generated from snapshot.json for offline use.\nconst snapshot = '+raw+';\nconst products = snapshot.products;\n';
if(process.argv.includes('--sync'))writeFileSync('items.js',js);
assert.equal(js,readFileSync('items.js','utf8'));
console.log('Verified',seen.size,'unique SKU/variant references',status);
