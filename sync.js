/* PROGO accounts: one username + PIN keeps progress for every subject, saved online automatically.
   Anyone can start answering straight away. After 10 answers, the first time a question comes back for review, a free account is needed; the answers so far are kept in it. */
(function(){
var URL='https://xfiqxgmlespbsjtixlwp.supabase.co',KEY='sb_publishable_UF8zB136KK_fF0F66xqjWQ_dKUuGtof';
var SKIP=/:(firstopen_sent|reported|progo_tab|sync_user)$/;
var K={acct:'progo_acct',user:'progo_sync_user',pin:'progo_sync_pin',meta:'progo_sync_meta',opens:'progo_guest_opens',count:'progo_guest_count',rev:'progo_guest_review',wall:'progo_guest_wall'};
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function rm(k){try{localStorage.removeItem(k)}catch(e){}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* ---------- progress data ---------- */
function mine(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),m=/^([a-z0-9]+):/.exec(k||'');if(!m||SKIP.test(k))continue;(o[m[1]]=o[m[1]]||{})[k]=localStorage.getItem(k)}return o}
function ser(o){var r={};Object.keys(o||{}).sort().forEach(function(k){r[k]=o[k]});return JSON.stringify(r)}
function hash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+'.'+t.length}
function apply(o){for(var k in o){if(/^[a-z0-9]+:/.test(k)&&!SKIP.test(k)&&typeof o[k]==='string')s(k,o[k])}}
/* What a page writes just by being opened is not progress. core() leaves it out, so opening a test on one device never beats newer progress from another. */
function core(o){var r={};Object.keys(o||{}).forEach(function(k){var v=o[k];if(/:(progo_layout|v|au_r|au_g)$/.test(k)||v===''||v==='{}'||v==='[]'||v==='null'||v==='""')return;
 if(/:study$/.test(k)&&/"a":\{\}/.test(v)&&!/"m":[^n]/.test(v))return;r[k]=v});return r}
