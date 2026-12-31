/* PROGO permanent question IDs.
   Saved progress is keyed by position ("L1_0"). Each question also gets a permanent ID made from its text and options.
   The page remembers which permanent ID sat at each position. When the bank changes (questions added, removed,
   re-sorted or moved between topics), saved progress is moved to the questions' new positions automatically. */
(function(){
var KEYS=['srs','progo_exam','progo_miss','progo_x','progo_fix','progo_edit','progo_del'];
var IDRE=/^L[0-9A-Za-z]+_\d+$/;
function norm(t){t=String(t==null?'':t).toLowerCase();try{t=t.normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu,' ')}catch(e){t=t.replace(/[^a-z0-9]+/g,' ')}return t.trim()}
function h32(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
/* questions whose wording was repaired keep their first ID, so saved progress stays (new hash: first ID) */
var KEEP={"hv2gwc":"t8s2m4","145qyro":"1t31y21","obwojm":"1xya3c1","1ark5xb":"94q8rx","18pie9q":"1nkix96","e0zjmn":"1axqaf4","ykev4e":"972an7","bjymed":"lrwam5","1igdo5l":"1qsue4h","1j44mq6":"q2pxej","1eyp5o4":"ld19xw","1slr9rs":"6yz9kw","lro2ub":"3csifm","atpndi":"q62nv4","aarjs6":"haez1a","y9usfw":"1wljeva","1339vf3":"1p2bk8r","ih3748":"1svjqnd","v1gwai":"s10mo3","umpxqz":"8f1upp","5ev61y":"irtkkd","1ynsum1":"144kzp1","1woiw8g":"10umu0v","c4d15j":"1t5boak","9ee090":"7dzqc5","gp0aab":"16ddliq","18pfd3v":"tqywc1","1ymq4e5":"10w8sh","lc5bcd":"izxrv7","14eyu7w":"o0qub4","1tefzec":"cr60wx","1ke9m9d":"xapsmp","8fvfbm":"107jaig","1uqptsc":"zckmu5","oo7vnr":"lzvy69","6m2sab":"zopxcw","2by5rm":"1nlqlma","nz3kkw":"10mgyhg","1iweou":"2kgsm7","1gs2zeu":"yo6olb","qf2x46":"skn1vj","fdutky":"znim68","1vwaul1":"1jr8tcu","1ic8in9":"i29y07","8qjzp9":"irlvg3","2toqfa":"56oaqe","uv515s":"1eismma","t1bcw3":"zx631z","cavfji":"17b0ffi","rgkip4":"1shbjfy","1j9833e":"1w1ru3t","n795lm":"1ivgiox","o1f1uz":"1jfzw0s","1x938sv":"pvzyeh","1vy449":"14urzxw","19x58dl":"j04xvb","1ggr6l2":"214xwe","z1q3xh":"xp5qto","1qjivs9":"64c57d","ccq0eq":"1uhmeve","1rz5kwg":"zq27m5","1j56hch":"am2332","1h7o7gl":"16etf0n","1uo8xg8":"1oko95w","5jtl91":"v4lrma","uo89ox":"1lqq49e","1fu43b9":"bwsnb9","1sa8vwk":"1eqpcm5","1udr38x":"1unqoxw","1bhekri":"1cb38ha","5805ev":"11q4g6n","154tw0i":"1a948f1","g068je":"1cnayu7","zwdexq":"1zgasq","gqge34":"1gooce6","18fjifm":"1s7y2vc","coj7yt":"gjh7u4","10m0nn6":"15f6iln","1x1enoo":"utc8c","1mpc69y":"1wccx9h","rlcc18":"3spp81","1lyldoe":"1p57ckr","1fj4s5i":"ymi5v1","1d9jk2u":"muv73s","x2ky2l":"i84hjn","10a5jih":"155t80c","9p8rhv":"tcnsin","p2xokl":"no1sik","14ada0i":"1ukfjae","1px4sk4":"1euucll","nmszev":"1squ2jv","y33p1p":"1rsosdh","3nxs72":"vhrvbl","1ur3itj":"1lo48qj","19qr11k":"lzpvbg","yj05z9":"fmjdzz","1o54skx":"afx6ft","1m2htgd":"etlttq","yss4xo":"1pdm42","10cgre1":"ot1qhu","xibqlj":"1o4k5ad","27bcme":"5godxc","15q32o":"6nglxn","6w27s3":"17oskim","197pmap":"j6l3u","rew8tf":"efk2x1","1izucjq":"5aegw1","1qba68f":"1bg82eo","xcugid":"1knde4h","qbb5es":"8o3p3a","1ge8azm":"13y012r","rpw630":"kvhz0","wwyfhb":"ihmfbp","qh6vpk":"1jwzm03","1akcru3":"1wd6hsk","wtwy5v":"1q0z52m","k54hcx":"14pe7js","of2xcr":"1s04d16","17az0tt":"xa340f","1dxyjjf":"c5oqzh","13twhrd":"4zlvvi","sfcvn5":"1bsdgph","n427ms":"rq18ye","1e10wqb":"15245c5","127t39q":"gjr87d","1h0dosr":"1tcp1jv","srofc8":"gvyqia","m3tcyt":"1xdhi8s","r5ettm":"a4cefn","j91z4b":"nb0mv9","nlqkil":"1k9p6cc","1yy33xr":"8oyptl","v06cjb":"1eadwrv","1114sas":"17bs2ou","15mr4j6":"18d85s1","11zamc7":"68ytyd","itcv1j":"dcd5lg","trk8q9":"1m3okrd","14ll10e":"1s11gca","1c0y4h":"1ti77aa","iowgfu":"1i8uokq","1v3slhl":"p8fimh","imbyh5":"sfh0a6","5scfiy":"1j6w48n","ahmqsu":"jz2fsx","1wzw95s":"1j6s7pq","15t0ntb":"17yrbw2","jonr3b":"cytag8","1yo30wq":"10q2n6w","1tc2t3":"hd9p7l","1ngvpsb":"8okmio","qvrpxl":"rjaec2","14jok63":"1yglfae","816oi8":"1qmyega","vukonq":"ddqdk","jxiiie":"s0c15q","1iiiqpy":"l7vlbh","lqc70c":"8okmio","190p3zb":"161su8c","s25291":"1b7kza2","mvbn4s":"1jwdyib","xczwbb":"wed6qo","df7mzc":"ky9zx9","1k8n05s":"1ykdsx0","goksag":"1ws6r0q","1fyue17":"uss1pv","swi9z6":"15igf7p","gynzrb":"1520smv","tyrwin":"x2ux8m","1iwxoyd":"1l73vj5","kmqrhd":"m1mgjg","1p39z0q":"1fusprw","k4y87t":"kfgznm","1y5qi9e":"m34sot","nypx31":"1xohsne","e5gb4":"rnn09k","1812yc9":"1sclsiq","18ey6oo":"vow59l","o39jnm":"1jw7kh0","ftp8e9":"19fmq7d","1v91i4":"1p3vwa7","1k2xq8q":"1dkzgry","1vutreh":"1c3eg17","ppbejv":"1w5wp5g","rqeslb":"1kkv695","1dv1tke":"knb5xu","vmy54h":"16b3cos","7k5er0":"198khiv","ee243o":"196105r","1ltet8v":"14p754u","15iwpsc":"9fnpgm","1yjztng":"5g0rfy","8wpap9":"148m7ie","n7d4y9":"19ntdwb","4u93t0":"1ivw33c","1c66ssd":"vudp7l","erfw34":"1ubh58o","1k94rd4":"3fi60","1angbh6":"ik47rm","1u9v97l":"15s0l7g","m5b32o":"1nt5v7a","1ij82jm":"1ulyj4c","gz4d2d":"1fwy15","ef3vb1":"r3lyb5","16evccl":"1jhawlp","93504g":"avlj7t","n1h879":"1xmamnz","p8pyxm":"1ee3ndp","58x6nt":"f4vxvn","1dyotpq":"1axt3lj","142598d":"33i0j9","1ic9ycb":"1xl2lac","myl5lu":"1papcvy","1zlfw9":"1kv3f2d","1706kv6":"9l9yoc","np6amq":"s8nore","8ca72o":"oj99br","1tgvpj1":"1yhdpmt","um5bsf":"xemam8","fdk1bx":"locaj4","skcrzv":"xoamy4","1eot0qb":"iuaxzm","kn8n9i":"pwhb3g","j8iqt1":"1ubza0g","1o9v0z2":"1pqy52m","1r1wgss":"1gn5rh0","1k99arw":"1g3cib7","sist7p":"2byun","1wb6fa4":"8x02py","1bdze7z":"y6cvws","16ui39x":"1x2zraw","kyrbal":"1iti1qt","jubjw1":"zitepo","vzc4u1":"u7ez09","z596cg":"fjxue8","1mpdnlm":"pc7koz","19qui6":"16d3d1g","17f0b6c":"68ea6","ycipff":"pk2n5v","tpab2b":"13xl5av","x033p3":"sz95yu","1y1zfxi":"z2qhxo","qugq27":"91ouml","npqlqz":"1274w3p","8id48i":"1jpultm","1ex3kdp":"m4l30z","1ii723y":"cqhity","skxpwe":"bzgmai","r2prye":"k143nu","15hshhq":"1se0l66","1l5cov6":"ztswai","xrroj2":"dzk21h","gecy42":"gy5o0b","982nup":"nie8gs","1399tk1":"1qpg8f1","z1dyzr":"1y3v6du","1hswaag":"1n5zevi","1fuzsk":"dx5bz2","c4evhi":"pwriii","1yoj541":"1gz32yf","lbv7tm":"1mepy0y","bxxj4e":"d5zqi0","qk76g3":"20whfl","2vg9kd":"q1b5ex","1sri0uw":"vkbguv","o5u23k":"1uq2gtj","aum0rj":"18ja6hf","7fi1wz":"576jz3","1vbknzn":"17q497c","2v9d9":"csspmj","4mhpjj":"2d2nan","zt4qim":"8vtvfi","ipsiab":"1cttjue","nnm9p4":"1ctd887","1snbtbm":"zywpr2","cb33fz":"1vmz20t","1laeypb":"kqgqy1","13cr1m7":"1jl3c2h","ljxf9t":"128skjm","bucvu4":"gobzro","kqoxkm":"16l0vc3","13h8eve":"4nhmh6","aqzpqc":"4u8iuj","1dwp4fe":"tidr74","3qz97d":"10plexh","5od7et":"12n6tp0","wkgi8p":"v4q7kv","5cxa66":"1207oip","1xtxjkg":"1kelt6z","1u5nvhc":"h1xfnl","2z0pg8":"gumb4w","177m0fo":"1kmu9kj","1dengbr":"adsm4r","n2pxpk":"1ban030","13yzfg4":"8y9nwh","ldq4kz":"p34grp"};
function sid(q){var o=Array.isArray(q[1])?q[1].map(norm).sort():[],h=h32(norm(q[0])+'|'+o.join('|'));return KEEP.hasOwnProperty(h)?KEEP[h]:h}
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
