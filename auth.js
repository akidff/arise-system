(()=>{
const cfg=window.ARISE_CONFIG||{},ok=cfg.url&&!cfg.url.startsWith('YOUR')&&window.supabase;
const sb=ok?window.supabase.createClient(cfg.url,cfg.key):null;
window.sb=sb;let ready;const signedIn=new Promise(r=>ready=r);
window.claude={use:async name=>{
 if(name=='downloads')return{save:async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;a.click()}};
 const me=await signedIn;
 if(name=='user')return{id:async()=>me.id};
 return{collection:()=>({
  doc:id=>({set:async data=>{const{error}=await sb.from('docs').upsert({user_id:me.id,id,data});if(error)throw error}}),
  onSnapshot:(next,fail)=>{const load=async()=>{const{data,error}=await sb.from('docs').select('id,data').limit(1000);if(error)return fail(error);next({docs:data.map(r=>({id:r.id,data:()=>r.data})),metadata:{fromCache:false}})};load();document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})}
 })};
}};
document.body.insertAdjacentHTML('beforeend',`<style>#auth{position:fixed;inset:0;z-index:40;background:#040a17;display:grid;place-items:center;padding:16px;overflow:auto;text-align:center}#auth[hidden]{display:none}#auth form{display:grid;gap:10px;width:min(340px,88vw)}#auth a{color:#6fd6ff}</style>
<div id="auth"><div><h1>Arise System</h1><p>Turn study time into XP, ranks and daily quests.</p><form id="af"><input id="email" type="email" placeholder="Email" autocomplete="email" required><input id="pw" type="password" placeholder="Password (8+ characters)" autocomplete="current-password" minlength="8" required><button class="go">Sign in</button><button type="button" id="aup">Create account</button><button type="button" id="areset">Forgot password?</button></form><p id="amsg" role="alert"></p><a href="privacy.html">Privacy</a></div></div>`);
const g=id=>document.getElementById(id),msg=t=>g('amsg').textContent=t;
if(!sb){msg('Setup needed: add your Supabase URL and key to config.js.');return}
const creds=()=>({email:g('email').value.trim(),password:g('pw').value});
g('af').onsubmit=async e=>{e.preventDefault();msg('Signing in…');const{error}=await sb.auth.signInWithPassword(creds());if(error)msg(error.message)};
g('aup').onclick=async()=>{if(!g('af').reportValidity())return;msg('Creating your account…');const{data,error}=await sb.auth.signUp({...creds(),options:{emailRedirectTo:location.origin,data:{username:g('uname')?.value.trim().toLowerCase()}}});msg(error?error.message:data.session?'':'Check your email to confirm your account.')};
g('areset').onclick=async()=>{if(!g('email').reportValidity())return;const{error}=await sb.auth.resetPasswordForEmail(creds().email,{redirectTo:location.origin});msg(error?error.message:'Check your email for the reset link.')};
let current;
sb.auth.onAuthStateChange((event,session)=>setTimeout(async()=>{
 if(event=='SIGNED_OUT'){if(current)location.reload();return}
 if(event=='PASSWORD_RECOVERY'){const p=prompt('New password (8+ characters)');if(p){const{error}=await sb.auth.updateUser({password:p});alert(error?error.message:'Password updated.')}}
 if(!session)return;
 if(current&&current!=session.user.id)return location.reload();
 current=session.user.id;g('auth').hidden=true;ready(session.user);
},0));
const leave=async()=>{try{localStorage.removeItem('arise-timer')}catch(e){}await sb.auth.signOut({scope:'local'})};
document.addEventListener('DOMContentLoaded',()=>{
 const box=g('themes').closest('section');
 box.insertAdjacentHTML('beforeend','<p><b>Account</b></p><div class="row"><button type="button" id="out">Sign out</button><button type="button" id="del">Delete account</button></div>');
 g('out').onclick=leave;
 g('del').onclick=async()=>{if(!confirm('Permanently delete your account and all data?'))return;const{error}=await sb.rpc('delete_me');if(error)return alert(error.message);await leave()};
});
})();