function sig(o){return hash(ser(core(o)))}
function getMeta(){try{return JSON.parse(g(K.meta)||'{}')||{}}catch(e){return{}}}
function setMeta(m){s(K.meta,JSON.stringify(m))}
function b64(u){var t='';for(var i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(t)}
async function zip(t){var st=new Blob([new TextEncoder().encode(t)]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'Z:'+b64(new Uint8Array(await new Response(st).arrayBuffer()))}
async function unzip(c){if(c.indexOf('Z:')!==0)return c;var t=atob(c.slice(2)),u=Uint8Array.from(t,function(ch){return ch.charCodeAt(0)});return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
async function rpc(fn,o,keep){
 if(navigator.onLine===false)return{ok:false,net:1,msg:'You are offline. Try again when you have a connection.'};
 try{var body=JSON.stringify(o);var r=await fetch(URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:body,keepalive:!!keep&&body.length<60000});
  if(!r.ok)return{ok:false,net:1,msg:'Could not reach the server. Try again later.'};return await r.json()}
 catch(e){return{ok:false,net:1,msg:'Could not reach the server. Try again later.'}}}
async function itemsFor(loc,apps){var it=[];for(var i=0;i<apps.length;i++)it.push({app:apps[i],data:await zip(JSON.stringify(loc[apps[i]]))});return it}
function signedIn(){return g(K.acct)==='user'&&g(K.user)&&g(K.pin)}
function wrongPin(m){return /wrong/i.test(m||'')}

/* Take what is online for this account and combine it with what is on this device.
   For a subject that exists in both places, the copy with more saved progress wins. */
async function merge(u,p,items){
 var loc=mine(),meta={},changed=false,up=[];
 for(var i=0;i<items.length;i++){var it=items[i],data;try{data=JSON.parse(await unzip(it.data))}catch(e){continue}
  var sv=ser(data),lv=loc[it.app]?ser(loc[it.app]):'';
  if(lv.length>sv.length){up.push(it.app);meta[it.app]={at:it.at}}
  else if(lv!==sv){apply(data);changed=true;meta[it.app]={at:it.at}}
  else meta[it.app]={at:it.at};
  delete loc[it.app]}
 Object.keys(loc).forEach(function(a){up.push(a)});
 var now=mine();
 var upOk=true;
 if(up.length){var r=await rpc('progo_sync_save_many',{u:u,p:p,items:await itemsFor(now,up)});if(!r.ok&&!r.net)return r;upOk=!!r.ok}
 Object.keys(now).forEach(function(a){meta[a]=meta[a]||{};if(upOk||up.indexOf(a)<0){meta[a].h=hash(ser(now[a]));meta[a].s=sig(now[a])}});
 setMeta(meta);return{ok:true,changed:changed}}

function remember(u,p){pulled=true;s(K.user,u);s(K.pin,p);s(K.acct,'user')}

async function doSignIn(u,p){
 var r=await rpc('progo_sync_load_all',{u:u,p:p});if(!r.ok)return r;
 var m=await merge(u,p,r.items||[]);if(!m.ok)return m;remember(u,p);return m}

async function doSignUp(u,p){
 var r=await rpc('progo_sync_load_all',{u:u,p:p});
 if(r.ok){var m=await merge(u,p,r.items||[]);if(!m.ok)return m;remember(u,p);m.existing=1;return m}
 if(r.net)return r;
 var loc=mine(),apps=Object.keys(loc);
 var c=await rpc('progo_sync_save_many',{u:u,p:p,items:await itemsFor(loc,apps)});
 if(!c.ok)return wrongPin(c.msg)?{ok:false,msg:'That username is taken. Try another.'}:c;
 var meta={};apps.forEach(function(a){meta[a]={h:hash(ser(loc[a])),s:sig(loc[a])}});setMeta(meta);remember(u,p);return{ok:true,created:1}}

/* ---------- automatic saving while signed in ---------- */
var busy=false,lastMsg='',pulled=false;
function status(t){lastMsg=t;var e=document.querySelectorAll('.pgx-status');for(var i=0;i<e.length;i++)e[i].textContent=t}
function lostPin(){s(K.acct,'');rm(K.pin);refreshPanels();openPopup('signin','Your username or PIN was changed. Sign in again.')}
async function push(keep){
 if(!signedIn()||busy)return;
 if(!pulled){if(!keep)await pull();return}   // never send before seeing what is online
 busy=true;
 try{var loc=mine(),meta=getMeta(),apps=Object.keys(loc).filter(function(a){var m=meta[a]||{};if(m.h===hash(ser(loc[a])))return false;return m.s?m.s!==sig(loc[a]):!!(m.h||Object.keys(core(loc[a])).length)});
  if(!apps.length)return;
  var r=await rpc('progo_sync_save_many',{u:g(K.user),p:g(K.pin),items:await itemsFor(loc,apps)},keep);
  if(r.ok){apps.forEach(function(a){meta[a]=meta[a]||{};meta[a].h=hash(ser(loc[a]));meta[a].s=sig(loc[a])});setMeta(meta);status('All progress saved online.')}
  else if(wrongPin(r.msg))lostPin();
  else status('Not saved yet (no connection). It will retry automatically.')}
 finally{busy=false}}
async function pull(){
 if(!signedIn())return;
 var r=await rpc('progo_sync_load_all',{u:g(K.user),p:g(K.pin)});
 if(!r.ok){if(wrongPin(r.msg))lostPin();else status('Not saved yet (no connection). It will retry automatically.');return}
 pulled=true;
 var loc=mine(),meta=getMeta(),applied=[];
 Object.keys(loc).forEach(function(a){var m=meta[a];if(m&&m.h&&!m.s&&m.h===hash(ser(loc[a])))m.s=sig(loc[a])});
 for(var i=0;i<(r.items||[]).length;i++){var it=r.items[i],m=meta[it.app]||(meta[it.app]={});
  if(m.at===it.at)continue;
  var data;try{data=JSON.parse(await unzip(it.data))}catch(e){continue}
  var h=hash(ser(data)),lh=loc[it.app]?hash(ser(loc[it.app])):null;
  if(h===lh){m.h=h;m.s=sig(data);m.at=it.at;continue}
  var ls=lh?sig(loc[it.app]):null;if(lh&&ls===sig(data)){m.s=ls;m.at=it.at;continue}
  if(!lh||lh===m.h||ls===m.s||ser(core(loc[it.app])).length<ser(core(data)).length){apply(data);applied.push(it.app);m.at=it.at}  // changed on another device only, or more progress there: take it
  else m.at=it.at;                                                // changed here too, with more progress: keep this device's copy
 }
 if(applied.length){var now=mine();applied.forEach(function(a){meta[a].h=hash(ser(now[a]||{}));meta[a].s=sig(now[a]||{})})}
 setMeta(meta);
 var last=0;try{last=+sessionStorage.getItem('progo_pull_reload')||0}catch(e){}
 if(applied.length&&Date.now()-last>15000){try{sessionStorage.setItem('progo_pull_reload',Date.now())}catch(e){}location.reload();return}
 return push()}

/* ---------- popup ---------- */
var CSS='#pgx-ov{position:fixed;inset:0;background:rgba(10,20,35,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:2147483000;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.4}'+
'#pgx-ov *{box-sizing:border-box}#pgx-card{background:#fff;color:#222;width:100%;max-width:360px;border-radius:4px;box-shadow:0 8px 30px rgba(0,0,0,.35);overflow:hidden;max-height:calc(100vh - 32px);overflow-y:auto}'+
'#pgx-head{background:#295f99;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}#pgx-logo{width:34px;height:34px;background:#fff;color:#295f99;border-radius:3px;display:flex;align-items:center;justify-content:center;font-family:Georgia,"Times New Roman",serif;font-size:24px;font-weight:bold;flex:none}'+
'#pgx-head .t{font-size:18px;font-weight:bold;letter-spacing:.5px}#pgx-head .s{font-size:12px;opacity:.85}'+
'#pgx-tabs{display:flex;border-bottom:1px solid #c8ced6}#pgx-tabs button{flex:1;padding:10px;border:0;background:#f3f5f8;color:#666;cursor:pointer;font:inherit;font-size:13px;border-bottom:2px solid transparent;border-radius:0}#pgx-tabs button.on{background:#fff;color:#222;font-weight:bold;border-bottom-color:#295f99}'+
'.pgx-b{padding:16px}.pgx-b label{display:block;font-size:12px;color:#666;margin:10px 0 4px}.pgx-b input{width:100%;padding:7px 8px;border:1px solid #c8ced6;border-radius:3px;font-size:16px;background:#fff;color:#222;font-family:inherit}'+
'.pgx-b input:focus{outline:none;border-color:#295f99;box-shadow:0 0 0 2px rgba(41,95,153,.2)}.pgx-pin{letter-spacing:6px;font-family:monospace!important}'+
'#pgx-ask{padding:14px 16px 12px}#pgx-ask b{display:block;font-size:17px;margin-bottom:4px}#pgx-ask span{font-size:13px;color:#555}html.dark #pgx-ask span{color:#9aa4b1}'+
'.hd>div{position:relative}.hd #pgx-accbtn{position:absolute;right:0;top:0;background:transparent;color:#fff;border:1px solid rgba(255,255,255,.6);border-radius:8px;padding:8px 12px;font:600 14px system-ui,sans-serif;cursor:pointer}'+
'.pgx-hint{font-size:11px;margin-top:4px;min-height:14px;color:#666}.pgx-hint.bad{color:#c62828}.pgx-hint.ok{color:#2e7d32}'+
'.pgx-btn{width:100%;margin-top:14px;padding:9px;background:#295f99;color:#fff;border:0;border-radius:3px;font:inherit;font-size:14px;cursor:pointer}.pgx-btn:disabled{opacity:.5;cursor:default}'+
'.pgx-err{color:#c62828;font-size:12px;margin-top:8px;min-height:16px}.pgx-info{background:#eef3f9;border-radius:3px;padding:8px 10px;font-size:12px;color:#295f99;margin-bottom:4px}'+
'.pgx-link{background:none;border:0;color:#295f99;cursor:pointer;font:inherit;font-size:12px;padding:0;text-decoration:underline}.pgx-row{display:flex;justify-content:flex-end;margin-top:6px}'+
'.pgx-note{font-size:12px;color:#666;line-height:1.45;background:#f3f5f8;border-radius:3px;padding:10px;margin-top:8px}'+
'#pgx-foot{border-top:1px solid #c8ced6;padding:12px 16px;text-align:center;font-size:12px;color:#666}#pgx-foot .pgx-link{font-size:13px}.pgx-hide{display:none!important}'+
'#pgx-nudge{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#fff;color:#222;border:1px solid #c8ced6;border-left:4px solid #295f99;border-radius:3px;box-shadow:0 4px 16px rgba(0,0,0,.2);padding:12px 14px;max-width:380px;width:calc(100% - 32px);font:13px/1.4 Arial,Helvetica,sans-serif;z-index:2147482000}'+
'#pgx-nudge .a{display:flex;gap:8px;margin-top:8px;justify-content:flex-end}#pgx-nudge button{padding:5px 10px;border-radius:3px;font:inherit;font-size:12px;cursor:pointer}#pgx-nudge .y{background:#295f99;color:#fff;border:0}#pgx-nudge .n{background:transparent;color:#666;border:1px solid #c8ced6}'+
'.pgx-panel .pgx-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.pgx-panel button{padding:8px 14px}.pgx-status{font-size:13px;color:#666;margin-top:6px}'+
'.pgx-kv{border-collapse:collapse;margin:4px 0 8px}.pgx-kv td{padding:4px 12px 4px 0;vertical-align:middle}.pgx-kv td:first-child{color:#666}.pgx-kv button{padding:4px 10px}'+
'.pgx-form{border:1px solid #c8ced6;border-radius:4px;padding:10px;margin:8px 0;max-width:340px}.pgx-form label{display:block;font-size:12px;color:#666;margin:6px 0 3px}.pgx-form input{width:100%;padding:7px 8px;border:1px solid #c8ced6;border-radius:3px;font-size:16px;font-family:inherit;box-sizing:border-box}'+
'#pgx-acc{position:fixed;inset:0;background:rgba(10,20,35,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:2147482500}#pgx-acard{background:#fff;color:#222;width:100%;max-width:440px;border-radius:4px;box-shadow:0 8px 30px rgba(0,0,0,.35);max-height:calc(100vh - 32px);overflow-y:auto}'+
'#pgx-ahead{background:#295f99;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between}#pgx-ahead button{background:none!important;border:0!important;color:#fff!important;font-size:18px;cursor:pointer;padding:0 4px}.pgx-abody{padding:14px 16px}.pgx-abody h3{display:none}'+
'html.dark #pgx-acard{background:#1f252d;color:#e6e9ee}html.dark .pgx-form{border-color:#3a434f}html.dark .pgx-form input{background:#161b21;color:#e6e9ee;border-color:#3a434f}html.dark .pgx-kv td:first-child,html.dark .pgx-form label{color:#9aa4b1}'+
'html.dark #pgx-card,html.dark #pgx-nudge{background:#1f252d;color:#e6e9ee;border-color:#3a434f}html.dark #pgx-tabs{border-color:#3a434f}html.dark #pgx-tabs button{background:#262d36;color:#9aa4b1}html.dark #pgx-tabs button.on{background:#1f252d;color:#e6e9ee}'+
'html.dark .pgx-b input{background:#161b21;color:#e6e9ee;border-color:#3a434f}html.dark .pgx-b label,html.dark .pgx-hint,html.dark #pgx-foot,html.dark .pgx-note,html.dark .pgx-status{color:#9aa4b1}html.dark .pgx-note{background:#262d36}html.dark #pgx-foot{border-color:#3a434f}'+
'#pgx-ov .pgx-btn,html.dark #pgx-ov .pgx-btn{background:#295f99!important;color:#fff!important;border:0!important}#pgx-nudge .y,html.dark #pgx-nudge .y{background:#295f99!important;color:#fff!important;border:0!important}'+
'html.dark .pgx-link{color:#7fa8d6}html.dark .pgx-info{background:#262d36;color:#9cc0e6}html.dark .pgx-err,html.dark .pgx-hint.bad{color:#ef5350}html.dark .pgx-hint.ok{color:#66bb6a}';

var ov=null;
function build(){
 if(ov)return;var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 ov=document.createElement('div');ov.id='pgx-ov';ov.className='pgx-hide';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 ov.innerHTML='<div id=pgx-card><div id=pgx-head><div id=pgx-logo>R</div><div><div class=t>PROGO</div><div class=s>Practice exams for LF UPJŠ students</div></div></div>'+
 '<div id=pgx-ask class=pgx-hide><b id=pgx-askt></b><span>The questions you\'ve answered now come back for review. Your account keeps your answers so far, and saves your progress on every device. Just pick a username and a PIN.</span></div>'+
 '<div id=pgx-tabs><button data-t=signin>Sign in</button><button data-t=signup>Create account</button></div>'+
 '<div class=pgx-b id=pgx-signin><div class="pgx-info pgx-hide" id=pgx-msg></div><label for=pgx-su>Username</label><input id=pgx-su autocomplete=username autocapitalize=off spellcheck=false maxlength=20>'+
 '<label for=pgx-sp>PIN</label><input id=pgx-sp class=pgx-pin type=password inputmode=numeric maxlength=12 autocomplete=current-password>'+
 '<div class=pgx-row><button class=pgx-link id=pgx-fg>Forgot PIN?</button></div><div class="pgx-note pgx-hide" id=pgx-fgn>Message Omar with your username and he\'ll reset your PIN for you. Your progress stays saved.</div>'+
 '<button class=pgx-btn id=pgx-sb>Sign in</button><div class=pgx-err id=pgx-se></div></div>'+
 '<div class="pgx-b pgx-hide" id=pgx-signup><label for=pgx-cu>Choose a username</label><input id=pgx-cu autocapitalize=off spellcheck=false maxlength=20><div class=pgx-hint id=pgx-cuh>3–20 letters, numbers or _</div>'+
 '<label for=pgx-cp>Choose a 4-digit PIN</label><input id=pgx-cp class=pgx-pin type=password inputmode=numeric maxlength=4 autocomplete=new-password>'+
 '<label for=pgx-cp2>Confirm PIN</label><input id=pgx-cp2 class=pgx-pin type=password inputmode=numeric maxlength=4 autocomplete=new-password><div class=pgx-hint id=pgx-cph></div>'+
 '<button class=pgx-btn id=pgx-cb disabled>Create account</button><div class=pgx-err id=pgx-ce></div></div>'+
 '<div id=pgx-foot><button class=pgx-link id=pgx-gu>Continue as guest</button><button class="pgx-link pgx-hide" id=pgx-gb style="margin:0 12px">‹ All subjects</button><br><span style="font-size:11px"><span id=pgx-gun>Guest progress is saved on this device only.</span></span></div></div>';
 document.body.appendChild(ov);
 var $=function(i){return document.getElementById(i)};
 ov.querySelectorAll('#pgx-tabs button').forEach(function(b){b.onclick=function(){tab(b.getAttribute('data-t'))}});
 ov.querySelectorAll('.pgx-pin').forEach(function(i){i.addEventListener('input',function(){var mx=+i.getAttribute('maxlength');i.value=i.value.replace(/\D/g,'').slice(0,mx)})});
 $('pgx-fg').onclick=function(){$('pgx-fgn').classList.toggle('pgx-hide')};
 $('pgx-gb').onclick=function(){location.href=new window.URL('../',location.href).href};
 $('pgx-gu').onclick=function(){if(wallOn)passT=Date.now()+600000;s(K.acct,'guest');closePopup();refreshPanels()};
 function busyBtn(b,on,txt){b.disabled=on;b.textContent=txt}
 async function si(){var u=$('pgx-su').value.trim().toLowerCase(),p=$('pgx-sp').value;$('pgx-se').textContent='';
  if(!/^[a-z0-9_.-]{3,20}$/.test(u)||!/^[0-9]{4,12}$/.test(p)){$('pgx-se').textContent='Enter your username and PIN.';return}
  busyBtn($('pgx-sb'),true,'Signing in…');var r=await doSignIn(u,p);busyBtn($('pgx-sb'),false,'Sign in');
  if(!r.ok){if(r.net)wallFail();$('pgx-se').textContent=wrongPin(r.msg)?'Username or PIN is wrong.':r.msg;return}
  done(r)}
 $('pgx-sb').onclick=si;[$('pgx-su'),$('pgx-sp')].forEach(function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter')si()})});
 function chk(){var u=$('pgx-cu').value.trim().toLowerCase(),p1=$('pgx-cp').value,p2=$('pgx-cp2').value,ok=true,uh=$('pgx-cuh'),ph=$('pgx-cph');
  if(!u){uh.className='pgx-hint';uh.textContent='3–20 letters, numbers or _';ok=false}
  else if(!/^[a-z0-9_]{3,20}$/.test(u)){uh.className='pgx-hint bad';uh.textContent='Only letters, numbers or _, 3–20 long';ok=false}
  else{uh.className='pgx-hint';uh.textContent=''}
  if(p2.length===4&&p1!==p2){ph.className='pgx-hint bad';ph.textContent="PINs don't match";ok=false}
  else if(p1.length===4&&p2.length===4){ph.className='pgx-hint ok';ph.textContent='✔ PINs match'}
  else{ph.textContent='';ok=false}
  $('pgx-cb').disabled=!ok;return ok}
 ['pgx-cu','pgx-cp','pgx-cp2'].forEach(function(i){$(i).addEventListener('input',function(){$('pgx-ce').textContent='';chk()})});
 $('pgx-cb').onclick=async function(){if(!chk())return;var u=$('pgx-cu').value.trim().toLowerCase(),p=$('pgx-cp').value;$('pgx-ce').textContent='';
  busyBtn($('pgx-cb'),true,'Creating…');var r=await doSignUp(u,p);busyBtn($('pgx-cb'),false,'Create account');
  if(!r.ok){if(r.net)wallFail();$('pgx-ce').textContent=r.msg;if(/taken/.test(r.msg)){$('pgx-cuh').className='pgx-hint bad';$('pgx-cuh').textContent='✘ Taken, try another'}return}
  done(r)};
}
function tab(t){var $=function(i){return document.getElementById(i)};
 ov.querySelectorAll('#pgx-tabs button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-t')===t)});
 $('pgx-signin').classList.toggle('pgx-hide',t!=='signin');$('pgx-signup').classList.toggle('pgx-hide',t!=='signup');
 setTimeout(function(){var f=t==='signin'?($('pgx-su').value?$('pgx-sp'):$('pgx-su')):$('pgx-cu');try{f.focus({preventScroll:true})}catch(e){}},30)}
