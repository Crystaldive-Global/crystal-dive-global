'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
test('global occurrence starter data is source-linked and covers multiple world regions',()=>{
  const sandbox={};sandbox.window=sandbox;sandbox.globalThis=sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root,'global-geology-data.js'),'utf8'),sandbox);
  const rows=sandbox.CD_GLOBAL_OCCURRENCES;
  assert.ok(Array.isArray(rows)&&rows.length>=15);
  const ids=rows.map(r=>r.id);
  assert.equal(new Set(ids).size,ids.length,'occurrence IDs must be unique');
  for(const r of rows){
    for(const key of ['id','commodity','country','region','locality','setting','status','sourceTitle','sourceUrl'])assert.ok(typeof r[key]==='string'&&r[key].trim(),r.id+' missing '+key);
    assert.match(r.sourceUrl,/^https:\/\//);
    assert.match(r.status,/Source-backed/);
  }
  const regions=new Set(rows.map(r=>r.region));
  for(const region of ['Africa','Asia','South America','North America','Oceania','Europe / Asia'])assert.ok(regions.has(region),'missing global region '+region);
});
test('offline field notebook and global occurrences are additive and keep existing app sections',()=>{
  const html=fs.readFileSync(path.join(root,'app-new.html'),'utf8');
  for(const id of ['sg','jewelry','identify','library','camera','collection','checklist','guide','about','field','occurrences'])assert.match(html,new RegExp('<section id="'+id+'"'));
  assert.match(html,/id="t-field"/);assert.match(html,/id="t-occurrences"/);
  assert.match(html,/global-geology-data\.js/);assert.match(html,/offline-field-tools\.js/);
  const tools=fs.readFileSync(path.join(root,'offline-field-tools.js'),'utf8');
  for(const field of ['fieldCountry','fieldLocality','fieldCoordinates','fieldLithology','fieldMinerals','fieldObservations','fieldNotes'])assert.ok(tools.includes(field)||html.includes('id="'+field+'"'),'missing field '+field);
  assert.match(tools,/localStorage/);assert.match(tools,/exportJSON/);assert.match(tools,/exportCSV/);
});
test('service worker precaches offline shell and avoids intercepting cross-origin requests',()=>{
  const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  for(const asset of ['app-new.html','scientific-core.js','global-geology-data.js','offline-field-tools.js'])assert.ok(sw.includes(asset));
  assert.match(sw,/url\.origin!==self\.location\.origin/);
  assert.match(sw,/caches\.match/);
});

test('new offline JavaScript assets parse without syntax errors',()=>{
  for(const file of ['global-geology-data.js','offline-field-tools.js','sw.js']){
    const source=fs.readFileSync(path.join(root,file),'utf8');
    assert.doesNotThrow(()=>new vm.Script(source,{filename:file}),file+' syntax');
  }
  const html=fs.readFileSync(path.join(root,'app-new.html'),'utf8');
  const scripts=[];
  let rest=html;
  while(rest.includes('<script')){
    rest=rest.slice(rest.indexOf('<script')+7);
    const openEnd=rest.indexOf('>');if(openEnd<0)break;
    const attrs=rest.slice(0,openEnd),close=rest.indexOf('</script>');if(close<0)break;
    const body=rest.slice(openEnd+1,close);if(!attrs.includes('src=')&&body.trim())scripts.push(body);
    rest=rest.slice(close+9);
  }
  assert.ok(scripts.length>0,'expected inline scripts');
  scripts.forEach((source,i)=>assert.doesNotThrow(()=>new vm.Script(source,{filename:'app-new-inline-'+i+'.js'})));
});

test('email backup is optional, explicit, and protected by per-user row-level security',()=>{
  const html=fs.readFileSync(path.join(root,'app-new.html'),'utf8');
  for(const token of ['id="t-account"','id="accountPrompt"','<section id="account">','accountSignInForm','Back up now','Restore cloud backup','Export local JSON backup','account-backup-config.js','account-backup.js'])assert.ok(html.includes(token),'missing account backup UI: '+token);
  assert.match(html,/optional email backup service/);
  const client=fs.readFileSync(path.join(root,'account-backup.js'),'utf8');
  for(const token of ['signInWithOtp','dismissPrompt','user_backups','cd_field_records_v1','cd_saved','signOut','exportLocal','Restore the most recent cloud backup'])assert.ok(client.includes(token),'missing account backup behavior '+token);
  assert.match(client,/confirm\('Restore the most recent cloud backup\?/);
  const sql=fs.readFileSync(path.join(root,'backend/supabase/user-backups.sql'),'utf8');
  assert.match(sql,/enable row level security/i);
  assert.match(sql,/auth\.uid\(\) = user_id/g);
  assert.match(sql,/references auth\.users\(id\) on delete cascade/i);
  const config=fs.readFileSync(path.join(root,'account-backup-config.js'),'utf8');
  assert.match(config,/supabaseUrl: ''/);
  assert.match(config,/supabaseAnonKey: ''/);
});
test('account backup JavaScript parses and is part of offline shell cache',()=>{
  for(const file of ['account-backup.js','account-backup-config.js'])assert.doesNotThrow(()=>new vm.Script(fs.readFileSync(path.join(root,file),'utf8'),{filename:file}));
  const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  assert.match(sw,/account-backup\.js/);assert.match(sw,/account-backup-config\.js/);
});

test('camera screen explains unpaid AI is paused and keeps free guided tools available',()=>{
  const html=fs.readFileSync(path.join(root,'app-new.html'),'utf8');
  const enhancements=fs.readFileSync(path.join(root,'crystal-dive-enhancements.js'),'utf8');
  assert.match(html,/id="cameraFile"/);
  assert.match(html,/id="cameraQuality"/);
  assert.match(html,/matchCameraCandidates\(\)/);
  assert.match(enhancements,/Cloud AI identification is temporarily unavailable/);
  assert.match(enhancements,/No payment or API key is needed for the free tools/);
  assert.match(enhancements,/function installVisionControls\(\)/);
  assert.doesNotMatch(enhancements,/id="cdVisionEndpoint"/);
  assert.doesNotMatch(enhancements,/id="cdVisionRun"/);
});
