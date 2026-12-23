(()=>{
const el=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild},app=$('app'),sb=window.sb,bar=$('tabs');
const card=$('auth')?.firstElementChild;
if(card&&!card.classList.contains('cg-shell')){const box=el('<div></div>');box.append(...card.childNodes);box.querySelector('h1').remove();
 card.append(el('<div class="show"><img src="arise-logo.png" alt="Arise System"><h2>Study. Earn XP. Climb the ranks.</h2><p>Focus timer, daily quests and a weekly leaderboard.</p></div>'),box);
 $('pw').after(el('<input id="uname" placeholder="Username (new accounts, shown on leaderboard)" pattern="[a-zA-Z0-9_]{3,24}" minlength="3" maxlength="24" autocomplete="username">'))}
bar.prepend(el('<div id="brand"><img src="arise-logo.png" alt="Arise System"></div>'));
const me=el('<div id="me"></div>');bar.append(me);
$('custom').before(el('<button type="button" data-len="90">90m</button>'));
const fs=$('fs').onsubmit;$('fs').onsubmit=e=>{const raw=+$('min').value;const unit=document.getElementById('min-unit')?.value||'min';const m=unit==='hr'?Math.round(raw*60):Math.round(raw);if(!(m>0)){e.preventDefault();window.ARISE_TOAST?.('Enter a valid positive study duration.',true);return}const editingOld=window.ARISE_EDITING_ID?Number(day(date).s.find(x=>x.id==window.ARISE_EDITING_ID)?.min||0):0;if(m>240||(mins(date)-editingOld+m)>960){e.preventDefault();window.ARISE_TOAST?.('Manual entries: up to 4h each and 16h per day.',true);return}fs(e)};
const br=render;render=function(){br();const s=day(date).s;$('sessions').querySelectorAll('[data-del="s"]').forEach(b=>{if(s.find(x=>x.id==b.dataset.id)?.t)b.parentNode.querySelector('span').append(' ✓ verified')})};
const lb=el('<section id="lb" data-page="Leaderboard" style="display:none"><h2>Leaderboard</h2><div class="row" id="lbf"></div><div id="podium" class="podium"></div><div id="standing"></div><div class="tbl"><table><thead><tr><th>Rank</th><th>Hunter</th><th>Tier</th><th>Study</th><th>Streak</th><th>XP</th></tr></thead><tbody id="rows"></tbody></table></div><small>Weeks reset Monday. Top 5 are in the promotion zone. Board XP leaves out the +50 all-clear bonus.</small></section>');
const live=el('<section data-page="Dashboard"><h2>Live rank this week</h2><div id="live">Set your username in Settings to join.</div></section>');
const prof=el('<section data-page="Settings" style="display:none"><h2>Profile and privacy</h2><form id="pf" style="flex-direction:column"><input id="dn" placeholder="Display name" maxlength="40" required><input id="un" placeholder="username (a-z, 0-9, _)" pattern="[a-zA-Z0-9_]{3,24}" minlength="3" maxlength="24" required><select id="tr"><option>HSC</option><option>University</option><option>Coding</option><option>Exam Prep</option></select><label><input type="checkbox" id="pub" checked> Appear on public leaderboard</label><button class="go">Save profile</button></form><small id="pm"></small></section>');
app.append(lb,prof);app.querySelector('.bento').before(live);
const tab=el('<button type="button">Leaderboard</button>');tab.onclick=()=>{app.querySelectorAll('[data-page]').forEach(e=>e.style.display=e.dataset.page=='Leaderboard'?'':'none');bar.querySelectorAll('button').forEach(b=>b.classList.toggle('go',b==tab));load()};
bar.querySelectorAll('button')[1].after(tab);
bar.addEventListener('click',e=>{if(e.target!=tab)tab.classList.remove('go')});
const lv=x=>{let L=1,n=100;while(x>=n){x-=n;L++;n+=50}return L};
let mode='Week';
const since=m=>{const d=new Date();if(m=='All time')return '2000-01-01';if(m!='Today')d.setDate(d.getDate()-(d.getDay()+6)%7);return iso(d)};
const tfOf=m=>m=='Today'?'today':m=='All time'?'all_time':'week';
const get=async m=>{let{data,error}=await sb.rpc('get_leaderboard',{timeframe:tfOf(m),track_filter:'all'});if(error)throw error;return(data||[]).map(r=>({...r,me:!!(r.is_current_user??r.me)}))};
const who=r=>`${esc(r.display_name)}<br><small>@${esc(r.username)}</small>`;
const behind=(rows,i)=>i>0?`${rows[i-1].xp-rows[i].xp+1} XP to pass #${i} @${esc(rows[i-1].username)}`:'You are in the lead';
async function load(){if(window.ARISE_LB_ACTIVE)return window.ARISE_LB_REFRESH?.();try{
 const week=await get('Week'),w=week.findIndex(r=>r.me);
 if(w>=0){$('live').innerHTML=`<div class="big">#${w+1}</div>${behind(week,w)}`;me.innerHTML=`<b>@${esc(week[w].username)}</b><br><small>${rank(lv(+week[w].total_xp))}, level ${lv(+week[w].total_xp)}</small>`}
 let rows=mode=='Week'||mode=='My league'?week:await get(mode);
 if(mode=='My league'){const m=rows.find(r=>r.me);rows=m?rows.filter(r=>rank(lv(+r.total_xp))==rank(lv(+m.total_xp))):[]}
 $('podium').innerHTML=rows.slice(0,3).map((r,i)=>`<div style="border-top-color:${['#D4AF37','#A8B0BC','#B87333'][i]}"><b class="num">#${i+1}</b><br>${who(r)}<div class="num">${r.xp} XP, ${fmt(+r.minutes)}</div><small>${rank(lv(+r.total_xp))}, ${r.streak} day streak</small></div>`).join('');
 $('rows').innerHTML=rows.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}${mode=='Week'&&i<5?' ↑':''}</td><td>${who(r)}</td><td>${rank(lv(+r.total_xp))}</td><td>${fmt(+r.minutes)}</td><td>${r.streak}</td><td>${r.xp}</td></tr>`).join('')||'<tr><td colspan="6">Nobody here yet.</td></tr>';
 const i=rows.findIndex(r=>r.me);$('standing').innerHTML=i<0?'Save a profile in Settings to see your standing.':`Your standing: <b class="num">#${i+1}</b>. ${behind(rows,i)}.`;
}catch(e){$('standing').textContent='Could not load the leaderboard.'}}
['Today','Week','All time','My league'].forEach(m=>{const b=el(`<button type="button">${m}</button>`);if(m==mode)b.className='go';b.onclick=()=>{mode=m;[...$('lbf').children].forEach(c=>c.classList.toggle('go',c==b));load()};$('lbf').append(b)});
let putBusy=false;
const put=async p=>{if(putBusy)return;putBusy=true;try{const{error}=await sb.from('profiles').upsert({...p,username:String(p.username||'').trim().toLowerCase()});$('pm').textContent=error?(error.code=='23505'?'That username was just taken. Please pick another one.':/reserved/i.test(error.message||'')?'That username is reserved. Please choose another one.':'Could not save profile.'):'Profile saved.';if(!error)load()}finally{putBusy=false}};
if(sb){let id;
 $('pf').onsubmit=e=>{e.preventDefault();put({user_id:window.ARISE_STORAGE?.uid?.()||id,username:$('un').value,display_name:$('dn').value.trim(),track:$('tr').value,public:$('pub').checked})};
 if(!window.ARISE_SESSION){window.claude.use('user').then(async u=>{id=await u.id();const{data}=await sb.from('profiles').select('user_id,username,display_name,track,public').eq('user_id',id).maybeSingle();
  if(data){$('dn').value=data.display_name;$('un').value=data.username;$('tr').value=data.track;$('pub').checked=data.public}
  else{const{data:a}=await sb.auth.getUser(),n=String(a?.user?.user_metadata?.username||'').toLowerCase();if(/^[a-z0-9_]{3,24}$/.test(n))await put({user_id:id,username:n,display_name:n})}
  load()})}
 setInterval(()=>{const curUid=window.ARISE_STORAGE?.uid?.();if(!document.hidden&&curUid)load()},60000)}
render();
})();