var wallOn=false;
function openPopup(t,msg,ask){build();wallOn=!!ask;var ah=document.getElementById('pgx-ask');ah.classList.toggle('pgx-hide',!ask);document.getElementById('pgx-askt').textContent=ask||'';
 var gu=document.getElementById('pgx-gu');gu.textContent='Continue as guest';gu.classList.toggle('pgx-hide',!!ask);document.getElementById('pgx-gun').classList.toggle('pgx-hide',!!ask);document.getElementById('pgx-gb').classList.toggle('pgx-hide',!ask);
 var m=document.getElementById('pgx-msg');m.textContent=msg||'';m.classList.toggle('pgx-hide',!msg);
 document.getElementById('pgx-su').value=g(K.user)||'';hideNudge();ov.classList.remove('pgx-hide');tab(t||'signin')}
function closePopup(){if(ov)ov.classList.add('pgx-hide')}
function done(r){closePopup();hideNudge();if(r.changed){location.reload();return}startSaving();refreshPanels();status('All progress saved online.');checkAdmin()}

/* ---------- free account at the first review ----------
   Study: a guest with 10 or more answers needs an account the first time a question comes back for review. If a review comes up
   before that, it is free and the account is needed once they reach 10. From then on all of Study needs it.
   Mock exam: never interrupted, and the results stay visible with a small bar; the first one is free, the next needs the account.
   Guide, Answers and the home page stay open. If the guest is offline or the server can't be reached, they can carry on. */
