/* Crystal Dive Global — offline professional workflow tools.
   These are field/documentation aids, not laboratory certification or a substitute for expert review. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,fb=[])=>{try{const x=JSON.parse(localStorage.getItem(k)||'null');return x==null?fb:x}catch(e){return fb}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){alert('Device storage is unavailable or full. Export your records and try again.');return false}};
const fieldKey='cd_field_records_v1', labKey='cd_lab_records_v1', qaKey='cd_validation_feedback_v1';
function field(id,label,type='text',placeholder='',opts=''){return '<label for="'+id+'">'+label+'</label>'+(type==='textarea'?'<textarea id="'+id+'" rows="3" placeholder="'+placeholder+'" style="width:100%;background:#0D1220;border:1px solid var(--line);color:var(--text);padding:12px;border-radius:12px;margin:6px 0">'+ '</textarea>':type==='select'?'<select id="'+id+'" style="width:100%">'+opts+'</select>':'<input id="'+id+'" type="'+type+'" placeholder="'+placeholder+'" style="width:100%;background:#0D1220;border:1px solid var(--line);color:var(--text);padding:12px;border-radius:12px;margin:6px 0">')}
function panel(title,html){return '<div class="card"><h3>'+title+'</h3>'+html+'</div>'}
function init(){
 const tabs=document.querySelector('.tabs'),wrap=document.querySelector('.wrap');
 if(!tabs||!wrap||$('t-professional'))return;
 const b=document.createElement('button');b.id='t-professional';b.textContent='🧭 Field & Lab Tools';b.onclick=()=>window.show('professional');tabs.appendChild(b);
 const section=document.createElement('section');section.id='professional';
 section.innerHTML=panel('🧭 Field Notebook & Sample Chain of Custody',
 '<p>Record field observations and maintain a traceable specimen/sample register. Location is optional; do not record sensitive site coordinates without permission.</p>'+
 field('fd-id','Sample / specimen ID','text','e.g. CDG-2026-001')+field('fd-date','Collection date','date')+field('fd-location','Locality / location description','text','Area, outcrop, permit reference (optional)')+
 field('fd-gps','Coordinates (optional)','text','Decimal degrees; include datum if known')+field('fd-rock','Host rock / geological setting','text','e.g. pegmatite, quartz vein, alluvium')+
 field('fd-assoc','Associated minerals / alteration','text','Observed associations')+field('fd-habit','Specimen description','textarea','Colour, habit, luster, texture, weathering, relationships')+
 field('fd-collector','Collector / observer','text','Name or initials')+field('fd-notes','Sampling, permissions and custody notes','textarea','Method, container, transfer history, land access/permit notes')+
 '<button class="btn" onclick="CDPro.saveField()">Save field record</button> <button class="btn ghost" onclick="CDPro.exportFields()">Export field CSV</button><div id="fd-list"></div>')+
 panel('🔬 Instrument / Laboratory Result Register',
 '<p>Transcribe measured values or laboratory results with method and instrument details. The app does not interpret imported spectra automatically.</p>'+
 field('lb-id','Linked sample ID','text','Must match a field record if applicable')+
 field('lb-method','Method','select','','<option>Specific gravity / hydrostatic</option><option>Refractive index</option><option>Microscopy / inclusions</option><option>Raman spectroscopy</option><option>X-ray diffraction (XRD)</option><option>FTIR</option><option>UV-Vis-NIR</option><option>XRF</option><option>Electron microprobe / EPMA</option><option>ICP-MS / LA-ICP-MS</option><option>Other / external lab report</option>')+
 field('lb-value','Measured result / diagnostic observation','textarea','Include units, peak positions, RI readings or observation')+
 field('lb-instrument','Instrument / lab / operator','text','Model, lab, analyst initials')+field('lb-cal','Calibration / QA / uncertainty','text','Calibration date, reference standard, uncertainty')+
 field('lb-source','Report reference / file name','text','Report number or local file name')+
 '<button class="btn" onclick="CDPro.saveLab()">Save lab result</button> <button class="btn ghost" onclick="CDPro.exportLab()">Export lab CSV</button><div id="lb-list"></div>')+
 panel('🧪 Evidence-Based Identification Worksheet',
 '<p>Enter what you actually observed or measured. Unknown values must remain unknown. This worksheet organizes evidence; it does not automatically certify identity.</p>'+
 field('ev-id','Sample ID','text','Link to your field record')+field('ev-candidate','Candidate mineral / gem material','text','One candidate per worksheet')+
 field('ev-photo','Visual observations','textarea','Image quality, colour, transparency, habit, cleavage, inclusions')+
 field('ev-sg','Measured SG','number','Measured value only')+field('ev-ri','Measured RI / range','text','Instrument readings; do not estimate')+
 field('ev-hard','Hardness test','select','','<option value="">Not tested</option><option>Not tested (recommended)</option><option>Approx. 1–2</option><option>Approx. 3–4</option><option>Approx. 5–6</option><option>Approx. 7–8</option><option>Approx. 9–10</option><option>Inconclusive / not appropriate</option>')+
 field('ev-opt','Optical / microscope observations','textarea','Birefringence, optic character, pleochroism, inclusions, spectra if available')+
 field('ev-conflict','Contradictory evidence / alternatives','textarea','What does not fit? Which look-alikes remain?')+
 field('ev-next','Recommended next test','select','','<option>Recheck image / lighting</option><option>Specific gravity</option><option>Refractive index</option><option>Polariscope / optic character</option><option>Microscopy</option><option>Hardness (only if safe and appropriate)</option><option>Raman / XRD laboratory analysis</option><option>FTIR / UV-Vis-NIR / chemistry</option><option>Qualified gemological laboratory</option>')+
 '<button class="btn" onclick="CDPro.buildEvidence()">Generate evidence summary</button><div id="ev-out"></div>')+
 panel('🛡️ Treatment, Imitation & Disclosure Checklist',
 '<p>Check only observations or findings you can support. “Not observed” does not mean “proven absent.”</p>'+
 ['Natural / laboratory-grown origin assessed','Imitation or assembled construction considered','Heating considered','Dyeing or impregnation considered','Irradiation considered','Fracture filling / oiling considered','Diffusion / coating considered','Microscopic examination performed','Advanced testing required or completed','Seller disclosure / provenance documented'].map((x,i)=>'<label style="display:flex;gap:10px;align-items:center;text-transform:none;letter-spacing:0;color:var(--text);margin:10px 0"><input type="checkbox" id="tr-'+i+'" style="width:auto;margin:0"> '+x+'</label>').join('')+
 field('tr-notes','Findings / limitations','textarea','State what was tested, not tested, suspected or undetermined')+
 '<button class="btn" onclick="CDPro.saveChecklist()">Save checklist to report</button><div id="tr-out"></div>')+
 panel('⛏️ Safety, Responsible Sourcing & Field Risk',
 '<p>General screening checklist. Follow site rules, local law and qualified safety guidance. Never taste minerals, create dust, or use acids / destructive tests casually.</p>'+
 ['Confirm land access, permits and local requirements','Wear appropriate eye protection and gloves for the task','Avoid inhaling dust; use suitable controls and respiratory protection where required','Do not disturb suspected asbestos or unknown fibrous minerals','Assess lead-, arsenic-, mercury-, uranium- or other hazardous material risks before handling','Label, contain and transport samples safely','Record source, custody and supplier disclosures','Plan waste handling, water protection and site rehabilitation'].map((x,i)=>'<label style="display:flex;gap:10px;align-items:center;text-transform:none;letter-spacing:0;color:var(--text);margin:10px 0"><input type="checkbox" id="sf-'+i+'" style="width:auto;margin:0"> '+x+'</label>').join('')+
 field('sf-risk','Site-specific hazards / controls','textarea','Stop work and seek a competent safety professional if hazards are uncertain')+
 '<button class="btn" onclick="CDPro.saveSafety()">Save safety checklist</button><div id="sf-out"></div>')+
 panel('🎓 Learning Mode — Diagnostic Reasoning',
 '<p>Use these short cases to practice choosing discriminating tests. Answers teach the reasoning, not an identification shortcut.</p>'+
 '<div id="quiz-question" class="result"></div><div id="quiz-options"></div><div id="quiz-feedback" aria-live="polite"></div><button class="btn ghost" onclick="CDPro.nextQuiz()">Next case</button>')+
 panel('📋 Validation & Error Reporting',
 '<p>Help improve the reference data. Do not submit private information. Reports are stored on this device until exported; no server upload occurs.</p>'+
 field('qa-item','Mineral / feature','text','Name or app feature')+field('qa-issue','Issue type','select','','<option>Possible incorrect property</option><option>Missing reference / citation</option><option>Incorrect identification suggestion</option><option>Usability / accessibility issue</option><option>Bug / crash</option><option>Other</option>')+
 field('qa-detail','Details and evidence','textarea','Observed issue, source or test conditions')+
 '<button class="btn" onclick="CDPro.saveQA()">Save validation report</button> <button class="btn ghost" onclick="CDPro.exportQA()">Export reports CSV</button><div id="qa-list"></div>')+
 panel('📄 Specimen Report Builder',
 '<p>Generate a portable JSON report of the selected specimen record and your locally stored supporting data. It is an app report, not a laboratory certificate.</p>'+
 field('rp-id','Sample / specimen ID','text','Enter the ID to include related records')+
 '<button class="btn" onclick="CDPro.exportReport()">Export specimen JSON</button> <button class="btn ghost" onclick="CDPro.exportAll()">Export all professional records (JSON)</button><div id="rp-out"></div>');
 wrap.appendChild(section);
 renderField();renderLab();renderQA();quiz(0);
}
function download(name,content,type='text/plain'){const blob=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function csv(rows){if(!rows.length)return '';const keys=[...new Set(rows.flatMap(x=>Object.keys(x)))];const cell=v=>'"'+String(v==null?'':typeof v==='object'?JSON.stringify(v):v).replace(/"/g,'""')+'"';return [keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')}
function record(base){return {...base,id:base.id||('CDG-'+Date.now().toString(36).toUpperCase()),createdAt:new Date().toISOString(),app:'Crystal Dive Global',recordStatus:'User-entered; not independently verified'}}
function renderField(){const a=read(fieldKey);if($('fd-list'))$('fd-list').innerHTML=a.length?'<h4>Saved field records ('+a.length+')</h4>'+a.slice(0,30).map(x=>'<p class="mini"><b>'+esc(x.sampleId||x.id)+'</b> — '+esc(x.locality||'No locality')+' • '+esc(x.createdAt)+'</p>').join(''):'<p class="mini">No field records saved yet.</p>'}
function renderLab(){const a=read(labKey);if($('lb-list'))$('lb-list').innerHTML=a.length?'<h4>Saved test results ('+a.length+')</h4>'+a.slice(0,30).map(x=>'<p class="mini"><b>'+esc(x.sampleId||'Unlinked sample')+'</b> — '+esc(x.method)+' — '+esc(x.value||'No result')+'</p>').join(''):'<p class="mini">No laboratory results saved yet.</p>'}
function renderQA(){const a=read(qaKey);if($('qa-list'))$('qa-list').innerHTML=a.length?'<h4>Saved validation reports ('+a.length+')</h4>'+a.slice(0,20).map(x=>'<p class="mini"><b>'+esc(x.item)+'</b> — '+esc(x.issue)+' — '+esc(x.createdAt)+'</p>').join(''):'<p class="mini">No validation reports saved yet.</p>'}
const get=id=>$(id)?$(''+id).value.trim():'';
window.CDPro={
saveField(){const x=record({sampleId:get('fd-id'),collectionDate:get('fd-date'),locality:get('fd-location'),coordinates:get('fd-gps'),hostRock:get('fd-rock'),associations:get('fd-assoc'),description:get('fd-habit'),observer:get('fd-collector'),custodyNotes:get('fd-notes')});if(!x.sampleId){alert('Enter a sample / specimen ID first.');return}const a=read(fieldKey);a.unshift(x);if(write(fieldKey,a.slice(0,1000))){renderField();alert('Field record saved on this device.')} },
exportFields(){download('crystal-dive-field-records.csv',csv(read(fieldKey)),'text/csv')},
saveLab(){const x=record({sampleId:get('lb-id'),method:get('lb-method'),value:get('lb-value'),instrument:get('lb-instrument'),calibration:get('lb-cal'),reportReference:get('lb-source')});if(!x.value){alert('Enter an observed result or lab finding.');return}const a=read(labKey);a.unshift(x);if(write(labKey,a.slice(0,2000))){renderLab();alert('Test result saved on this device.')} },
exportLab(){download('crystal-dive-lab-results.csv',csv(read(labKey)),'text/csv')},
buildEvidence(){const x={sampleId:get('ev-id'),candidate:get('ev-candidate'),visualObservations:get('ev-photo'),measuredSG:get('ev-sg'),measuredRI:get('ev-ri'),hardnessTest:get('ev-hard'),opticalObservations:get('ev-opt'),contradictions:get('ev-conflict'),nextTest:get('ev-next'),createdAt:new Date().toISOString(),status:'Preliminary evidence worksheet — not a confirmed identification'};if(!x.candidate&&!x.sampleId){alert('Enter a sample ID or candidate.');return}if($('ev-out'))$('ev-out').innerHTML='<div class="result"><b>Evidence summary</b><p>'+esc(x.status)+'</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(JSON.stringify(x,null,2))+'</pre><button class="btn" onclick="CDPro.saveEvidence()">Save evidence worksheet</button></div>';window._cdEvidenceDraft=x},
saveEvidence(){if(!window._cdEvidenceDraft)return;const a=read('cd_evidence_records_v1');a.unshift(window._cdEvidenceDraft);if(write('cd_evidence_records_v1',a)){alert('Evidence worksheet saved locally.')} },
saveChecklist(){const x=record({type:'Treatment / disclosure checklist',checks:Array.from({length:10},(_,i)=>({item:$('tr-'+i).parentElement.textContent.trim(),checked:$('tr-'+i).checked})),notes:get('tr-notes'),caution:'Unchecked items are not evidence of absence.'});const a=read('cd_professional_checklists_v1');a.unshift(x);if(write('cd_professional_checklists_v1',a)){ $('tr-out').innerHTML='<p class="mini">Saved. Checklist records what you reviewed; it does not establish natural origin or treatment status.</p>';}},
saveSafety(){const x=record({type:'Field safety / responsible sourcing',checks:Array.from({length:8},(_,i)=>({item:$('sf-'+i).parentElement.textContent.trim(),checked:$('sf-'+i).checked})),siteRisk:get('sf-risk')});const a=read('cd_professional_checklists_v1');a.unshift(x);if(write('cd_professional_checklists_v1',a))$('sf-out').innerHTML='<p class="mini">Safety record saved locally. This is a reminder checklist, not a site risk assessment or legal clearance.</p>';},
saveQA(){const x=record({item:get('qa-item'),issue:get('qa-issue'),details:get('qa-detail')});if(!x.item||!x.details){alert('Enter the feature and describe the issue.');return}const a=read(qaKey);a.unshift(x);if(write(qaKey,a.slice(0,500))){renderQA();alert('Saved locally. Export it if you want to send it to the development team.')} },
exportQA(){download('crystal-dive-validation-feedback.csv',csv(read(qaKey)),'text/csv')},
exportReport(){const id=get('rp-id');if(!id){alert('Enter a sample ID.');return}const all={generatedAt:new Date().toISOString(),reportType:'Crystal Dive Global specimen summary; not a laboratory certificate',sampleId:id,fieldRecords:read(fieldKey).filter(x=>x.sampleId===id),labResults:read(labKey).filter(x=>x.sampleId===id),evidenceWorksheets:read('cd_evidence_records_v1').filter(x=>x.sampleId===id),relatedChecklists:read('cd_professional_checklists_v1').filter(x=>x.sampleId===id)};download('crystal-dive-specimen-'+id.replace(/[^a-z0-9_-]/gi,'_')+'.json',JSON.stringify(all,null,2),'application/json');if($('rp-out'))$('rp-out').textContent='Report generated for '+id+'. Check your device Downloads.'},
exportAll(){const all={generatedAt:new Date().toISOString(),notice:'User-entered records; not independently verified and not a lab certificate.',fieldRecords:read(fieldKey),labResults:read(labKey),evidenceWorksheets:read('cd_evidence_records_v1'),checklists:read('cd_professional_checklists_v1'),validationFeedback:read(qaKey),savedSGResults:read('cd_saved')};download('crystal-dive-professional-records.json',JSON.stringify(all,null,2),'application/json')},
nextQuiz(){quiz((window._cdQuizIndex||0)+1)}
};
const quizzes=[
{q:'A blue transparent stone has an image-only match to sapphire. What is the best next step?',opts:['Declare sapphire confirmed','Measure relevant properties such as RI and SG, then compare evidence','Estimate hardness by scratching the stone immediately'],a:1,why:'Colour and photographs are not diagnostic. Use appropriate, non-destructive tests first; avoid damaging valuable or unknown specimens.'},
{q:'Two SG measurements differ by 0.09. What should the app recommend?',opts:['Average them and certify the stone','Ignore the lower reading','Check bubbles, thread correction, calibration and repeatability; re-test'],a:2,why:'A large discrepancy can reflect measurement error. Investigate the method before interpreting the value.'},
{q:'A mineral database entry lacks a verified RI value. What should the app display?',opts:['A plausible value generated by AI','Not recorded / unknown','Copy the value from a visually similar mineral'],a:1,why:'Missing data should remain explicitly unknown rather than be fabricated or silently borrowed.'},
{q:'Can a photo determine whether a gemstone has been heated?',opts:['Yes, if the image is high resolution','No; treatment assessment may require microscopy and advanced testing','Yes, by colour alone'],a:1,why:'Many treatments cannot be confirmed or excluded from a photograph. A qualified gemological laboratory may be needed.'},
{q:'Which statement is appropriate for a visual model score of 90%?',opts:['There is a 90% probability the stone is that mineral','The model returned a 90% score; it is not a calibrated probability unless validated','The result is equivalent to a lab certificate'],a:1,why:'Raw model scores should not be presented as calibrated confidence without independent validation.'}
];
function quiz(n){window._cdQuizIndex=n%quizzes.length;const q=quizzes[window._cdQuizIndex];if(!$('quiz-question'))return;$('quiz-question').innerHTML='<b>Case '+(window._cdQuizIndex+1)+' of '+quizzes.length+'</b><p>'+esc(q.q)+'</p>';$('quiz-options').innerHTML=q.opts.map((o,i)=>'<button class="btn ghost" style="display:block;width:100%;text-align:left" onclick="CDPro.answerQuiz('+i+')">'+esc(o)+'</button>').join('');$('quiz-feedback').innerHTML=''}
window.CDPro.answerQuiz=function(i){const q=quizzes[window._cdQuizIndex];$('quiz-feedback').innerHTML='<div class="result"><b>'+(i===q.a?'Correct reasoning':'Review the evidence')+'</b><p>'+esc(q.why)+'</p></div>'};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();