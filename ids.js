/* PROGO permanent question IDs.
   Saved progress is keyed by position ("L1_0"). Each question also gets a permanent ID made from its text and options.
   The page remembers which permanent ID sat at each position. When the bank changes (questions added, removed,
   re-sorted or moved between topics), saved progress is moved to the questions' new positions automatically. */
(function(){
var KEYS=['srs','progo_exam','progo_x','progo_fix','progo_edit','progo_del'];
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
window.progoRemap=function(D,P){
 try{
  var cur=layout(D),LK=P+'progo_layout',stored=localStorage.getItem(LK);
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