var FREE_ANSWERS=10,passT=0,examN=0,examT=null;
function guestOk(){return signedIn()||navigator.onLine===false||Date.now()<passT}
function guestN(){return +g(K.count)||0}
/* the question on screen in Study: 0 none or already answered, 1 new, 2 back for review */
function question(){try{if(cur==null)return 0;
 if(typeof answered!=='undefined')return answered?0:S[cur]?2:1;
 return shown?0:SR[cid(cur)]?2:1}catch(e){return 0}}
function oldGuest(){try{if(!g(K.count)){var n=Object.keys(typeof SR!=='undefined'?SR:S).length;if(n)s(K.count,n)}}catch(e){}}
function wallPopup(){s(K.wall,1);hideNudge();openPopup('signup','','Create a free account to keep going')}
function wallFail(){if(!wallOn)return;var b=document.getElementById('pgx-gu');b.textContent='Carry on for now';b.classList.remove('pgx-hide')}
function hideNudge(){var n=document.getElementById('pgx-nudge');if(n)n.remove()}
function bar(text){build();hideNudge();var n=document.createElement('div');n.id='pgx-nudge';
 n.innerHTML='<span></span><div class=a><button class=n>Close</button><button class=y>Create account</button></div>';n.firstChild.textContent=text;
 n.querySelector('.n').onclick=hideNudge;n.querySelector('.y').onclick=function(){hideNudge();openPopup('signup')};document.body.appendChild(n)}
