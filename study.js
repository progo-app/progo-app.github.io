/* PROGO study helpers, shared by every multiple-choice page. Loaded after the page's own script.
   The page declares pool, allIds, wsMM and skipA with "let", so they can be wrapped here.
   window.PROGO_TWINS: groups of permanent question IDs that ask the same thing with the same answer. */
(function(){
/* ---------- repeated questions: one card, the wordings take turns ---------- */
const pos={},G={};
for(const p in (window.PROGO_POS2SID||{}))pos[PROGO_POS2SID[p]]=p;
(window.PROGO_TWINS||[]).forEach(g=>{const ids=g.map(s=>pos[s]).filter(p=>p&&p in ORIG);if(ids.length>1)ids.forEach(p=>G[p]=ids)});
const groups=[...new Set(Object.values(G))];
let turn=J('turn',{}),raw=false,forced=null;
function collapse(ids){if(raw)return ids;const at={},out=[];
 ids.forEach(id=>{const g=G[id];if(!g)return out.push([id]);const k=g[0];if(at[k])at[k].push(id);else out.push(at[k]=[id])});
 return out.map(b=>b.length>1?b[(turn[G[b[0]][0]]||0)%b.length]:b[0])}
const has=(o,id)=>Object.prototype.hasOwnProperty.call(o,id);
function share(o,id){const g=G[id];if(g)g.forEach(t=>{if(t==id)return;if(has(o,id))o[t]=Object.assign({},o[id]);else delete o[t]})}
/* progress saved before the merge: every wording gets the most advanced state of its group */
function carry(o,rank){let ch=false;groups.forEach(g=>{let b=null;g.forEach(id=>{if(o[id]&&(!b||rank(o[id])>rank(o[b])))b=id});
 if(b&&g.some(id=>JSON.stringify(o[id])!=JSON.stringify(o[b]))){share(o,b);ch=true}});return ch}
const rankS=s=>(s.grad?1e9+(s.ivl||0)*1e4:(s.streak||s.step||0)*1e3)+(s.due||0)/1e13,rankE=e=>e.st*1e6+e.n;
/* only in memory: saving on opening would look like new progress to sync.js and could beat newer progress from another device */
carry(S,rankS);carry(E,rankE);
/* for the home page, which counts a repeated question once */
try{if(window.PROGO_APP)localStorage.setItem('progo_twins_'+PROGO_APP,JSON.stringify(groups))}catch(e){}

const allIds0=allIds,pool0=pool,wsMM0=wsMM;
let only=LS.get('only','0')=='1';
const known=id=>!!(S[id]&&S[id].grad);
allIds=l=>collapse(allIds0(l));
const chosen=()=>collapse(pool0());
pool=()=>forced?[forced]:raw||!only?chosen():chosen().filter(id=>!known(id));
wsMM=()=>collapse(wsMM0());
const exDraw0=exDraw;
exDraw=function(n,topics){let out=[];const seen={};for(let t=0;t<4&&out.length<n;t++)for(const id of exDraw0(n,topics)){const k=G[id]?G[id][0]:id;if(!seen[k]&&out.length<n){seen[k]=1;out.push(id)}}return out};
/* topic menu: show the counts without repeats */
[...sel.options].forEach(o=>{if(D[o.value])o.textContent=o.textContent.replace(/\(\d+\)$/,'('+allIds(o.value).length+')');
 else if(o.value=='MAIN')o.textContent=o.textContent.replace(/\(\d+\)$/,'('+mainL().reduce((s,l)=>s+allIds(l).length,0)+')')});

/* ---------- mistakes, today's count, exam date ---------- */
let miss=J('progo_miss',{}),plan=LS.get('plan','');
const saveMiss=()=>LS.set('progo_miss',JSON.stringify(miss));
const wrongs=id=>(G[id]||[id]).some(t=>miss[t]||(E[t]&&E[t].w>0));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>{const t=iso(new Date()),d=J('day',{});return d.d==t?d:{d:t,n:0,f:0}};
function count(fresh){const d=today();d.n++;if(fresh)d.f++;LS.set('day',JSON.stringify(d))}
const daysLeft=()=>Math.round((new Date(plan+'T12:00')-new Date(iso(new Date())+'T12:00'))/864e5);
function planText(){const d=today(),a=d.n?`Today: ${d.n} answered`:'';if(!plan)return a;
 const n=daysLeft();if(!(n>=0))return a;
 const when=n==0?'Exam today':n==1?'Exam tomorrow':`${n} days to your exam`,fresh=chosen().filter(id=>!S[id]).length;
 if(!fresh)return `${when} · you have seen every question here`;
 const goal=Math.ceil((fresh+d.f)/Math.max(1,n)),left=goal-d.f;
 return `${when} · ${left>0?`${left} new question${left>1?'s':''} to go today`:'today’s new questions are done ✓'}`}

/* ---------- page parts ---------- */
const bar=document.createElement('div');bar.className='wrap stbar';$('#card').before(bar);
bar.innerHTML=`<label><input type=checkbox id=onlyb> Only questions I have not got fully right yet</label>${groups.length?'<label><input type=checkbox id=repb> Most repeated questions first</label>':''}<span id=plt></span>`;
$('#onlyb').checked=only;$('#onlyb').onchange=e=>{only=e.target.checked;LS.set('only',only?'1':'0');next()};
let rep=LS.get('rep','0')=='1';if($('#repb')){$('#repb').checked=rep;$('#repb').onchange=e=>{rep=e.target.checked;LS.set('rep',rep?'1':'0');next()}}
const times=id=>G[id]?G[id].length:1,pgFresh0=pgFresh;
pgFresh=function(f,p){if(rep&&f.length){const m=Math.max(...f.map(times));f=f.filter(id=>times(id)==m)}return pgFresh0(f,p)};
const prog=document.createElement('div');prog.className='wrap';prog.innerHTML='<details class=panel id=prog><summary></summary><div id=progb></div></details>';
$('#card').after(prog);$('#prog').ontoggle=progDraw;
const mk=(id,t,title,f,c)=>{const b=document.createElement('button');b.id=id;b.textContent=t;b.title=title;b.onclick=f;if(c)b.className=c;$('#nx').before(b);return b};
mk('ud','↶ Undo last answer','Take back your last answer (key: U)',()=>undo());
mk('gs','I guessed','You were right by luck: ask it again soon (key: G)',()=>again(0),'qa');
mk('ez','Too easy','You know this one well: not again for days (key: E)',()=>again(1),'qa');
const narrow=()=>innerWidth<=700;

function progDraw(){const all=chosen(),d=all.filter(known).length,l=all.filter(id=>S[id]&&!S[id].grad).length,n=all.length||1;
 $('#prog summary').textContent=`Your progress: ${d} of ${all.length} done`;
 if(!$('#prog').open)return;
 const rows=Object.keys(D).map(t=>{const ids=allIds(t),w=WS[t]||[];return{t,n:ids.length,s:ids.filter(id=>S[id]).length,d:ids.filter(known).length,p:w.length?Math.round(100*w.reduce((a,x)=>a+x,0)/w.length):null}}).filter(r=>r.n)
  .sort((a,b)=>(a.p==null)-(b.p==null)||a.p-b.p);
 const gone=all.length<pool0().length||groups.length;
 $('#progb').innerHTML=`<div class=pgb><i class=d style="width:${100*d/n}%"></i><i class=l style="width:${100*l/n}%"></i></div>
 <p class=sub>${d} done · ${l} still learning · ${all.length-d-l} not seen yet${gone&&groups.length?'. Questions that ask the same thing count once.':''}</p>
 <div class=row><b>My exam is on</b><input type=date id=pld value="${plan}" min="${iso(new Date())}">${plan?'<button id=plx>Clear</button>':''}</div>
 <p class=sub>${plan&&daysLeft()>=0?esc(planText())+'.':'Set the date and PROGO tells you how many new questions to do each day, for the topics you have chosen.'}</p>
 <p style="margin:12px 0 2px"><b>Topics, weakest first</b></p>${rows.map(r=>`<div class=wsr><span class=wsl>${r.t} – ${esc(T[r.t])}<small>${r.s} of ${r.n} seen · ${r.d} done</small></span>${r.p==null?'':`<span class=wsb><span style="width:${Math.max(r.p,2)}%" class="${r.p>=60?'ok':'lo'}"></span></span>`}<b class=wsp>${r.p==null?'':r.p+'%'}</b><button data-t="${r.t}">Study</button></div>`).join('')}
 ${sel.value!='ALL'?'<div class=row><button data-t=ALL>Study all topics</button></div>':''}<p class=sub style="margin-top:8px">The percentage is your last 30 answers in that topic, from Study and Exam.</p>`;
 $('#pld').onchange=e=>{plan=e.target.value;LS.set('plan',plan);progDraw();planDraw()};
 if($('#plx'))$('#plx').onclick=()=>{plan='';LS.set('plan','');progDraw();planDraw()};
 $('#progb').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sel.value=b.dataset.t;LS.set('srs_l',sel.value);next();scrollTo({top:0,behavior:'smooth'})})}
