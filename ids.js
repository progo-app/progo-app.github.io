/* PROGO permanent question IDs.
   Saved progress is keyed by position ("L1_0"). Each question also gets a permanent ID made from its text and options.
   The page remembers which permanent ID sat at each position. When the bank changes (questions added, removed,
   re-sorted or moved between topics), saved progress is moved to the questions' new positions automatically. */
(function(){
var KEYS=['srs','progo_exam','progo_miss','progo_x','progo_fix','progo_edit','progo_del'];
var IDRE=/^L[0-9A-Za-z]+_\d+$/;
function norm(t){t=String(t==null?'':t).toLowerCase();try{t=t.normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ')}catch(e){t=t.replace(/[^a-z0-9]+/g,' ')}return t.trim()}
function h32(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
function sid(q){var o=Array.isArray(q[1])?q[1].map(norm).sort():[];return h32(norm(q[0])+'|'+o.join('|'))}
/* layout string: "L1=a.b.c;L2=d.e" (topic order, then the permanent ID at each position) */
function layout(D){var seen={},parts=[];Object.keys(D).forEach(function(l){var ids=(D[l]||[]).map(function(q){var s=sid(q),n=seen[s]=(seen[s]||0)+1;return n>1?s+'~'+n:s});parts.push(l+'='+ids.join('.'))});return parts.join(';')}
function parse(str){var pos={};String(str||'').split(';').forEach(function(p){var i=p.indexOf('=');if(i<1)return;var l=p.slice(0,i),ids=p.slice(i+1);if(!ids)return;ids.split('.').forEach(function(s,j){pos[l+'_'+j]=s})});return pos}
function remapValue(v,map){
 if(typeof v==='string')return IDRE.test(v)?(map.hasOwnProperty(v)?map[v]:null):v;
 if(Array.isArray(v)){var a=[];v.forEach(function(x){var y=remapValue(x,map);if(y!==null)a.push(y)});return a}
 if(v&&typeof v==='object'){var o={};Object.keys(v).forEach(function(k){var nk=k;if(IDRE.test(k)){nk=map.hasOwnProperty(k)?map[k]:null;if(nk===null)return}o[nk]=remapValue(v[k],map)});return o}
 return v}
window.progoLayout=layout;
/* admin corrections for everyone (cached copy; sync.js refreshes it) */
var SIDS=typeof WeakMap!=='undefined'?new WeakMap():null;
function ovGet(P){try{var c=JSON.parse(localStorage.getItem('progo_ov:'+P.replace(/:$/,''))||'null');return c&&c.rows?c.rows:{}}catch(e){return{}}}
function markSids(D){var seen={};Object.keys(D).forEach(function(l){(D[l]||[]).forEach(function(q){var s=sid(q),n=seen[s]=(seen[s]||0)+1;if(SIDS)SIDS.set(q,n>1?s+'~'+n:s)})})}
window.progoSids=function(D){var seen={},out={};Object.keys(D).forEach(function(l){out[l]=(D[l]||[]).map(function(q){var s=sid(q),n=seen[s]=(seen[s]||0)+1;return n>1?s+'~'+n:s})});return out};
window.progoStmtKey=function(t){return 's:'+h32(norm(t))};
function ovDeletes(D,P){var ov=ovGet(P),any=false;markSids(D);if(!SIDS)return;Object.keys(D).forEach(function(l){var before=D[l].length;D[l]=D[l].filter(function(q){var r=ov[SIDS.get(q)];return !(r&&r.del)});if(D[l].length!==before)any=true})}
/* called just before the page builds ORIG: texts, options, answers, explanations, statement fixes */
window.progoOverApply=function(D,ST,P){try{var ov=ovGet(P);if(!Object.keys(ov).length)return;
 Object.keys(D).forEach(function(l){D[l].forEach(function(q){var r=SIDS&&ov[SIDS.get(q)];if(!r)return;
  if(typeof r.q==='string')q[0]=r.q;
  if(Array.isArray(r.o)&&Array.isArray(q[1])&&r.o.length===q[1].length&&typeof q[1][0]==='string')q[1]=r.o.slice();
  if(r.hasOwnProperty('a')&&typeof q[1][0]==='string')q[2]=Array.isArray(r.a)?r.a.slice():r.a;
  if(typeof r.e==='string')q[3]=r.e})});
 if(ST)ST.forEach(function(st){var r=ov[window.progoStmtKey(st[0])];if(!r)return;if(typeof r.t==='string')st[0]=r.t;if(typeof r.v==='boolean'||typeof r.v==='number')st[1]=r.v?1:0;if(typeof r.e==='string')st[2]=r.e});
}catch(e){}};
window.progoRemap=function(D,P){
 window.PROGO_APP=String(P).replace(/:$/,'');
 try{ovDeletes(D,P)}catch(e){}
 try{
  var cur=layout(D),LK=P+'progo_layout',stored=localStorage.getItem(LK);
  window.PROGO_POS2SID=parse(cur);
  if(stored===cur)return;
  var oldStr=stored||window.PROGO_LEGACY||'';
  if(!oldStr||oldStr===cur){localStorage.setItem(LK,cur);return}
  var oldPos=parse(oldStr),newPos=parse(cur),bySid={};Object.keys(newPos).forEach(function(p){bySid[newPos[p]]=p});
  var map={},moved=false;Object.keys(oldPos).forEach(function(p){var n=bySid.hasOwnProperty(oldPos[p])?bySid[oldPos[p]]:null;map[p]=n;if(n!==p)moved=true});
  if(moved){
   KEYS.forEach(function(k){var raw=localStorage.getItem(P+k);if(!raw)return;var v;try{v=JSON.parse(raw)}catch(e){return}if(v==null||typeof v!=='object')return;
    if(k==='progo_x'){var lost=(v.ids||[]).some(function(id){return !map[id]});if(lost){localStorage.setItem(P+k,'');return}}
    localStorage.setItem(P+k,JSON.stringify(remapValue(v,map)))});
  }
  localStorage.setItem(LK,cur);
 }catch(e){}
};
})();