function popupOpen(){return ov&&!ov.classList.contains('pgx-hide')}
function where(){try{if(typeof tabNow!=='undefined')return tabNow}catch(e){}try{if(typeof view!=='undefined')return view}catch(e){}return ''}
function guestAnswer(mode){
 if(signedIn())return;s(K.count,guestN()+1);
 if(mode==='exam'){examN++;clearTimeout(examT);examT=setTimeout(examAsk,1500)}}
function examAsk(){var n=examN;examN=0;if(n>=FREE_ANSWERS)s(K.wall,1);if(n<5||signedIn()||popupOpen())return;
 bar('Keep this result? Create a free account and your exam history is saved on every device.')}
function askTick(){if(guestOk()||popupOpen()||where()!=='study'||document.visibilityState==='hidden')return;
 var q=question();if(q===2&&!g(K.rev))s(K.rev,1);
 if(q&&(g(K.wall)||(g(K.rev)&&guestN()>=FREE_ANSWERS)))wallPopup()}
function gateExams(){['exStart','examStart'].forEach(function(k){var f=window[k];if(typeof f!=='function'||f.__pg)return;
 var w=function(){if(!guestOk()&&g(K.wall)){wallPopup();return}return f.apply(this,arguments)};w.__pg=1;window[k]=w})}

