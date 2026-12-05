/* PROGO progress sync: one username + PIN keeps progress for every subject. */
(function(){
var URL='https://xfiqxgmlespbsjtixlwp.supabase.co',KEY='sb_publishable_UF8zB136KK_fF0F66xqjWQ_dKUuGtof';
var SKIP=/:(firstopen_sent|reported|progo_tab|sync_user)$/;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function mine(){var g={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),m=/^([a-z0-9]+):/.exec(k||'');if(!m||SKIP.test(k))continue;(g[m[1]]=g[m[1]]||{})[k]=localStorage.getItem(k)}return g}
function b64(u){var t='';for(var i=0;i<u.length;i+=8192)t+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(t)}
async function zip(s){var st=new Blob([new TextEncoder().encode(s)]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'Z:'+b64(new Uint8Array(await new Response(st).arrayBuffer()))}
async function unzip(c){if(c.indexOf('Z:')!==0)return c;var t=atob(c.slice(2)),u=Uint8Array.from(t,function(ch){return ch.charCodeAt(0)});return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
async function rpc(fn,o,say){if(navigator.onLine===false){say('You are offline. Try again when you have a connection.');return null}
 try{var r=await fetch(URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(o)});if(!r.ok){say('Could not reach the server. Try again later.');return null}return await r.json()}catch(e){say('Could not reach the server. Try again later.');return null}}
function mount(box){
 var u0='';try{u0=localStorage.getItem('progo_sync_user')||''}catch(e){}
 box.innerHTML='<h3 style="margin-top:0">Save your progress online</h3><p>Pick a username and a PIN and press <b>Save</b>. It saves your progress in <b>every subject</b> on this device. On another phone or computer, enter the same username and PIN and press <b>Load</b> to get all of it back.</p>'+
 '<div class=row style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><input id=psu placeholder="username (3-20 letters/numbers)" maxlength=20 autocomplete=username autocapitalize=off style="flex:1;min-width:150px;padding:8px;border:1px solid #ccc;border-radius:4px;font:inherit"><input id=psp type=password inputmode=numeric placeholder="PIN (4-12 digits)" maxlength=12 autocomplete=current-password style="width:150px;padding:8px;border:1px solid #ccc;border-radius:4px;font:inherit"></div>'+
 '<div class=row style="display:flex;gap:8px;flex-wrap:wrap"><button id=pss style="padding:8px 14px">Save progress</button><button id=psl style="padding:8px 14px">Load progress</button></div><div id=psm style="margin-top:8px"></div>';
 var $=function(i){return box.querySelector('#'+i)};$('psu').value=u0;
 function say(t,ok){$('psm').innerHTML='<div style="padding:8px 10px;border-radius:4px;border:1px solid '+(ok?'#d6e9c6':'#ddd')+';background:'+(ok?'#dff0d8':'#f6f6f6')+';color:'+(ok?'#3c763d':'#333')+'">'+esc(t)+'</div>'}
 function cred(){var u=$('psu').value.trim().toLowerCase(),p=$('psp').value.trim();if(!/^[a-z0-9_.-]{3,20}$/.test(u)){say('Username must be 3-20 letters, numbers, dots, dashes or underscores.');return null}if(!/^[0-9]{4,12}$/.test(p)){say('PIN must be 4-12 digits.');return null}return{u:u,p:p}}
 $('pss').onclick=async function(){var c=cred();if(!c)return;var g=mine(),names=Object.keys(g);if(!names.length)return say('There is no progress on this device yet. Study a few questions first.');say('Saving...');
  var items=[];for(var i=0;i<names.length;i++)items.push({app:names[i],data:await zip(JSON.stringify(g[names[i]]))});
  var r=await rpc('progo_sync_save_many',{u:c.u,p:c.p,items:items},say);if(!r)return;if(!r.ok)return say(r.msg);try{localStorage.setItem('progo_sync_user',c.u)}catch(e){}
  say('Saved '+names.length+' subject'+(names.length>1?'s':'')+' online as "'+c.u+'". Use the same username and PIN on another device and press Load.',1)};
 var armed=false;
 $('psl').onclick=async function(){var c=cred();if(!c)return;var have=Object.keys(mine()).length;
  if(have&&!armed){armed=true;setTimeout(function(){armed=false},6000);return say('Loading replaces the progress saved here for the subjects stored online. Press Load again to continue.')}
  armed=false;say('Loading...');var r=await rpc('progo_sync_load_all',{u:c.u,p:c.p},say);if(!r)return;if(!r.ok)return say(r.msg);
  if(!r.items||!r.items.length)return say('No saved progress for this username yet.');
  var n=0;try{for(var i=0;i<r.items.length;i++){var o=JSON.parse(await unzip(r.items[i].data));for(var k in o){if(/^[a-z0-9]+:/.test(k)&&!SKIP.test(k)&&typeof o[k]==='string')localStorage.setItem(k,o[k])}n++}}catch(e){return say('The saved data is damaged.')}
  try{localStorage.setItem('progo_sync_user',c.u)}catch(e){}
  say('Loaded '+n+' subject'+(n>1?'s':'')+' for "'+c.u+'". Reloading...',1);setTimeout(function(){location.reload()},900)};
}
var box=document.getElementById('progo-sync');if(box)mount(box);
})();
