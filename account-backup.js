(function(){
'use strict';
const CFG=window.CD_ACCOUNT_BACKUP_CONFIG||{};
const el=id=>document.getElementById(id);
const FIELD_KEY='cd_field_records_v1', SAVED_KEY='cd_saved', PROMPT_KEY='cd_backup_prompt_dismissed_v1';
let client=null, currentUser=null, busy=false;
const setStatus=(message,isError=false)=>{const node=el('accountStatus');if(node){node.textContent=message;node.className=isError?'warn':'mini';}};
const configured=()=>Boolean(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase&&window.supabase.createClient);
function readLocal(){
 const parse=(key,fallback)=>{try{const raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw)}catch(_){return fallback}};
 return {schemaVersion:1,exportedAt:new Date().toISOString(),fieldRecords:parse(FIELD_KEY,[]),savedCollection:parse(SAVED_KEY,[])};
}
function render(){
 const state=el('accountState'), actions=el('accountActions'), email=el('accountEmail');
 if(state)state.textContent=currentUser?'Signed in as '+currentUser.email:'Not signed in';
 if(email&&currentUser)email.value=currentUser.email||'';
 if(actions)actions.hidden=!currentUser;
 const form=el('accountSignInForm');if(form)form.hidden=!configured()||!!currentUser;
 const configuredNotice=el('accountConfigNotice');if(configuredNotice)configuredNotice.hidden=configured();
 const prompt=el('accountPrompt');if(prompt)prompt.hidden=!configured()||localStorage.getItem(PROMPT_KEY)==='1';
}
async function init(){
 if(!configured()){setStatus('Cloud backup is not configured yet. Local records remain available; use Export JSON for a manual backup.');render();return;}
 try{
 client=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 const {data,error}=await client.auth.getSession();if(error)throw error;
 currentUser=data.session?.user||null;
 client.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;render();if(currentUser)setStatus('Signed in. Your local records are not uploaded until you choose Back up now.');});
 render();setStatus(currentUser?'Signed in. Your local records are not uploaded until you choose Back up now.':'Enter your email to receive a secure sign-in link.');
 }catch(e){setStatus('Could not initialize account service. Check configuration and connection.',true);}
}
async function signIn(event){event?.preventDefault();if(!client||busy)return;const email=(el('accountEmail')?.value||'').trim();if(!/^\S+@\S+\.\S+$/.test(email)){setStatus('Enter a valid email address.',true);return;}busy=true;setStatus('Sending secure sign-in link…');try{const redirectTo=location.href.split('#')[0];const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:redirectTo,shouldCreateUser:true}});if(error)throw error;setStatus('Check your email and open the sign-in link on this device.');}catch(e){setStatus('Could not send sign-in email. Check Supabase email settings and try again.',true);}finally{busy=false;}}
function validPayload(p){return p&&p.schemaVersion===1&&Array.isArray(p.fieldRecords)&&Array.isArray(p.savedCollection);}
async function backup(){if(!client||!currentUser||busy)return;busy=true;setStatus('Uploading an encrypted-in-transit backup…');try{
 const payload=readLocal();
 const {error}=await client.from('user_backups').upsert({user_id:currentUser.id,payload,updated_at:new Date().toISOString()},{onConflict:'user_id'});
 if(error)throw error;setStatus('Backup completed at '+new Date().toLocaleString()+'. Keep exporting a separate copy for important field records.');
 }catch(e){setStatus('Backup failed. Check connection, table setup, and account permissions; local records were not changed.',true);}finally{busy=false;}}
async function restore(){if(!client||!currentUser||busy)return;if(!confirm('Restore the most recent cloud backup? This replaces this device’s saved collection and field notebook. Export this device’s current records first if you need to keep them.'))return;busy=true;setStatus('Checking for a cloud backup…');try{
 const {data,error}=await client.from('user_backups').select('payload,updated_at').eq('user_id',currentUser.id).maybeSingle();if(error)throw error;if(!data){setStatus('No cloud backup found for this account.');return;}if(!validPayload(data.payload))throw new Error('Backup schema is not recognized.');
 localStorage.setItem(FIELD_KEY,JSON.stringify(data.payload.fieldRecords));localStorage.setItem(SAVED_KEY,JSON.stringify(data.payload.savedCollection));
 if(window.CDFieldNotebook?.render)window.CDFieldNotebook.render();if(typeof window.renderSaved==='function')window.renderSaved();if(typeof window.renderCollection==='function')window.renderCollection();
 setStatus('Backup restored from '+new Date(data.updated_at).toLocaleString()+'. Reload the app if saved results do not refresh.');
 }catch(e){setStatus('Restore failed. No local records were intentionally changed unless the restore completed; check setup and retry.',true);}finally{busy=false;}}
async function signOut(){if(!client||busy)return;const ok=confirm('Sign out of Crystal Dive Global on this device? Local records will remain here.');if(!ok)return;try{const {error}=await client.auth.signOut();if(error)throw error;currentUser=null;render();setStatus('Signed out. Local records remain on this device.');}catch(e){setStatus('Could not sign out. Please retry.',true);}}
function dismissPrompt(){try{localStorage.setItem(PROMPT_KEY,'1')}catch(_){}const p=el('accountPrompt');if(p)p.hidden=true;}
function exportLocal(){const blob=new Blob([JSON.stringify(readLocal(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='crystal-dive-global-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
window.CDAccountBackup={signIn,backup,restore,signOut,exportLocal,dismissPrompt,init};
document.addEventListener('DOMContentLoaded',init);
})();
