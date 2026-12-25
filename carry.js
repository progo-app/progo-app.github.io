/* Home page: "Carry on" box with the subjects used last, what is due and the days left to the exam. Needs PROGO_PREFIX (folder -> storage name) from updates.js. */
(function(){
function g(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function info(app){var s=g(app+':srs',{})||{},first={},k={},now=Date.now(),due=0,seen=0;(g('progo_twins_'+app,[])||[]).forEach(function(t){t.forEach(function(i){first[i]=t[0]})});
 Object.keys(s).forEach(function(i){if(!s[i])return;var f=first[i]||i;(k[f]=k[f]||[]).push(s[i].due)});
 Object.keys(k).forEach(function(f){seen++;if(Math.max.apply(null,k[f])<=now)due++});
 var p='';try{p=localStorage.getItem(app+':plan')||''}catch(e){}p=p.replace(/"/g,'');var n=null;if(/^\d{4}-\d\d-\d\d$/.test(p)){var t=new Date();t.setHours(12,0,0,0);n=Math.round((new Date(p+'T12:00')-t)/864e5)}
 return{due:due,seen:seen,left:n}}
function render(){var old=document.getElementById('co');if(old)old.remove();var P=window.PROGO_PREFIX||{},use=g('hub:use',{}),last=g('hub:last',{}),l=[];
 document.querySelectorAll('details.sub a.c[href]').forEach(function(a){var f=a.getAttribute('href').replace(/\/$/,''),app=P[f];if(!app)return;var i=info(app);if(!i.seen)return;var d=(use[f]||[]).slice(-1)[0];l.push({f:f,t:a.querySelector('b').firstChild.textContent,at:last[f]||(d?+new Date(d):0),i:i})});
 l.sort(function(a,b){return b.at-a.at});l=l.slice(0,3);if(!l.length)return;
 var d=document.createElement('div');d.id='co';d.innerHTML='<style>#co{margin:0 0 14px}#co h2{font-size:16px;margin:4px 2px 8px;color:#295f99}#co a{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #c5d3e3;border-radius:12px;padding:12px 14px;margin:0 0 8px;text-decoration:none;color:inherit}#co a:first-of-type{border:2px solid #295f99}#co b{display:block;color:#295f99;font-size:15px;line-height:1.3}#co small{color:#666;font-size:13.5px}#co em{margin-left:auto;font-style:normal;font-weight:bold;color:#fff;background:#295f99;border-radius:8px;padding:8px 14px;font-size:14px;white-space:nowrap}</style><h2>Carry on</h2>'+
 l.map(function(x){var i=x.i,s=[i.due?i.due+' to review now':'Nothing to review yet'];if(i.left===0)s.push('exam today');else if(i.left===1)s.push('exam tomorrow');else if(i.left>1)s.push(i.left+' days to your exam');return '<a class=c2 href="'+esc(x.f)+'/"><span><b>'+esc(x.t)+'</b><small>'+esc(s.join(' · '))+'</small></span><em>Study</em></a>'}).join('');
 var w=document.querySelector('body > .w');w.insertBefore(d,w.firstChild);
 d.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var f=a.getAttribute('href').replace(/\/$/,'');if(window.progoNoteUse)progoNoteUse(f);stamp(f)})}
function stamp(f){var l=g('hub:last',{});l[f]=Date.now();try{localStorage.setItem('hub:last',JSON.stringify(l));var k=(window.PROGO_PREFIX||{})[f];if(k)localStorage.setItem(k+':progo_tab','study')}catch(e){}}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.c[href]');if(!a)return;var l=g('hub:last',{});l[a.getAttribute('href').replace(/\/$/,'')]=Date.now();try{localStorage.setItem('hub:last',JSON.stringify(l))}catch(e){}},true);
window.progoCarry_=render;if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