/* ---------- account panel (hub + each subject's Guide) ---------- */
var panels=[];
function signedInPanel(box){
 var u=g(K.user),p=g(K.pin)||'';
 box.innerHTML='<h3 style="margin-top:0">Your account</h3><p>Your progress in every subject saves online automatically, so you can carry on on any device.</p>'+
  '<table class=pgx-kv><tr><td>Username</td><td><b>'+esc(u)+'</b></td><td><button class=pgx-eu>Change</button></td></tr>'+
  '<tr><td>PIN</td><td><b class=pgx-pv>'+'•'.repeat(p.length)+'</b></td><td><button class=pgx-sh>Show</button> <button class=pgx-ep>Change</button></td></tr></table>'+
  '<div class="pgx-form pgx-hide pgx-fu"><label>New username</label><input class=pgx-nu maxlength=20 autocapitalize=off spellcheck=false><div class=pgx-acts><button class=pgx-su2>Save username</button><button class=pgx-cx>Cancel</button></div></div>'+
  '<div class="pgx-form pgx-hide pgx-fp"><label>New 4-digit PIN</label><input class="pgx-np pgx-pin2" type=password inputmode=numeric maxlength=4 autocomplete=new-password><label>Confirm new PIN</label><input class="pgx-np2 pgx-pin2" type=password inputmode=numeric maxlength=4 autocomplete=new-password><div class=pgx-acts><button class=pgx-sp2>Save PIN</button><button class=pgx-cx>Cancel</button></div></div>'+
  '<div class=pgx-acts><button class=pgx-sync>Save now</button><button class=pgx-out>Sign out</button></div><div class=pgx-status>'+esc(lastMsg)+'</div>';
 var q=function(c){return box.querySelector('.'+c)},shown=false;
 box.querySelectorAll('.pgx-pin2').forEach(function(i){i.addEventListener('input',function(){i.value=i.value.replace(/\D/g,'').slice(0,4)})});
 function form(which){q('pgx-fu').classList.toggle('pgx-hide',which!=='u');q('pgx-fp').classList.toggle('pgx-hide',which!=='p');
  var f=which==='u'?q('pgx-nu'):which==='p'?q('pgx-np'):null;if(f){f.value=which==='u'?u:'';f.focus()}}
 q('pgx-sh').onclick=function(){shown=!shown;q('pgx-pv').textContent=shown?p:'•'.repeat(p.length);this.textContent=shown?'Hide':'Show'};
 q('pgx-eu').onclick=function(){form('u')};q('pgx-ep').onclick=function(){form('p')};
 box.querySelectorAll('.pgx-cx').forEach(function(b){b.onclick=function(){form('')}});
 q('pgx-su2').onclick=async function(){var nu=q('pgx-nu').value.trim().toLowerCase();
  if(!/^[a-z0-9_]{3,20}$/.test(nu))return status('Username must be 3–20 letters, numbers or _.');
  if(nu===u)return form('');
  await push();status('Saving…');var r=await rpc('progo_rename',{u:u,p:p,newu:nu});
  if(!r.ok)return status(wrongPin(r.msg)?'Your PIN no longer matches. Sign out and sign in again.':r.msg);
  s(K.user,nu);status('Username changed to "'+nu+'". Use it to sign in on your other devices.');refreshPanels()};
 q('pgx-sp2').onclick=async function(){var a=q('pgx-np').value,b=q('pgx-np2').value;
  if(a.length!==4)return status('Enter a 4-digit PIN.');if(a!==b)return status("PINs don't match.");
  if(a===p)return form('');
  status('Saving…');var r=await rpc('progo_change_pin',{u:u,p:p,newp:a});
  if(!r.ok)return status(wrongPin(r.msg)?'Your PIN no longer matches. Sign out and sign in again.':r.msg);
  s(K.pin,a);status('PIN changed. Use the new PIN to sign in on your other devices.');refreshPanels()};
 q('pgx-sync').onclick=async function(){status('Saving…');await push();if(lastMsg==='Saving…')status('All progress saved online.')};
 q('pgx-out').onclick=async function(){await push();s(K.acct,'');rm(K.pin);rm(K.meta);rm('progo_admin');closeAccount();refreshPanels();openPopup('signin')}}