function planDraw(){$('#plt').textContent=planText()}

/* ---------- undo, I guessed, Too easy ---------- */
let snap=null,hist=[];
const copy=o=>o==null?null:JSON.parse(JSON.stringify(o));
function take(id){const l=id.split('_')[0],k=G[id]?G[id][0]:null;return{id,l,s:copy(S[id]),ws:copy(WS[l]),k,turn:k?turn[k]||0:0,day:LS.get('day','{}'),miss:miss[id]||0}}
function paint(){const q=mode=='quick'&&answered&&snap&&cur==snap.id&&wasOk;$('#gs').style.display=$('#ez').style.display=q?'inline-block':'none';
 $('#ud').disabled=!(answered&&snap)&&!hist.length;$('#ud').textContent=narrow()?'↶ Undo':'↶ Undo last answer';planDraw();progDraw()}
let wasOk=false;
const next0=next;
next=function(){raw=false;if(answered&&snap&&!forced){hist.push(snap);if(hist.length>30)hist.shift()}
 const moved=answered;wasOk=false;next0();
 if(only&&!cur&&!pool().length&&chosen().length)$('#card').innerHTML='<div class=panel><b>You have got every question here right.</b><p>Untick the box above to go over them again, or choose other topics.</p></div>';
 snap=cur?take(cur):null;paint();
 if(cur&&times(cur)>1){const m=document.querySelector('#card .mark span[class]');if(m)m.insertAdjacentHTML('afterend',` <span class=tw>${times(cur)} versions of this question</span>`)}
 if(moved&&$('#card').getBoundingClientRect().top<0)$('#card').scrollIntoView({block:'start'})};
