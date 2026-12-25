/* PROGO "Want to support PROGO?" button: feedback & ideas, send questions, buy me a coffee.
   Adds the button at the bottom of the hub (or wherever an element with id="progo-support" sits). */
(function(){
var MOCK=!!window.PROGO_SUPPORT_MOCK;
var URL='https://xfiqxgmlespbsjtixlwp.supabase.co',KEY='sb_publishable_UF8zB136KK_fF0F66xqjWQ_dKUuGtof';
var COFFEE='https://buymeacoffee.com/progoapp';
var MAX_FILES=10,MAX_MB=15,TYPES=/\.(pdf|jpe?g|png|heic|heif|webp|docx?|pptx?|txt)$/i;
var SUBJECTS=['Anatomy','Biochemistry','Biology','Dentistry','Dermatology','Epidemiology','First aid','Histology','Hygiene','Internal Medicine','Medical Chemistry','Medical Ecology','Medical Ethics','Medical Informatics','Microbiology','Neurology','Nuclear Medicine','Nursing Care','Pathological Anatomy','Pathophysiology','Pharmacology','Physiology','Psychology','Slovak','Social Medicine','Surgery'];

function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function user(){try{return localStorage.getItem('progo_acct')==='user'&&localStorage.getItem('progo_sync_user')||''}catch(e){return''}}
var MIME={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',heic:'image/heic',heif:'image/heif',webp:'image/webp',txt:'text/plain',doc:'application/msword',ppt:'application/vnd.ms-powerpoint',
 docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
function mime(f){var e=(f.name.split('.').pop()||'').toLowerCase();return MIME[e]||(/^image\//.test(f.type)?f.type:'application/octet-stream')}
function fmt(n){return n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB'}

var CSS='.sp-cta{display:block;width:100%;margin:14px 0 6px;padding:13px;border:1px solid #295f99;background:#fff;color:#295f99;border-radius:10px;font:600 15px/1.3 system-ui,sans-serif;cursor:pointer}.sp-cta:hover{background:#eef3f9}'+
'#sp-ov{position:fixed;inset:0;background:rgba(10,20,35,.55);display:flex;align-items:center;justify-content:center;padding:16px;z-index:2147482400;font:14px/1.45 Arial,Helvetica,sans-serif}#sp-ov.sp-hide,.sp-hide{display:none!important}#sp-ov *{box-sizing:border-box}'+
'#sp-card{background:#fff;color:#222;width:100%;max-width:420px;border-radius:4px;box-shadow:0 8px 30px rgba(0,0,0,.35);max-height:calc(100vh - 32px);overflow-y:auto}'+
'#sp-head{background:#295f99;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}#sp-logo{width:34px;height:34px;background:#fff;color:#295f99;border-radius:3px;display:flex;align-items:center;justify-content:center;font:bold 24px Georgia,"Times New Roman",serif;flex:none}'+
'#sp-head .t{font-size:17px;font-weight:bold}#sp-head .s{font-size:12px;opacity:.85}#sp-x{margin-left:auto;background:none;border:0;color:#fff;font-size:18px;cursor:pointer;padding:0 4px}'+
'#sp-tabs{display:flex;border-bottom:1px solid #c8ced6}#sp-tabs button{flex:1;padding:10px 4px;border:0;background:#f3f5f8;color:#666;cursor:pointer;font:inherit;font-size:13px;border-bottom:2px solid transparent}#sp-tabs button.on{background:#fff;color:#222;font-weight:bold;border-bottom-color:#295f99}'+
'.sp-b{padding:16px}.sp-b p{margin:0 0 8px}.sp-b label{display:block;font-size:12px;color:#666;margin:10px 0 4px}'+
'.sp-b input[type=text],.sp-b select,.sp-b textarea{width:100%;padding:7px 8px;border:1px solid #c8ced6;border-radius:3px;font:16px Arial,Helvetica,sans-serif;background:#fff;color:#222}.sp-b textarea{min-height:110px;resize:vertical}'+
'.sp-b input:focus,.sp-b select:focus,.sp-b textarea:focus{outline:none;border-color:#295f99;box-shadow:0 0 0 2px rgba(41,95,153,.2)}'+
'.sp-btn{display:block;width:100%;margin-top:14px;padding:10px;background:#295f99;color:#fff;border:0;border-radius:3px;font:inherit;font-size:14px;cursor:pointer;text-align:center;text-decoration:none}.sp-btn:disabled{opacity:.5;cursor:default}'+
'.sp-coffee{background:#ffdd00;color:#222;font-weight:bold}.sp-msg{font-size:12px;margin-top:8px;min-height:16px;color:#c62828}.sp-msg.ok{color:#2e7d32}.sp-small{font-size:12px;color:#666}'+
'.sp-drop{border:2px dashed #c8ced6;border-radius:4px;padding:16px;text-align:center;color:#666;cursor:pointer;font-size:13px}.sp-drop.on{border-color:#295f99;background:#eef3f9}'+
'.sp-files{list-style:none;padding:0;margin:8px 0 0;font-size:12px}.sp-files li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid #eee}.sp-files button{background:none;border:0;color:#c62828;cursor:pointer;font-size:14px;padding:0 4px}'+
'.sp-bar{height:6px;background:#e3e8ef;border-radius:3px;margin-top:10px;overflow:hidden}.sp-bar i{display:block;height:100%;width:0;background:#295f99;transition:width .2s}'+
'.sp-warn{background:#fff8e1;border:1px solid #f0d27a;border-left:4px solid #e0a800;border-radius:3px;padding:9px 11px;font-size:13px;line-height:1.5;margin:4px 0 2px;color:#5d4500}html.dark .sp-warn{background:#2e2a1c;border-color:#6b5a26;color:#f0dca0}'+
'.sp-done{text-align:center;padding:18px 6px}.sp-done .big{font-size:34px}'+
'html.dark #sp-card{background:#1f252d;color:#e6e9ee}html.dark #sp-tabs{border-color:#3a434f}html.dark #sp-tabs button{background:#262d36;color:#9aa4b1}html.dark #sp-tabs button.on{background:#1f252d;color:#e6e9ee}'+
'html.dark .sp-b input[type=text],html.dark .sp-b select,html.dark .sp-b textarea{background:#161b21;color:#e6e9ee;border-color:#3a434f}html.dark .sp-b label,html.dark .sp-small,html.dark .sp-drop{color:#9aa4b1}html.dark .sp-drop{border-color:#3a434f}html.dark .sp-files li{border-color:#3a434f}'+
'html.dark .sp-cta{background:#1f252d;color:#7fa8d6;border-color:#7fa8d6}';

var ov,files=[];
function build(){
 var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
 ov=document.createElement('div');ov.id='sp-ov';ov.className='sp-hide';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 var opts=SUBJECTS.map(function(x){return '<option>'+esc(x)+'</option>'}).join('');
 ov.innerHTML='<div id=sp-card><div id=sp-head><div id=sp-logo>R</div><div><div class=t>Support PROGO</div><div class=s>Free practice exams, made better by students</div></div><button id=sp-x aria-label=Close>✕</button></div>'+
 '<div id=sp-tabs><button data-t=fb>💬 Feedback</button><button data-t=pp>📄 Send questions</button><button data-t=cf>☕ Coffee</button></div>'+
 // feedback
 '<div class=sp-b id=sp-fb><p>Got an idea for a feature, found something broken, or just want to say something? It comes straight to me.</p>'+
 '<label for=sp-fk>What is it about?</label><select id=sp-fk><option>Feature idea</option><option>Something isn\'t working</option><option>New subject request</option><option>Other</option></select>'+
 '<label for=sp-ft>Your message</label><textarea id=sp-ft maxlength=1500 placeholder="Write as much as you like…"></textarea>'+
 '<label for=sp-fc>Contact (optional)</label><input type=text id=sp-fc maxlength=100 placeholder="WhatsApp, Instagram or email, if you want a reply">'+
 '<button class=sp-btn id=sp-fs>Send</button><div class=sp-msg id=sp-fm></div></div>'+
 // send questions
 '<div class="sp-b sp-hide" id=sp-pp><p>Have practice questions or question lists? Send them and I\'ll turn them into a PROGO for everyone.</p>'+
 '<div class=sp-warn><b>Please only send:</b><br>• <b>Multiple-choice questions</b> (the kind where you pick answers)<br>• Questions that are <b>not AI-generated</b></div>'+
 '<label for=sp-ps>Subject</label><select id=sp-ps><option value="">Choose…</option>'+opts+'<option value=other>Other…</option></select>'+
 '<input type=text id=sp-po class=sp-hide maxlength=60 placeholder="Which subject?" style="margin-top:6px">'+
 '<label for=sp-pt>Which test? (optional)</label><input type=text id=sp-pt maxlength=80 placeholder="e.g. Credit test 2 or final exam">'+
 '<label>Files</label><div class=sp-drop id=sp-pd tabindex=0>Tap to choose files, or drop them here<br><span class=sp-small>PDF, photos, Word or PowerPoint · up to '+MAX_FILES+' files, '+MAX_MB+' MB each</span></div>'+
 '<input type=file id=sp-pf multiple accept=".pdf,.jpg,.jpeg,.png,.heic,.heif,.webp,.doc,.docx,.ppt,.pptx,.txt,image/*" class=sp-hide><ul class=sp-files id=sp-pl></ul>'+
 '<label for=sp-pn>Anything I should know? (optional)</label><input type=text id=sp-pn maxlength=300 placeholder="e.g. answers are highlighted in yellow">'+
 '<button class=sp-btn id=sp-pu disabled>Send questions</button><div class="sp-bar sp-hide" id=sp-pb><i></i></div><div class=sp-msg id=sp-pm></div></div>'+
 // coffee
 '<div class="sp-b sp-hide" id=sp-cf><p>PROGO is free to use. If it helped you pass something, you can buy me a coffee. It keeps me building new subjects. ☕</p>'+
 '<a class="sp-btn sp-coffee" href="'+COFFEE+'" target=_blank rel=noopener>☕ Buy me a coffee</a><p class=sp-small style="margin-top:10px;text-align:center">Opens Buy Me a Coffee in a new tab.</p></div>'+
 '</div>';
 document.body.appendChild(ov);
 var $=function(i){return document.getElementById(i)};
 ov.addEventListener('click',function(e){if(e.target===ov)close()});$('sp-x').onclick=close;
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.classList.contains('sp-hide'))close()});
 ov.querySelectorAll('#sp-tabs button').forEach(function(b){b.onclick=function(){tab(b.getAttribute('data-t'))}});

 // feedback
 $('sp-fs').onclick=async function(){var t=$('sp-ft').value.trim();$('sp-fm').className='sp-msg';
  if(t.length<3){$('sp-fm').textContent='Write a message first.';return}
  this.disabled=true;this.textContent='Sending…';
  var ok=await send('progo_feedback',{kind:$('sp-fk').value,message:t,contact:$('sp-fc').value.trim()||null,username:user()||null,page:location.pathname.slice(0,60)});
  this.disabled=false;this.textContent='Send';
  if(!ok){$('sp-fm').textContent='Could not send. Check your connection and try again.';return}
  done('sp-fb','💬','Thanks! Your message is on its way to me.')};

 // send questions
 $('sp-ps').onchange=function(){$('sp-po').classList.toggle('sp-hide',this.value!=='other');checkPP()};$('sp-po').oninput=checkPP;
 var drop=$('sp-pd'),pick=$('sp-pf');
 drop.onclick=function(){pick.click()};drop.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick.click()}};
 pick.onchange=function(){add(pick.files);pick.value=''};
 ['dragenter','dragover'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add('on')})});
 ['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove('on')})});
 drop.addEventListener('drop',function(e){add(e.dataTransfer.files)});
 $('sp-pu').onclick=upload;
}
function subj(){var v=document.getElementById('sp-ps').value;return v==='other'?document.getElementById('sp-po').value.trim():v}
function checkPP(){document.getElementById('sp-pu').disabled=!(subj()&&files.length)}
function add(list){var m=document.getElementById('sp-pm');m.className='sp-msg';m.textContent='';
 for(var i=0;i<list.length;i++){var f=list[i];
  if(files.length>=MAX_FILES){m.textContent='Up to '+MAX_FILES+' files at a time. Send the rest in a second go.';break}
  if(!TYPES.test(f.name)&&!/^image\//.test(f.type)){m.textContent='"'+f.name+'" isn\'t a PDF, photo, Word or PowerPoint file.';continue}
  if(f.size>MAX_MB*1048576){m.textContent='"'+f.name+'" is over '+MAX_MB+' MB.';continue}
  files.push(f)}
 list_()}
function list_(){var ul=document.getElementById('sp-pl');ul.innerHTML=files.map(function(f,i){return '<li><span>'+esc(f.name)+' · '+fmt(f.size)+'</span><button data-i='+i+' aria-label=Remove>✕</button></li>'}).join('');
 ul.querySelectorAll('button').forEach(function(b){b.onclick=function(){files.splice(+b.getAttribute('data-i'),1);list_()}});checkPP()}
async function upload(){
 var $=function(i){return document.getElementById(i)},btn=$('sp-pu'),bar=$('sp-pb'),m=$('sp-pm');m.className='sp-msg';m.textContent='';
 btn.disabled=true;btn.textContent='Sending…';bar.classList.remove('sp-hide');
 var id=Date.now().toString(36)+Math.random().toString(36).slice(2,7),sent=[],total=files.reduce(function(a,f){return a+f.size},0),doneB=0;
 for(var i=0;i<files.length;i++){var f=files[i],path=id+'/'+(i+1)+'-'+f.name.replace(/[^\w.\-]+/g,'_').slice(-80);
  var ok=await put(path,f,function(p){bar.firstChild.style.width=Math.round((doneB+p*f.size)/total*100)+'%'});
  if(!ok){m.textContent='Upload stopped at "'+f.name+'". Check your connection and try again.';btn.disabled=false;btn.textContent='Send questions';return}
  doneB+=f.size;sent.push(path)}
 await send('progo_papers',{subject:subj(),test:$('sp-pt').value.trim()||null,note:$('sp-pn').value.trim()||null,files:sent,file_count:sent.length,username:user()||null});
 files=[];done('sp-pp','📄','Thanks! Your '+(sent.length>1?sent.length+' files are':'file is')+' with me now. I\'ll add '+(sent.length>1?'them':'it')+' to PROGO as soon as I can.')}

/* server calls (mocked in the preview) */
async function send(table,row){
 if(MOCK){await new Promise(function(r){setTimeout(r,500)});console.log('[mock] '+table,row);return true}
 try{var r=await fetch(URL+'/rest/v1/'+table,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)});return r.ok}catch(e){return false}}