function refreshPanels(){panels.forEach(function(box){
 if(signedIn())signedInPanel(box);
 else{box.innerHTML='<h3 style="margin-top:0">Your account</h3><p>You\'re using PROGO as a guest, so your progress is saved on this device only. Sign in or create a free account to save it online and use it on any device.</p>'+
  '<div class=pgx-acts><button class=pgx-in>Sign in</button><button class=pgx-new>Create account</button></div>';
  box.querySelector('.pgx-in').onclick=function(){closeAccount();openPopup('signin')};box.querySelector('.pgx-new').onclick=function(){closeAccount();openPopup('signup')}}
 box.classList.add('pgx-panel')});
 try{adminUI()}catch(e){}
 var ab=document.getElementById('pgx-accbtn');if(ab)ab.textContent=(ab.closest('.hd')?'':'👤 ')+(signedIn()?g(K.user):'Sign in')}

/* account window, opened from the top bar on subject pages */
var acc=null;
function openAccount(){if(!signedIn()){openPopup('signin');return}
 if(!acc){acc=document.createElement('div');acc.id='pgx-acc';acc.className='pgx-hide';
  acc.innerHTML='<div id=pgx-acard><div id=pgx-ahead><b>Your account</b><button id=pgx-ax aria-label=Close>✕</button></div><div class=pgx-abody></div></div>';
  document.body.appendChild(acc);acc.addEventListener('click',function(e){if(e.target===acc)closeAccount()});
  document.getElementById('pgx-ax').onclick=closeAccount;panels.push(acc.querySelector('.pgx-abody'))}
 refreshPanels();acc.classList.remove('pgx-hide')}
function closeAccount(){if(acc)acc.classList.add('pgx-hide')}

/* ---------- visit count (one per page per browser tab session; feeds the daily Discord report) ---------- */
function logVisit(){
 try{var app=(location.pathname.split('/').filter(Boolean)[0]||'hub').slice(0,60);if(/\.html?$/.test(app))app='hub';
  var sk='progo_visit:'+app;if(sessionStorage.getItem(sk))return;sessionStorage.setItem(sk,'1');
  var did=g('progo_did');if(!did){did=Math.random().toString(36).slice(2,12)+Date.now().toString(36);s('progo_did',did)}
  var ua=navigator.userAgent||'',dev=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Macintosh/.test(ua)?'Mac':'Other';
  fetch(URL+'/rest/v1/progo_visits',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},
   body:JSON.stringify({app:app,device:dev,did:did.slice(0,40),signed_in:!!signedIn()}),keepalive:true}).catch(function(){})}catch(e){}}

/* ---------- "All subjects" button on subject pages ---------- */
function homeButton(){
 var hd=document.querySelector('.hd>div');if(hd&&!document.getElementById('pgx-accbtn')){var h=document.createElement('button');h.id='pgx-accbtn';h.onclick=openAccount;hd.appendChild(h)}
 var br=document.querySelector('.top .brand');if(!br||document.getElementById('pgx-home'))return;
 var hub=new window.URL('../',location.href).href;
 var b=document.createElement('button');b.id='pgx-home';b.textContent='‹ All subjects';b.title='Back to all subjects';
 b.onclick=function(){location.href=hub};br.parentNode.insertBefore(b,br);
 br.style.cursor='pointer';br.title='All subjects';br.onclick=b.onclick;
 var a=document.createElement('button');a.id='pgx-accbtn';a.onclick=openAccount;br.parentNode.insertBefore(a,br.nextSibling)}

/* study days per subject (feeds the hub's NEW labels; synced with the account under hub:) */
function noteUse(){try{var f=location.pathname.split('/').filter(Boolean)[0];if(!f||/\.html?$/.test(f))return;
 var u=JSON.parse(localStorage.getItem('hub:use')||'{}'),t=new Date().toISOString().slice(0,10),a=u[f]||[];
 if(a.indexOf(t)<0){a.push(t);u[f]=a.slice(-12);localStorage.setItem('hub:use',JSON.stringify(u))}}catch(e){}}

