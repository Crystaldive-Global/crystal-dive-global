(function(){
'use strict';
const STORAGE_KEY='cd_field_records_v1';
const el=id=>document.getElementById(id);
const safe=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function records(){try{const x=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(x)?x.filter(r=>r&&typeof r==='object'):[]}catch(e){return []}}
function put(list){localStorage.setItem(STORAGE_KEY,JSON.stringify(list));}
function readForm(){return {
 id:(el('fieldId').value.trim()||('CDG-'+new Date().toISOString().replace(/[-:.TZ]/g,'').slice(0,14)+'-'+Math.random().toString(36).slice(2,6).toUpperCase())),
 date:el('fieldDate').value||new Date().toISOString().slice(0,10),
 country:el('fieldCountry').value.trim(), locality:el('fieldLocality').value.trim(),
 coordinates:el('fieldCoordinates').value.trim(), lithology:el('fieldLithology').value.trim(),
 minerals:el('fieldMinerals').value.trim(), observations:el('fieldObservations').value.trim(),
 notes:el('fieldNotes').value.trim(), updatedAt:new Date().toISOString()
}}
function resetForm(){el('fieldRecordForm').reset();el('fieldId').value='';el('fieldDate').value=new Date().toISOString().slice(0,10);el('fieldSaveBtn').textContent='Save field record';}
function render(){
 const list=records(),out=el('fieldRecordsList');
 if(!out)return;
 out.innerHTML=list.length?list.slice().sort((a,b)=>String(b.updatedAt||b.date).localeCompare(String(a.updatedAt||a.date))).map(r=>'<article class="result"><b>'+safe(r.id)+'</b><p class="mini">'+safe(r.date)+' • '+safe([r.locality,r.country].filter(Boolean).join(', '))+'</p><p><b>Lithology:</b> '+safe(r.lithology||'Not recorded')+'</p><p><b>Minerals / associations:</b> '+safe(r.minerals||'Not recorded')+'</p><p>'+safe(r.observations||'')+'</p><p class="mini">'+safe(r.notes||'')+'</p><button class="btn ghost" type="button" onclick="CDFieldNotebook.edit('+JSON.stringify(r.id).replace(/"/g,'&quot;')+')">Edit</button> <button class="btn ghost" type="button" onclick="CDFieldNotebook.remove('+JSON.stringify(r.id).replace(/"/g,'&quot;')+')">Delete</button></article>').join(''):'<p class="mini">No field records saved on this device yet. Records stay local unless you export them.</p>';
 const count=el('fieldRecordCount');if(count)count.textContent=list.length+' saved record'+(list.length===1?'':'s')+' on this device.';
}
function save(e){if(e)e.preventDefault();const r=readForm();if(!r.locality&&!r.country&&!r.lithology&&!r.minerals&&!r.observations&&!r.notes){alert('Enter at least one field observation, locality, lithology, mineral, or note.');return false;}
 try{const list=records(),existing=list.findIndex(x=>x.id===r.id);if(existing>=0)list[existing]=r;else list.unshift(r);put(list);resetForm();render();return false;}catch(err){alert('Could not save. Browser storage may be unavailable or full; export existing records and try again.');return false}}
function edit(id){const r=records().find(x=>x.id===id);if(!r)return;for(const k of ['id','date','country','locality','coordinates','lithology','minerals','observations','notes'])if(el('field'+k[0].toUpperCase()+k.slice(1)))el('field'+k[0].toUpperCase()+k.slice(1)).value=r[k]||'';el('fieldSaveBtn').textContent='Update field record';el('fieldRecordForm').scrollIntoView({behavior:'smooth',block:'start'});}
function remove(id){if(!confirm('Delete this field record from this device?'))return;try{put(records().filter(r=>r.id!==id));render()}catch(e){alert('Could not delete record.');}}
function exportJSON(){const list=records();if(!list.length){alert('No field records to export.');return}download(JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),records:list},null,2),'crystal-dive-field-records.json','application/json');}
function exportCSV(){const list=records();if(!list.length){alert('No field records to export.');return}const cols=['id','date','country','locality','coordinates','lithology','minerals','observations','notes','updatedAt'];const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';download([cols.map(q).join(','),...list.map(r=>cols.map(k=>q(r[k])).join(','))].join('\r\n'),'crystal-dive-field-records.csv','text/csv;charset=utf-8');}
function download(content,name,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function renderOccurrences(){const data=window.CD_GLOBAL_OCCURRENCES||[],out=el('globalOccurrenceList');if(!out)return;const q=(el('occSearch')?.value||'').trim().toLowerCase(),region=el('occRegion')?.value||'';
 const list=data.filter(r=>(!q||[r.commodity,r.country,r.region,r.locality,r.setting].join(' ').toLowerCase().includes(q))&&(!region||r.region===region));
 out.innerHTML=list.length?list.map(r=>'<article class="result"><h3>'+safe(r.commodity)+'</h3><p><b>'+safe(r.locality)+'</b> • '+safe(r.region)+'</p><p>'+safe(r.setting)+'</p><p class="mini">Record status: '+safe(r.status)+'</p><p class="mini">Reference: <a style="color:var(--gold2)" href="'+safe(r.sourceUrl)+'" target="_blank" rel="noopener noreferrer">'+safe(r.sourceTitle)+'</a></p></article>').join(''):'<p class="mini">No matching records in this offline starter set. Clear filters or consult the linked global source collections.';
 const status=el('occurrenceCount');if(status)status.textContent=list.length+' of '+data.length+' curated regional reference records. This is a starter index, not an exhaustive global inventory.';
}
window.CDFieldNotebook={save,edit,remove,exportJSON,exportCSV,render,renderOccurrences};
document.addEventListener('DOMContentLoaded',function(){
 const form=el('fieldRecordForm');if(form)form.addEventListener('submit',save);
 const date=el('fieldDate');if(date&&!date.value)date.value=new Date().toISOString().slice(0,10);
 render();renderOccurrences();
 if('serviceWorker'in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{const s=el('offlineStatus');if(s)s.textContent='Offline caching is unavailable in this browser/session; saved records may still work locally.'});
});
})();