/* one-answer pages answer with pick(option), tick-box and Yes/No pages with check() */
const ticks=typeof pick!='function',pick0=ticks?check:pick;
const answer=function(i){if(answered||!cur||(!ticks&&i==null))return;const id=cur;pick0(i);if(!answered)return;
 wasOk=!!document.querySelector('#card .res.g');
 if(!wasOk){miss[id]=(miss[id]||0)+1;saveMiss()}
 count(!snap.s);if(snap.k){turn[snap.k]=(turn[snap.k]||0)+1;LS.set('turn',JSON.stringify(turn))}
 if(mode=='quick'){share(S,id);save()}
 paint();
 if(narrow()){const b=document.querySelector('#card .panel').getBoundingClientRect().bottom+$('#studyFoot').offsetHeight+10-innerHeight,top=$('#card').getBoundingClientRect().top;if(b>0&&top>0)scrollBy({top:Math.min(b,top),behavior:'smooth'})}};
if(ticks)check=answer;else pick=answer;
rate=function(r){if(!answered||mode!='anki')return;const id=cur;S[id]=anki(S[id],r);share(S,id);save();next()};
function again(easy){if(!answered||mode!='quick'||!wasOk)return;S[cur]=easy?anki(snap.s,3):quick(snap.s,false);share(S,cur);save();next()}
function undo(){const h=answered&&snap?snap:hist.pop();if(!h||isDel(h.id))return;
 if(h.s)S[h.id]=h.s;else delete S[h.id];share(S,h.id);save();
 if(h.ws)WS[h.l]=h.ws;else delete WS[h.l];LS.set('progo_ws',JSON.stringify(WS));
 if(h.k){turn[h.k]=h.turn;LS.set('turn',JSON.stringify(turn))}
 if(h.miss)miss[h.id]=h.miss;else delete miss[h.id];saveMiss();LS.set('day',h.day);
 answered=false;next();const st=$('#stats').innerHTML;
 forced=h.id;next();forced=null;$('#stats').innerHTML=st;snap=take(h.id);paint()}
const resetAll0=resetAll;
resetAll=function(){raw=true;resetAll0();if(raw){raw=false;return}hist=[];paint()};
/* questions to see again first in Study */
function studyThese(ids){if(!ids.length)return;ids.forEach((id,i)=>{S[id]=Object.assign(quick(S[id],false),{due:i+1});share(S,id)});save();hist=[];
 const ls=new Set(ids.map(id=>id.split('_')[0])),v=sel.value;
 const inside=v=='ALL'||(ls.size==1&&ls.has(v))||(v=='CUSTOM'&&[...ls].every(l=>srsTopics.includes(l)))||(v=='MAIN'&&[...ls].every(l=>!l.startsWith('LX')));
 if(!inside){sel.value='ALL';LS.set('srs_l','ALL')}
 answered=false;tab('study');scrollTo(0,0)}