/* ---------- admin corrections for everyone (subject pages) ---------- */
async function fetchOv(){var app=window.PROGO_APP;if(!app||navigator.onLine===false)return;
 try{var r=await fetch(URL+'/rest/v1/progo_overrides?app=eq.'+encodeURIComponent(app)+'&select=key,data',{headers:{apikey:KEY},cache:'no-store'});if(!r.ok)return;var rows=await r.json();
  var m={};rows.map(function(x){return x.key}).sort().forEach(function(k){m[k]=rows.find(function(x){return x.key===k}).data});
  var ck='progo_ov:'+app,old={};try{old=(JSON.parse(localStorage.getItem(ck)||'null')||{}).rows||{}}catch(e){}
  if(JSON.stringify(m)===JSON.stringify(old))return;
  s(ck,JSON.stringify({rows:m,at:Date.now()}));
  var last=0;try{last=+sessionStorage.getItem('progo_ov_reload:'+app)||0}catch(e){}
  if(Date.now()-last>20000){try{sessionStorage.setItem('progo_ov_reload:'+app,Date.now())}catch(e){}location.reload()}}catch(e){}}

/* ---------- admin (only shown to admins) ---------- */
function isAdmin(){return signedIn()&&g('progo_admin')===g(K.user)}
async function checkAdmin(){if(!signedIn())return;var r=await rpc('progo_admin_check',{u:g(K.user),p:g(K.pin)});
 if(r&&r.ok===true){s('progo_admin',g(K.user))}else if(r&&r.ok===false&&!r.net){rm('progo_admin')}adminUI()}
function adminUI(){var on=isAdmin();
 var br=document.querySelector('.top .brand');
 if(br&&on&&!document.getElementById('pgx-adm')){var a=document.createElement('button');a.id='pgx-adm';a.textContent='✎ Admin';a.title='Edit this subject for everyone';
  a.onclick=function(){var q='';try{if(typeof cur!=='undefined'&&cur&&typeof Q==='function')q=String(Q(cur)[0]||'').slice(0,80)}catch(e){}
   var f=location.pathname.split('/').filter(Boolean)[0]||'';location.href=new window.URL('/admin/?f='+encodeURIComponent(f)+(q?'&q='+encodeURIComponent(q):''),location.href).href};
  var ab=document.getElementById('pgx-accbtn');(ab||br).parentNode.insertBefore(a,(ab||br).nextSibling)}
 var x=document.getElementById('pgx-adm');if(x&&!on)x.remove();
 panels.forEach(function(box){var l=box.querySelector('.pgx-admlink');if(on&&!l&&signedIn()){var d=document.createElement('div');d.className='pgx-admlink';d.style.marginTop='8px';
  d.innerHTML='<a href="'+new window.URL('/admin/',location.href).href+'" style="font-weight:600">✎ Open admin</a>';box.appendChild(d)}})}

/* ---------- study activity (described in each Guide under "Study activity") ---------- */
var AQK='progo_actq',lastAns=0,flushing=false;
function aq(){try{return JSON.parse(localStorage.getItem(AQK)||'[]')}catch(e){return[]}}
function logAnswer(app,id,ok){var t=Date.now(),gap=lastAns?Math.round((t-lastAns)/1000):0;lastAns=t;if(gap>600)gap=0;
 var mode='exam';try{if(typeof cur!=='undefined'&&cur===id)mode='study'}catch(e){}
 var v=Number(ok);if(!isFinite(v))v=ok?1:0;v=Math.max(0,Math.min(1,v));
 var q=aq();q.push({app:app,sid:(window.PROGO_POS2SID||{})[id]||null,did:(g('progo_did')||'').slice(0,40)||null,username:signedIn()?g(K.user):null,mode:mode,ok:v,secs:gap});
 if(q.length>500)q=q.slice(-500);s(AQK,JSON.stringify(q));if(q.length>=25)flushAct();
 try{guestAnswer(mode)}catch(e){}}
async function flushAct(keep){var q=aq();if(!q.length||flushing||navigator.onLine===false)return;flushing=true;var batch=q.slice(0,200);
 try{var body=JSON.stringify(batch);var r=await fetch(URL+'/rest/v1/progo_activity',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:body,keepalive:!!keep&&body.length<60000});
  if(r.ok){var now=aq();s(AQK,JSON.stringify(now.slice(batch.length)))}}catch(e){}finally{flushing=false}}
function hookActivity(){var app=window.PROGO_APP;if(!app||typeof window.wsAdd!=='function'||window.wsAdd.__pg)return;var orig=window.wsAdd;
 var w=function(id,ok){var r=orig.apply(this,arguments);try{logAnswer(app,id,ok)}catch(e){}return r};w.__pg=1;window.wsAdd=w}

var saving=false;
function startSaving(){if(saving)return;saving=true;setInterval(push,30000);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')push(true);else pull()})}

function start(){
 logVisit();noteUse();fetchOv();hookActivity();oldGuest();gateExams();flushAct();setInterval(flushAct,20000);
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flushAct(true)});homeButton();
 var b=document.getElementById('progo-sync');if(b)panels.push(b);
 build();refreshPanels();
 if(signedIn()){pull();checkAdmin();startSaving()}
 setInterval(askTick,400);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