function put(path,file,prog){
 if(MOCK)return new Promise(function(res){var p=0,t=setInterval(function(){p+=.25;prog(Math.min(p,1));if(p>=1){clearInterval(t);res(true)}},150)});
 return new Promise(function(res){var x=new XMLHttpRequest();x.open('POST',URL+'/storage/v1/object/progo-papers/'+encodeURIComponent(path).replace(/%2F/g,'/'));
  x.setRequestHeader('apikey',KEY);x.setRequestHeader('Content-Type',mime(file));
  x.upload.onprogress=function(e){if(e.lengthComputable)prog(e.loaded/e.total)};x.onload=function(){res(x.status>=200&&x.status<300)};x.onerror=function(){res(false)};x.send(file)})}

function done(pane,icon,text){var p=document.getElementById(pane);p.dataset.done='1';
 p.innerHTML='<div class=sp-done><div class=big>'+icon+'</div><p>'+esc(text)+'</p><button class=sp-btn id=sp-again>Done</button></div>';
 document.getElementById('sp-again').onclick=close}
function tab(t){ov.querySelectorAll('#sp-tabs button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-t')===t)});
 ['fb','pp','cf'].forEach(function(k){document.getElementById('sp-'+k).classList.toggle('sp-hide',k!==t)})}
function open(t){if(!ov)build();
 // a finished form starts fresh next time
 if(document.querySelector('#sp-ov [data-done]')){ov.remove();ov=null;files=[];build()}
 ov.classList.remove('sp-hide');tab(t||'fb')}
function close(){if(ov)ov.classList.add('sp-hide')}

function start(){
 var spot=document.getElementById('progo-support');
 if(!spot){var w=document.querySelector('body > .w');if(!w)return;spot=document.createElement('div');spot.id='progo-support';w.appendChild(spot)}
 var b=document.createElement('button');b.className='sp-cta';b.textContent='Want to support PROGO?';b.onclick=function(){open('fb')};spot.appendChild(b);
 if(!ov)build()}
window.progoSupport=open;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
