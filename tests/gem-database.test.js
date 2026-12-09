'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

test('gem database has consistent required fields and exposes duplicate names for remediation',()=>{
  const source=fs.readFileSync(path.join(__dirname,'..','gems-database.js'),'utf8');
  const gems=vm.runInNewContext(source+'\n;ALL_GEMS');
  assert.ok(Array.isArray(gems));
  assert.ok(gems.length>=500,'expected large reference library');
  const required=['name','ri','biref','fluor','color','system'];
  const missing=gems.filter(g=>required.some(k=>!(k in g)));
  assert.equal(missing.length,0,'records missing required fields: '+missing.map(g=>g.name).join(', '));
  const names=gems.map(g=>String(g.name).trim().toLowerCase());
  const duplicates=names.filter((n,i,a)=>a.indexOf(n)!==i);
  assert.deepEqual([...new Set(duplicates)],['azurite blue']);
  for(const g of gems){
    assert.equal(typeof g.name,'string');
    assert.ok(Number.isFinite(g.ri)&&g.ri>=1&&g.ri<=3, g.name+' has invalid RI');
    assert.ok(Number.isFinite(g.biref)&&g.biref>=0&&g.biref<=1,g.name+' has invalid birefringence');
    for(const k of ['fluor','color','system']) assert.equal(typeof g[k],'string',g.name+' missing '+k);
  }
});