/* ---------- exam ---------- */
const exFinish0=exFinish;
exFinish=function(t){const was=X&&X.done;exFinish0(t);if(!X||was||!X.done)return;
 X.res.forEach(r=>{if(r.touched===undefined?r.a===undefined:!r.touched)return;if(!r.ok)miss[r.id]=(miss[r.id]||0)+1;share(E,r.id);count(!S[r.id]&&E[r.id].n==1)});saveMiss();saveE();exResults()};
const exResults0=exResults;
exResults=function(){exResults0();const w=X.res.filter(r=>!r.ok).map(r=>r.id),row=document.querySelector('#examView .row');if(!w.length||!row)return;
 const b=document.createElement('button');b.id='exst';b.textContent=`Practise the ${w.length} question${w.length>1?'s':''} you missed`;b.onclick=()=>{X=null;studyThese(w)};row.appendChild(b)};

/* ---------- answers ---------- */
const af=document.createElement('select');af.id='aflt';af.innerHTML='<option value="">All questions</option><option value=w>Ones I got wrong</option>';af.setAttribute('aria-label','Which questions to show');$('#alec').after(af);
af.onchange=()=>ansRender();
skipA=id=>(af.value=='w'&&!wrongs(id))||(!!G[id]&&!$('#asrch').value.trim()&&!showDel&&G[id].find(t=>!isDel(t)&&(alec.value=='ALL'||t.startsWith(alec.value+'_')))!=id);
const ansRender0=ansRender;
ansRender=function(){ansRender0();if(af.value!='w'||showDel)return;
 const ids=collapse(Object.keys(ORIG).filter(id=>!isDel(id)&&(alec.value=='ALL'||id.startsWith(alec.value+'_'))&&wrongs(id)));
 const d=document.createElement('div');d.className='row';d.style.margin='0 0 10px';
 if(ids.length){d.innerHTML=`<button class=primary>Practise these ${ids.length} in Study</button>`;d.firstChild.onclick=()=>studyThese(ids)}
 else{$('#ansView').innerHTML='<div class=panel>No mistakes here yet. Questions you get wrong in Study or Exam will be listed here.</div>';return}
 $('#ansView').prepend(d)};

/* ---------- tabs, keys, guide ---------- */
const tab0=tab;tab=function(t){tab0(t);document.body.classList.toggle('st',t=='study')};
document.addEventListener('keydown',e=>{if(tabNow!='study'||fixId!==null||e.ctrlKey||e.metaKey||e.altKey||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;
 const k=e.key.toLowerCase();if(k=='u')undo();else if(k=='g')again(0);else if(k=='e')again(1)});
const gp=document.createElement('div');gp.className='panel';
gp.innerHTML=`<h3>Save time</h3><ul>${groups.length?'<li><b>No repeats.</b> Questions that ask the same thing with the same answer count as one. If there is more than one wording, they take turns, so you learn the answer and not the sentence. Tick <b>Most repeated questions first</b> to start with those.</li>':''}
<li><b>Exam date.</b> Under the question in Study, open <b>Your progress</b> and set your exam date. PROGO then tells you how many new questions to do each day.</li>
<li><b>Weakest first.</b> Your progress also lists your topics, weakest first, with a <b>Study</b> button for each.</li>
<li><b>Only questions I have not got fully right yet.</b> Tick this above the question to skip everything you already know, for example the night before.</li>
<li><b>I guessed</b> and <b>Too easy</b> show up in Quick when you are right. The first brings the question back soon, the second leaves you alone with it for days.</li>
<li><b>Undo last answer</b> takes back a slip of the finger.</li>
<li><b>Your mistakes.</b> After an exam, send what you missed to Study with one tap. In Answers, choose <b>Ones I got wrong</b> to read through them.</li>
<li><b>Keys:</b> ${ticks?'':'1–5 pick an answer, Enter goes on, '}U undo, G I guessed, E Too easy.</li></ul>`;
{const ps=document.querySelectorAll('#guideView>.panel');ps[1].after(gp)}
tab(tabNow);
})();
