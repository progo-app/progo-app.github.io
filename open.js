/* PROGO open questions: shared page code. srs.js comes first, then the page. Each subject folder has its own data.js (settings, papers, questions, guide). */
/* PROGO study modes for open-question pages: Quick, Anki (the score only recommends a button) and progress per topic.
   One copy for the task.js and w.js pages; the Biochemistry and Medical Chemistry page script (paper.js) has the same rules built in.
   Everything is saved per question id, so questions can be added, reworded or moved. Never give an old id to another question.
   o: S store, H() latest scores {id:{p: share 0-1}}, esc, nf, T topic names, TK topic keys, topic(id), max(id) points, ids() questions in the current choice,
   all() questions that count in the progress, cur() id on show, score(id) its points, key(id) its mark scheme, guess(id,a), keep(m,id) a typed score or null,
   pass % or null, need questions before the estimate, weight 1 = topics count by their points, est() own estimate, unit 'question', btn(topic) extra button,
   grid steps in one point (4 = quarters), tn what topics are called,
   rank() optional: null or id => number, new questions with the highest number come first */
window.PROGO_SRS=o=>{
const MIN=6e4,DAY=864e5,OK=.75,{S,esc,nf}=o,$=s=>document.querySelector(s),RN=['Again','Hard','Good','Easy'],u=o.unit||'question';
const base=s=>Object.assign({grad:false,step:0,ivl:1,ease:2.5,lapses:0},s||{}),mode=()=>S.get('srs_mode','quick'),skipped=new Set;let tm=0;
/* Quick: three quarters of the points is done until tomorrow, less comes back in 6 minutes */
function quick(s0,f,now=Date.now()){const s=base(s0);if(f>=OK){s.ivl=s.grad?Math.round(s.ivl*2.5):1;s.grad=true;s.due=now+s.ivl*DAY}else{s.grad=false;s.step=0;s.due=now+6*MIN}return s}
/* Anki: same gaps as on the multiple-choice pages */
function anki(s0,r,now=Date.now()){const s=base(s0);
 if(!s.grad){if(r==0){s.step=0;s.due=now+MIN}else if(r==1)s.due=now+(s.step==0?6:10)*MIN;else if(r==2){if(s.step==0){s.step=1;s.due=now+10*MIN}else{s.grad=true;s.ivl=1;s.due=now+DAY}}else{s.grad=true;s.ivl=4;s.due=now+4*DAY}}
 else if(r==0){s.grad=false;s.step=1;s.lapses++;s.ease=Math.max(1.3,s.ease-.2);s.ivl=1;s.due=now+10*MIN}
 else{s.ivl=Math.max(s.ivl+1,Math.round(s.ivl*(r==1?1.2:r==2?s.ease:s.ease*1.3)));if(r==1)s.ease=Math.max(1.3,s.ease-.15);if(r==3)s.ease+=.15;s.due=now+s.ivl*DAY}
 return s}
/* under half Again, half Hard, three quarters Good, all points Easy; one point is too little to call Easy */
const rec=(f,mx)=>f>=1-1e-9?(mx<=1?2:3):f>=.75?2:f>=.5?1:0;
const fmt=ms=>{const m=Math.round(ms/MIN);if(m<60)return Math.max(1,m)+' min';const h=ms/36e5;if(h<24)return Math.round(h)+' h';const d=Math.round(ms/DAY);return d<30?d+(d==1?' day':' days'):(d/30).toFixed(1).replace('.0','')+' months'};
let SR=S.get('srs',null);const save=()=>S.set('srs',SR);
if(!SR){SR={};const H=o.H();for(const i in H)SR[i]=quick(null,H[i].p,H[i].t);save()}
/* due first, then a new one from the topic with the smallest share seen; skipped ones wait until nothing else is left */
function pick(not){const now=Date.now(),p=o.ids(),rk=o.rank&&o.rank(),go=c=>{const due=p.filter(i=>c(i)&&SR[i]&&SR[i].due<=now).sort((a,b)=>SR[a].due-SR[b].due);if(due.length)return due[0];
  const g={};for(const i of p){const t=o.topic(i),x=g[t]=g[t]||[0,0,[]];x[1]++;if(SR[i])x[0]++;else if(c(i))x[2].push(i)}if(rk){let m=-1/0;for(const x of Object.values(g))for(const i of x[2])m=Math.max(m,rk(i));for(const x of Object.values(g))x[2]=x[2].filter(i=>rk(i)==m)}const f=Object.values(g).filter(x=>x[2].length).sort((a,b)=>a[0]/a[1]-b[0]/b[1]||Math.random()-.5)[0];return f&&f[2][Math.floor(Math.random()*f[2].length)]};
 return go(i=>i!=not&&!skipped.has(i))||(skipped.clear(),go(i=>i!=not))||go(()=>1)||null}
function bar(){const n=o.ids(),now=Date.now(),c=f=>n.filter(f).length,md=mode();
 return `<div class=sr-md><div class=sr-seg role=group aria-label="When questions come back"><button data-sm=quick aria-pressed=${md=='quick'}>Quick</button><button data-sm=anki aria-pressed=${md=='anki'}>Anki</button></div><button class=sr-inf id=srh aria-expanded=false aria-label="How Quick and Anki work">?</button><span class=sr-sts><b class=sr-1>New ${c(i=>!SR[i])}</b><b class=sr-2>Learning ${c(i=>SR[i]&&!SR[i].grad)}</b><b class=sr-3>Due ${c(i=>SR[i]&&SR[i].due<=now)}</b><b class=sr-4>Done ${c(i=>SR[i]&&SR[i].grad&&SR[i].due>now)}</b></span></div><p class="s sr-hint" id=srt hidden><b>Quick:</b> three quarters of the points or more is done until tomorrow, less comes back in 6 minutes. <b>Anki:</b> you choose Again, Hard, Good or Easy. Your score only recommends one, and the time on each button shows when the ${u} comes back.</p>`}
const soon=()=>o.ids().filter(i=>SR[i]).sort((a,b)=>SR[a].due-SR[b].due)[0];
const none=()=>{const i=soon();return i?`<div class=panel><b>Nothing due right now.</b><p>Next ${u} due in ${fmt(Math.max(MIN,SR[i].due-Date.now()))}.</p><button id=sra>Study ahead now</button></div>`:'<p>No topics chosen.</p>'};
/* the panel under the study question */
function prog(){const H=o.H(),all=o.all(),P=o.pass,r=o.TK.map(t=>{const a=all.filter(i=>o.topic(i)==t),d=a.filter(i=>H[i]);return{t,n:d.length,of:a.length,w:o.weight?a.reduce((x,i)=>x+o.max(i),0)/a.length:1,v:d.length?Math.round(d.reduce((x,i)=>x+H[i].p,0)/d.length*100):null}}).filter(x=>x.of).sort((a,b)=>(a.v==null)-(b.v==null)||a.v-b.v);
 const n=r.reduce((a,x)=>a+x.n,0),d=r.filter(x=>x.n),W=d.reduce((a,x)=>a+x.w,0),br=(v,l)=>`<i class="sr-pb${P==null?' na':v>=P?' ok':''}">${l&&P!=null?`<b style="left:${P}%"></b>`:''}<u style="width:${v||0}%"></u></i>`;
 const E=o.est?o.est(H):n<o.need?{wait:`Shows after ${o.need} different ${u}s, ${o.need-n} to go.`}:{v:Math.round(d.reduce((a,x)=>a+x.v*x.w,0)/W),note:d.length<r.length?`From ${d.length} of ${r.length} topics so far.`:o.weight?`${o.tn||'Topics'} count by their points.`:'All topics count the same.'};
 return `<h2>Your progress</h2><div class="panel sr-prog${o.btn?' x':''}"><div class=sr-est>${E.wait?`<span>Estimated test score<small>${E.wait}</small></span>`:`<span>Estimated test score<small>${P==null?'No official pass mark is known.':`${E.v>=P?'Above':'Below'} the pass mark of ${P} %.`} ${E.note||''}</small></span>${br(E.v,1)}<strong>${E.v} %</strong>`}</div>${r.map(x=>`<div class="wk sr-wk"><span>${esc(o.T[x.t])}<small>${x.n} of ${x.of} tried</small></span>${br(x.v)}<span>${x.v==null?'–':x.v+' %'}</span>${o.btn?o.btn(x.t):''}</div>`).join('')}<p class=s>The average of your latest scores, from Study and the practice papers. The estimate is only as honest as your marking.</p>${n?`<button class=lnk id=srr>Reset progress in the chosen ${(o.tn||'topics').toLowerCase()}</button>`:''}</div>`}
/* wires bar, panel and "nothing due"; again() draws the study page anew */
function on(again,before){document.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{before();S.set('srs_mode',b.dataset.sm);const y=scrollY;again();scrollTo(0,y)});
 $('#srh').onclick=()=>{const h=$('#srt');h.hidden=!h.hidden;$('#srh').setAttribute('aria-expanded',!h.hidden)};
 const r=$('#srr');if(r)r.onclick=()=>{if(!r.dataset.c){r.dataset.c=1;r.textContent='Tap again to reset. This cannot be undone.';return}const H=o.H();for(const i of o.ids()){delete SR[i];delete H[i]}save();S.set('h',H);again()};
 clearTimeout(tm);const a=$('#sra');if(a){const i=soon(),w=SR[i].due-Date.now();a.onclick=()=>{SR[i].due=Date.now();save();again()};if(w<DAY)tm=setTimeout(()=>{if($('#sra'))again()},w+500)}}
/* what happens next, kept in step with the score while it is corrected; go(state) saves and moves on */
function after(go){const e=$('#after'),id=o.cur();if(!e||!id)return;const pt=o.score(id),mx=o.max(id),f=pt/mx,now=Date.now(),s=SR[id],of=`${nf(pt)} of ${nf(mx)} point${mx==1?'':'s'}`;
 if(mode()=='quick'){const q=quick(s,f,now);e.innerHTML=`<p class="sr-res ${f>=OK?'g':'h'}">${of}: ${f>=OK?(q.ivl==1?'done until tomorrow':'back in '+fmt(q.due-now)):`back in 6 min, until you get ${mx<=1?'the full point':nf(Math.ceil(mx*OK*(o.grid||4))/(o.grid||4))+' or more'}`}</p><div class=act><button class=pri id=nx>Next ${u}</button></div>`;$('#nx').onclick=()=>go(quick(SR[id],o.score(id)/mx))}
 else{const b=rec(f,mx);e.innerHTML=`<p class=sr-res>${of} suggest${mx==1?'s':''} <b>${RN[b]}</b>. You choose.</p><div class=sr-rate>${RN.map((n,r)=>`<button class="sr-b r${r}${r==b?' sug':''}" data-r=${r}><small>${fmt(anki(s,r,now).due-now)}</small>${n}${r==b?'<i>Recommended</i>':''}</button>`).join('')}</div>`;e.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>go(anki(SR[id],+x.dataset.r)))}}
/* a mark scheme that changed since a test was saved is ticked anew; typed scores stay. h: the saved thing */
const sig=i=>{let h=7;for(const c of JSON.stringify(o.key(i)))h=Math.imul(h,31)+c.charCodeAt(0)|0;return h};
function fix(h,i,a,m){const z=sig(i);h.z=h.z||{};if(!m||h.z[i]!==undefined&&h.z[i]!==z){const g=o.guess(i,a),k=m&&o.keep(m,i);if(k!=null)Object.assign(g,k);m=g}h.z[i]=z;return m}
document.addEventListener('keydown',e=>{if(/^[1-4]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&![...document.querySelectorAll('.dlg,[aria-modal=true]')].some(x=>x.offsetWidth)&&!e.target.closest('input,textarea,select')){const b=$(`#after [data-r="${e.key-1}"]`);if(b){e.preventDefault();b.click()}}});
return{pick,bar,none,prog,on,after,fix,set(i,s){SR[i]=s;skipped.delete(i);save()},skip(i){skipped.add(i)},load(v){SR=v||{};save()},get:()=>SR}};
{
if(!window.wsAdd)window.wsAdd=function(){};
const CFG=window.OPEN.cfg,DATA=window.OPEN.data,GD=window.OPEN.guide;const P=DATA.P,Q=DATA.Q;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const store={get(k,d){try{const v=localStorage.getItem(CFG.pre+':'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(CFG.pre+':'+k,JSON.stringify(v))}catch(e){}}};
const ORIG=JSON.parse(JSON.stringify(Q));let ED=store.get('edits',{});for(const id in ED)if(Q[id])Object.assign(Q[id],ED[id]);
let H=store.get('h',{}),BEST=store.get('best',{}),DR=store.get('drafts',{});
let view={m:'home'};
const SECT=CFG.topics,nf=n=>String(Math.round(n*100)/100);
/* a study card is one question, or a whole case with all its questions (sharedCase); C: card id -> {t topic, q question ids, ins story} */
const C={},CO={};
{const DUP=DATA.DUP||{},seen=new Set;for(const [t] of SECT)for(const p of P)for(const s of p.s){const q=s.q.map(i=>DUP[i]||i).filter(i=>(Q[i].k||s.k)==t&&!seen.has(i));q.forEach(i=>seen.add(i));if(!q.length)continue;
 if(CFG.sharedCase==t){const c='case_'+q[0];C[c]={t,q,ins:s.ins};q.forEach(i=>CO[i]=c)}else q.forEach(i=>{C[i]={t,q:[i]};CO[i]=i})}}
/* the same question asked in several papers is one card under the first id of its group; the wordings (v) take turns. all: every id, also those the first one already answers */
const SM={},rep=i=>SM[i]||i;
for(const g of DATA.SAME||[]){const m=g[0],all=g.map(x=>x.replace(/^-/,''));C[m].v=g.filter(x=>x[0]!='-');C[m].all=all;for(const x of all.slice(1)){SM[x]=m;CO[x]=m;delete C[x]}}
/* f: in how many papers a card was asked */
for(const p of P)for(const c of new Set(p.s.flatMap(s=>s.q.map(i=>CO[(DATA.DUP||{})[i]||i]))))if(C[c])C[c].f=(C[c].f||0)+1;
/* scores and dates saved before questions were merged move to the card that stays: the latest one counts */
{const R=store.get('srs',null);let ch=0;for(const x in SM){const m=SM[x],a=H[x],b=H[m];
 if(a){if(!b||(a.t||0)>(b.t||0)){H[m]={n:(a.n||0)+(b&&b.n||0),p:a.p,t:a.t};if(R&&R[x])R[m]=R[x]}else b.n=(b.n||0)+(a.n||0);delete H[x];ch=1}
 if(R&&R[x]){if(!R[m])R[m]=R[x];delete R[x];ch=1}}
 if(ch){store.set('h',H);if(R)store.set('srs',R)}
 const d=DR.study;if(d&&SM[d.card]){d.v=d.card;d.card=SM[d.card];store.set("drafts",DR)}}
/* the wording for the next time, and the questions of the card on show */
const vr=c=>{const v=C[c].v;return v?v[(H[c]?H[c].n:0)%v.length]:c},cq=d=>C[d.card].q.length>1?C[d.card].q:[d.v&&(C[d.card].all||[]).includes(d.v)?d.v:C[d.card].q[0]];
function boldify(p,terms){let s=esc(p);for(const t of [...terms].sort((a,b)=>b.length-a.length)){const e=esc(t);if(e&&s.includes(e)&&!s.includes('<b>'+e))s=s.replace(e,'<b>'+e+'</b>')}return s}
const full=id=>!!(H[id]&&H[id].p>=1);
const needsSelf=q=>!!(q.pa.length||q.tr||q.draw||(!q.o.length));
function ctxKey(){return view.m=='study'?'study':view.m=='drill'?'drill':view.m=='paper'?'p:'+P[view.i].band:'ans'}
function D(){const k=ctxKey();return DR[k]||(DR[k]={a:{},chk:{},mk:{}})}
function saveD(){store.set('drafts',DR)}
function A(id){if(view.m=='print')return{c:view.k?Q[id].kc:[],f:'',p:[],t:[]};if(view.m=='ans')return{c:Q[id].kc,f:'',p:[],t:[]};const d=D();return d.a[id]||(d.a[id]={c:[],f:'',p:[],t:[]})}
function autoScore(q,a){if(!q.o.length)return null;const C=q.kc,U=a.c;if(!C.length)return U.length?0:1;
 const hit=U.filter(x=>C.includes(x)).length,bad=U.filter(x=>!C.includes(x)).length;return hit==C.length&&!bad?1:(hit-bad)/C.length>=.5?.5:0}
const sScore0=id=>{const q=Q[id],U=A(id).c,K=q.kc;if(!q.o.length)return 0;const hit=U.filter(x=>K.includes(x)).length,bad=U.length-hit;return hit==K.length&&!bad?4:K.length&&(hit-bad)/K.length>=.5?2:0};
/* in Study every question is out of 4 and circled options count one by one */
function sScore(id){const q=Q[id],d=D(),self=d.mk[id],au=q.o.length?sScore0(id):null;
 if(needsSelf(q)){if(self==null)return null;return au==null?self:(au+self)/2}return au}
const cScore=c=>{const d=D0(),v=(d&&d.card==c?cq(d):C[c].q).map(sScore);return v.some(x=>x==null)?null:Math.round(v.reduce((a,b)=>a+b,0)/v.length*2)/2};
function qScore(id){if(view.m=='study'){const x=sScore(id);return x==null?null:x/4}const q=Q[id],d=D(),a=A(id),au=autoScore(q,a),self=d.mk[id];
 if(needsSelf(q)&&q.o.length){if(self==null)return null;return (au+self)/2}
 if(needsSelf(q))return self==null?null:self;return au}
/* ---------- home ---------- */
function home(){view={m:'home'};bar();
 const rows=P.map((p,i)=>{const b=BEST['p:'+p.band];return `<div class=plr><button class=pl onclick="openPaper(${i})"><span class=n>${i+1}.</span><span class=t><b>${esc(p.band)}</b><small>${esc(p.sub)}</small></span>${b?`<span class="r ${b.pct>=60?'g':'o'}">${b.pct}%</span>`:''}</button><button class=pr onclick="printPaper(${i})" aria-label="Print ${esc(p.band)}">Print</button></div>`}).join('');
 $('#app').innerHTML=`<div class=home><h1>${CFG.subject}</h1><p class=h1b>${CFG.nth} credit test – open questions</p><p class=sub>Tap options to circle them and type your answers. Circled options are marked for you, and you mark your written answers against the green key. Made by Omar Elsharkawy.</p>
 <div class=card><h2>Study</h2><p class=sub style="margin:-4px 0 8px">One question at a time. Questions you miss come back, with Quick or Anki. A question that was repeated in several papers is asked once.</p><button class=pri onclick="openStudy()">${D0()?'Continue studying':'Start studying'}</button>${dueNow()}</div>
 <div class=card><h2>Circle drill</h2><p class=sub style="margin:-4px 0 8px">Only the questions where you circle the answer, by topic, with Quick or Anki.</p><button onclick="openDrill()">${DR.drill&&DR.drill.card?'Continue the drill':'Start the drill'}</button></div>
 <div class=card><h2>Practice papers</h2><p class=sub style="margin:-4px 0 8px">Fill one in here, or print it with its mark scheme.</p><div class=list>${rows}</div></div>
 <div class="card pg">${M.prog()}</div>
 <div class=card><h2>Case study help</h2><p class=sub style="margin:-4px 0 8px">${CFG.helpText}</p><div class=list><button class=pl onclick="openG('guide')"><span class=n>①</span><span class=t><b>How to solve a case study</b><small>${CFG.guideText}</small></span></button><button class=pl onclick="openG('cards')"><span class=n>②</span><span class=t><b>Reference range flashcards</b><small>${GD.rr.length} cards – tap to flip, missed cards come back</small></span></button><button class=pl onclick="openG('drill')"><span class=n>③</span><span class=t><b>N / ↑ / ↓ drill</b><small>random lab values to mark as normal, high or low</small></span></button></div></div>
 <div class=card><h2>All answers</h2><div class=list><button class=pl onclick="openAns()"><span class=n>⌕</span><span class=t><b>Search all questions and answers</b><small>every question once, with its answer</small></span></button></div></div>
 <div class=card><h2>Good to know</h2><p class=sub style="margin:0">Answer keys were written with AI from the lectures and student notes. No teacher has checked them, so check anything surprising against your lectures.${CFG.note?' '+CFG.note:''} </p><p class=sub style="margin:8px 0 0"><b>Found a mistake?</b> After checking a question, tap <i>✎ Edit question or answer</i> under it to fix the question text, the options or the answer key. Your edits are marked “edited by you”, and you can restore the original from the same menu. The change (the question, what you changed and your device type, nothing else) is also sent anonymously to the author, so the mistake can be fixed for everyone.${Object.keys(ED).length?` You have edited ${Object.keys(ED).length} question${Object.keys(ED).length>1?'s':''}.`:''}</p><p class=sub style="margin:8px 0 0"><b>Study activity.</b> What you answer here and how long you study is saved to help improve PROGO. If you're signed in, it's saved with your account. The first time you open this page on a device, that is counted anonymously.</p><p class=sub style="margin:8px 0 0"><b>Where your progress is saved.</b> On this device, and online too when you're signed in, so you can carry on on any device. As a guest, use the same device and browser each time, and not a private window.</p><p class=sub style="margin:8px 0 0"><b>Works offline.</b> Once you have opened PROGO with a connection, it also opens without one.</p><div class=foot style="margin-top:8px"><button onclick="resetAll()" id=rsa>Reset all progress</button></div></div></div>`;scrollTo(0,0)}
function thmApply(){if(view.m=='print')return;let m='light';try{m=localStorage.getItem('progo_theme')||'light'}catch(e){}const dk=m=='dark'||(m=='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.classList.toggle('dark',dk);const b=$('#thm');if(b)b.textContent=m=='auto'?'Theme: Auto':m=='dark'?'☾ Dark':'☀ Light'}
function thmCycle(){let m='light';try{m=localStorage.getItem('progo_theme')||'light'}catch(e){}m=m==='auto'?'dark':m==='dark'?'light':'auto';try{localStorage.setItem('progo_theme',m)}catch(e){}thmApply()}
const topicOf=(id,s)=>Q[id].k||s.k;

function resetAll(){const b=$('#rsa');if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to reset everything';setTimeout(()=>{delete b.dataset.c;b.textContent='Reset all progress'},3000);return}H={};BEST={};DR={};M.load({});store.set('h',H);store.set('best',BEST);saveD();home()}
/* ---------- paper ---------- */
function openPaper(i){view={m:'paper',i};render()}

function sections(){return P[view.i].s}
function isChk(id){if(view.m=='print')return !!view.k;if(view.m=='ans')return true;const d=D();return view.m=='paper'?!!d.done:!!d.chk[id]}
function optHtml(q,id,a){const chk=isChk(id);return q.o.map((o,j)=>{const c=a.c.includes(j),k=q.kc.includes(j);let cls='op';
  if(chk){if(k&&c)cls+=' ok cir';else if(k)cls+=' miss';else if(c)cls+=' bad'}else if(c)cls+=' cir';
  return `<span class="${cls}" ${chk||view.m=='print'?'':`role=button tabindex=0 onclick="tog('${id}',${j})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();tog('${id}',${j})}"`}>${esc(o)}</span>`}).reduce((acc,s,j,arr)=>{if(!q.ud){acc.push(s);return acc}if(j%2==0)acc.push(`<span style="white-space:nowrap"><b>${esc(q.ud[j/2])}</b> ${s}<span class=sl>/</span>${arr[j+1]}</span>`);return acc},[]).join(q.ud?' <span class=sl>·</span> ':'<span class=sl>/</span>')}
function inp(id,kind,i,j,val,ph){if(view.m=='print')return view.k?'':`<div class="wl${kind=='f'?' f':kind=='d'?' d':''}"></div>`;if(view.m=='ans')return '';const chk=isChk(id);const at=`data-id="${id}" data-k="${kind}" data-i="${i??''}" data-j="${j??''}"`;
 return kind=='f'||kind=='d'?`<textarea rows=2 ${at} ${chk?'readonly':''} placeholder="${ph||''}" oninput="typ(this)">${esc(val)}</textarea>`:`<input class=c ${at} ${chk?'readonly':''} value="${esc(val)}" oninput="typ(this)">`}
const key=t=>t?`<span class=key>${esc(t)}</span>`:'';
function markHtml(id){if(view.m=='print')return '';if(view.m=='ans')return `<div class=mk>${ED[id]?'<span class=edtag>edited by you</span>':''}<button class=edb onclick="edit('${id}')">✎ Edit question or answer</button></div>`;const q=Q[id],d=D(),a=A(id);if(!isChk(id))return '';
 const au=autoScore(q,a);let h='<div class=mk>';
 if(q.o.length)h+=`<span class=auto>Circled: ${au==1?'all right':au==0?'0 points':'half'}${needsSelf(q)?' ·':''}</span>`;
 if(view.m=='study'){const x=Math.round(sScore0(id)*2)/2;h='<div class=mk>'+(q.o.length?`<span class=auto>Circled: ${nf(x)} of 4</span>`:'');if(needsSelf(q)){const m=d.mk[id];h+=`<span>Your written answer, points out of 4:</span><span class=p4>`+[0,1,2,3,4].map(v=>`<button class="${m===v?'on':''}" aria-pressed=${m===v} onclick="mark('${id}',${v})">${v}</button>`).join('')+'</span>'}if(ED[id])h+='<span class=edtag>edited by you</span>';return h+`<button class=edb onclick="edit('${id}')">✎ Edit question or answer</button></div>`}
 if(needsSelf(q)){const m=d.mk[id];h+=`<span>Your written answer:</span>`+[[1,'✓ Right'],[0.5,'½ Half'],[0,'✗ Wrong']].map(([v,t])=>`<button class="${m===v?'on':''}" onclick="mark('${id}',${v})">${t}</button>`).join('')}
 const s=qScore(id);if(s!=null)h+=`<span class=auto>→ ${s} / 1</span>`;if(ED[id])h+='<span class=edtag>edited by you</span>';h+=`<button class=edb onclick="edit('${id}')">✎ Edit question or answer</button>`;return h+'</div>'}
function row(id){const q=Q[id],a=A(id),chk=isChk(id);const p=(q.svg||'')+(q.c&&!['paper','print'].includes(view.m)?`<span class=ctx>${esc(q.c)}</span>`:'')+boldify(q.p,q.b);
 if(q.tr){const EM=['','...','…','……'];const nc=q.tc.length,pairs=nc>3&&nc%2==0;let ri=0;const tcell=(k,ci)=>{const kv=(q.kt[ri]||[])[k];return kv===undefined?'<td class=nil></td>':`<td>${inp(id,'t',ri,ci,(a.t[ri]||[])[ci]||'')}${chk?key(kv):''}</td>`};
  const tb=`<table class="in${pairs?' pairs':''}">${nc?'<tr class=th>'+q.tc.map(c=>`<th>${esc(c)}</th>`).join('')+'</tr>':''}${q.tr.map((r,i)=>{ri=i;r=r.slice();while(r.length<nc)r.push('');let k=0;return '<tr>'+r.map((c,ci)=>ci>0&&EM.includes((c||'').trim())?tcell(k++,ci):`<td${/^[\s\u200b]*$/.test(c)?' class=nil':''}><b>${esc(c)}</b></td>`).join('')+'</tr>'}).join('')}</table>`;
  return `<tr><td colspan=2>${p}${tb}${markHtml(id)}</td></tr>`}
 let right='';
 if(q.pa.length)right=`<table class="in pt">${q.pa.map((x,i)=>`<tr><td class=l>${esc(x)||'&nbsp;'}</td><td>${inp(id,'p',i,null,a.p[i]||'')}${chk?key(q.kp[i]):''}</td></tr>`).join('')}</table>`+(q.o.length?`<div style="text-align:center;margin-top:4px;line-height:2.1">${optHtml(q,id,a)}</div>`:'');
 else if(q.o.length)right=`<div style="text-align:center;line-height:2.1">${optHtml(q,id,a)}</div>`+(chk&&q.kf?key(q.kf):'');
 else right=inp(id,q.draw?'d':'f',null,null,a.f,q.draw?'Describe your drawing in words':'')+(chk?key(q.kf):'');
 return `<tr><td class=p>${p}</td><td>${right}${markHtml(id)}</td></tr>`}
function render(){if(view.m=='print')return printPaper(view.i);if(view.m=='ans'){ansList();return}if(view.m=='study'){study();return}if(view.m=='drill'){drill();return}bar();const ps=view.m=='paper'?P[view.i]:null,d=D();const done=view.m=='paper'&&d.done;
 const band=view.m=='paper'?`<div class="band ${done?'key':'blank'}"><b>${done?'ANSWER KEY':'PRACTICE PAPER'} · ${esc(ps.band)}</b> – ${esc(ps.sub)}</div>`:'';
 const hdr=`<div class=hdr><div class=cap>Fill in with <b>CAPITAL LETTERS!</b></div><div class=mid>${CFG.subject}<br><span class=t>${CFG.nth} credit test</span><br>Open questions – <b><i>General Medicine</i></b></div><div class=ver>${esc(ps.ver)}</div></div>
 <div class=ngd><span>Name: ……………………………</span><span>Group: …………</span><span>Date: ${new Date().toLocaleDateString()}</span></div>`;
 const secs=sections().map(s=>{const sc=s.q.map(qScore),got=sc.filter(x=>x!=null);const bx=done?(got.length?(got.reduce((a,b)=>a+b,0)).toFixed(1).replace('.0','')+'/'+s.q.length:''):'';
  return `<div class=sec><span>${s.ins?`<b>${esc(s.no)}. Case study:</b> ${esc(s.ins)}`:`<b>${esc(s.no)}. ${esc(s.t)}.</b> Fill in the answer … or circle the correct answer (Several can be correct).`}</span><span class=bx>${bx}</span></div><table class="q${done?' ro':''}"><tbody>${s.q.map(row).join('')}</tbody></table>`}).join('');

 let foot='';
 if(view.m=='paper'){foot=done?`<div class=res id=res></div><div class=foot><button onclick="redo()">Do this paper again</button><button onclick="printPaper(${view.i})">Print</button><button onclick="home()">All papers</button></div>`:`<div class=foot><button class=pri onclick="finish()">Finish and check paper</button><button onclick="clearD()" id=clr>Clear my answers</button><button onclick="printPaper(${view.i})">Print</button><button onclick="home()">Back</button></div>`}

 $('#app').innerHTML=`<div class=paper>${band}${hdr}${secs}${foot}<p class=note>Made by Omar Elsharkawy · answer keys written with AI, no teacher has checked them, so check anything surprising against your lectures.</p></div>`;
 if(done)resUpd();scoreBar()}
function bar(){thmApply();$('#bs').innerHTML=view.m=='home'?'':['g','ans','study','drill','print'].includes(view.m)?`<button onclick="home()">Home</button>`:`<span class=score id=sc></span> <button onclick="home()">Home</button>`}
function totals(){const ids=sections().flatMap(s=>s.q);const sc=ids.map(qScore);const got=sc.filter(x=>x!=null);return {n:ids.length,marked:got.length,pts:got.reduce((a,b)=>a+b,0),pending:ids.filter((id,i)=>isChk(id)&&sc[i]==null).length}}
function scoreBar(){const e=$('#sc');if(!e)return;const t=totals();e.style.display=t.marked||t.pending?'':'none';e.textContent=`${t.pts.toFixed(1).replace('.0','')} / ${t.n}${t.pending?` · ${t.pending} to self-mark`:''}`}
function resUpd(){const t=totals(),pct=Math.round(100*t.pts/t.n),e=$('#res');if(!e)return;
 e.innerHTML=t.pending?`Mark your ${t.pending} written answer${t.pending>1?'s':''} with ✓ / ½ / ✗ to get your score. So far: <b>${t.pts.toFixed(1).replace('.0','')} / ${t.n}</b>`:`Score: <b>${t.pts.toFixed(1).replace('.0','')} / ${t.n} (${pct}%)</b> – ${pct>=60?'pass at the usual 60% mark':'below the usual 60% pass mark'}.`;
 if(!t.pending){BEST['p:'+P[view.i].band]={pct,t:Date.now()};store.set('best',BEST);const n=missed().length;if(n)e.innerHTML+=`<div class=act><button class=pri id=pm onclick="practise()">Practise the ${n==1?'question':n+' questions'} you missed</button></div>`}}
/* ---------- all answers, with search ---------- */
function openAns(){view={m:'ans',q:'',t:''};bar();
 $('#app').innerHTML=`<div class=paper><div class="band key"><b>ALL QUESTIONS WITH ANSWERS</b> – search or pick a topic</div><div class=srch><input id=aq type=search placeholder="Search, for example: ${esc(CFG.example)}" aria-label="Search questions and answers" oninput="view.q=this.value;ansList()"><select id=at aria-label="Topic" onchange="view.t=this.value;ansList()"><option value="">All topics</option>${SECT.map(([k,t])=>`<option value="${k}">${esc(t)}</option>`).join('')}</select><span id=an></span></div><div id=al></div><div class=foot><button onclick="home()">Back</button></div></div>`;ansList();scrollTo(0,0)}
const fold=t=>String(t).toLowerCase().replace(/ae|æ/g,'e').replace(/oe|œ/g,'e');
function hay(id,ins){const q=Q[id];return fold([q.p,q.c||'',ins||'',q.o.join(' '),q.kf||'',q.pa.join(' '),q.kp.join(' '),JSON.stringify(q.tr||''),JSON.stringify(q.kt||''),(q.ud||[]).join(' ')].join(' '))}
function ansList(){const w=fold(view.q).split(/\s+/).filter(Boolean);let n=0,h='';
 for(const [k,t] of SECT){if(view.t&&view.t!=k)continue;const seen=new Set();let rows='';
  for(const p of P)for(const s of p.s){let first=true;for(const id0 of s.q){let id=(DATA.DUP||{})[id0]||id0;const r=rep(id),fit=i=>{const x=hay(i,s.ins);return w.every(y=>x.includes(y))};if(topicOf(id,s)!=k||seen.has(r))continue;if(fit(r))id=r;else if(!fit(id))continue;seen.add(r);n++;
   if(s.ins&&first)rows+=`<tr><td colspan=2><b>Case study (${esc(p.band)}):</b> ${esc(s.ins)}</td></tr>`;first=false;rows+=row(id)}}
  if(rows)h+=`<div class=sec><span><b>${esc(t)}</b></span></div><table class="q ro"><tbody>${rows}</tbody></table>`}
 $('#al').innerHTML=h||'<p>No questions match.</p>';$('#an').textContent=n+' question'+(n==1?'':'s')}
/* ---------- actions ---------- */
function tog(id,j){const a=A(id),k=a.c.indexOf(j),el=event.target;if(Q[id].ud&&k<0){const p=j^1,pk=a.c.indexOf(p);if(pk>=0){a.c.splice(pk,1);el.parentNode.querySelectorAll('.op').forEach(s=>{if(s!==el)s.classList.remove('cir')})}}if(k<0)a.c.push(j);else a.c.splice(k,1);saveD();el.classList.toggle('cir');if(event.type=='click'&&event.detail)el.blur()}
function typ(el){const a=A(el.dataset.id),k=el.dataset.k,i=+el.dataset.i,j=+el.dataset.j,v=el.value;
 if(k=='f'||k=='d')a.f=v;else if(k=='p')a.p[i]=v;else{(a.t[i]||(a.t[i]=[]))[j]=v}saveD();if(el.tagName=='TEXTAREA'){el.style.height='auto';el.style.height=el.scrollHeight+2+'px'}}
/* the latest share of the points per question; a case also gets the average of its questions */
function log(id,p){const h=H[id]||{n:0};h.n++;h.p=p;h.t=Date.now();H[id]=h}
function logCase(id){const c=CO[id];if(c&&c!=id){const v=C[c].q.filter(i=>H[i]);if(v.length==C[c].q.length)log(c,v.reduce((a,i)=>a+H[i].p,0)/v.length)}}
function hist(id0){if(view.m=='study')return;const s=qScore(id0),id=rep((DATA.DUP||{})[id0]||id0);if(s!=null){log(id,s);logCase(id);store.set('h',H);const d=D();if(!(d.lg=d.lg||{})[id0]){d.lg[id0]=1;saveD();window.wsAdd(id0,s)}}}
function mark(id,v){const d=D();d.mk[id]=v;saveD();hist(id);const y=scrollY;render();scrollTo(0,y)}

const missed=()=>{const m=new Set;for(const s of sections())for(const i0 of s.q){const x=qScore(i0);if(x!=null&&x<.75)m.add(CO[(DATA.DUP||{})[i0]||i0])}return[...m]};
function practise(){const l=missed();l.forEach((c,j)=>M.set(c,Object.assign({ivl:1,ease:2.5,lapses:0},M.get()[c],{grad:false,step:0,due:j})));store.set('st',TK.filter(k=>SO().includes(k)||l.some(c=>C[c].t==k)));const d=D0();if(d&&(d.show||blankCard(d))){delete DR.study}openStudy()}
function printPaper(i){view={m:'print',i,k:0};bar();document.documentElement.classList.remove('dark');const ps=P[i];
 const hdr=k=>`<div class=hdr>${k?'<div class=cap><b>MARK SCHEME</b></div>':'<div class=cap>Fill in with <b>CAPITAL LETTERS!</b></div>'}<div class=mid>${CFG.subject}<br><span class=t>${CFG.nth} credit test</span><br>Open questions – <b><i>General Medicine</i></b></div><div class=ver>${esc(ps.ver)}</div></div>`;
 const secs=k=>{view.k=k;return ps.s.map(s=>`<div class=ps><div class=sec><span>${s.ins?`<b>${esc(s.no)}. Case study:</b> ${esc(s.ins)}`:`<b>${esc(s.no)}. ${esc(s.t)}.</b> Fill in the answer … or circle the correct answer (Several can be correct).`}</span><span class=bx></span></div><table class="q ro"><tbody>${s.q.map(row).join('')}</tbody></table></div>`).join('')};
 $('#app').innerHTML=`<div class="np act"><button class=pri id=pg>Print</button><button id=pb>Back</button><label class=pm><input type=checkbox id=pk checked> With mark scheme</label></div><p class="np s">${window.self!==window.top?'Printing is blocked inside this preview. It works on the site.':'A4 paper. The mark scheme starts on a new page. To keep a copy, choose “Save as PDF”.'}</p><div class="paper prt">${hdr(0)}<div class=ngd><span>Name: ……………………………</span><span>Group: …………</span><span>Date: ……………</span></div>${secs(0)}</div><div class="paper prt pkey" id=pkey>${hdr(1)}<p class=note>Answers written with AI, no teacher has checked them.</p>${secs(1)}</div>`;
 view.k=0;$('#pg').onclick=()=>window.print();$('#pb').onclick=()=>home();$('#pk').onchange=e=>{$('#pkey').hidden=!e.target.checked};scrollTo(0,0)}
function finish(){const d=D();d.done=true;saveD();sections().forEach(s=>s.q.forEach(hist));render();const r=$('#res');if(r)r.scrollIntoView({block:'center'});scrollTo(0,0)}
function redo(){delete DR[ctxKey()];saveD();render();scrollTo(0,0)}

/* ---------- study: one card at a time, Quick or Anki (srs.js) ---------- */
const TK=SECT.map(x=>x[0]),TN=Object.fromEntries(SECT),SO=()=>store.get('st',TK).filter(x=>TK.includes(x)),DO=()=>store.get('dt',TK).filter(x=>TK.includes(x));
/* oo: only what is not fully right yet, mr: most repeated questions first; every: 1 while a reset runs over the whole topic */
let every=0;const only=l=>store.get('oo',0)&&!every?l.filter(i=>!full(i)):l,rank=()=>store.get('mr',0)?i=>C[i.replace('~c','')]?.f||0:null;
const pool=()=>only(Object.keys(C).filter(i=>SO().includes(C[i].t)));
const S1={get:store.get,set:store.set},D0=()=>{const d=DR.study;return d&&C[d.card]?d:null};
const blankCard=d=>!Object.values(d.a||{}).some(a=>a.c.length||a.f||a.p.some(Boolean)||a.t.some(r=>r&&r.some(Boolean)));
const tbtn=f=>t=>`<button class=tb1 onclick="${f}('${t}')" aria-label="Study only ${esc(TN[t])}">Study</button>`;
const M=window.PROGO_SRS({S:S1,H:()=>H,esc,nf,T:TN,TK,topic:i=>C[i].t,max:()=>4,grid:2,pass:CFG.pass,need:CFG.need,btn:tbtn('studyTopic'),rank,ids:pool,all:()=>Object.keys(C),cur:()=>{const d=D0();return d&&d.show?d.card:null},score:i=>cScore(i),key:i=>C[i].q.map(x=>[Q[x].kc,Q[x].kf,Q[x].kp,Q[x].kt]),guess:()=>({}),keep:()=>null});
/* the last answered card, to take it back; ids: every score it wrote */
let UN=null;
const remember=(G,card,ids,st)=>{const s=G.get()[card];UN={v:view.m,card,s:s&&{...s},h:ids.map(i=>[i,H[i]&&{...H[i]}]),st:JSON.parse(JSON.stringify(st))}};
/* topic choice, reset and undo are the same in Study and in the circle drill. key: where the topics are kept, G: its PROGO_SRS, n(t): cards in a topic */
let topOpen=false;
const say=(l,n)=>TK.every(k=>l.includes(k)||!n(k))?'all':l.length?l.map(k=>esc(TN[k])).join(', '):'none';
const topics=(l,n)=>`<p class=s>Topics: <b>${say(l,n)}</b>${store.get('oo',0)?', only what you have not got fully right':''}. <button class=lnk id=chs aria-expanded=${topOpen}>Choose topics</button>${UN&&UN.v==view.m?'<button class=lnk id=un>Undo last answer</button>':''}</p><div class=panel id=ch ${topOpen?'':'hidden'}>${SECT.filter(([k])=>n(k)).map(([k,t])=>`<label><input type=checkbox data-t=${k} ${l.includes(k)?'checked':''}>${esc(t)}<i>${n(k)}</i></label>`).join('')}<label class=ool><input type=checkbox id=oo ${store.get('oo',0)?'checked':''}><span>Only questions I have not got fully right yet</span></label><label><input type=checkbox id=mr ${store.get('mr',0)?'checked':''}><span>Most repeated questions first</span></label></div>`;
function wireTop(key,G,again,back){G.on(()=>{for(const c in C)if(C[c].q.length>1&&!H[c]&&C[c].q.every(i=>H[i])){C[c].q.forEach(i=>delete H[i]);store.set('h',H)}again()},()=>{});
 const r=$('#srr'),f=r&&r.onclick;if(f)r.onclick=()=>{const go=r.dataset.c;every=1;try{f()}finally{every=0}if(go){UN=null;again()}};
 $('#chs').onclick=()=>{topOpen=!topOpen;$('#ch').hidden=!topOpen;$('#chs').setAttribute('aria-expanded',topOpen)};
 $('#ch').onchange=()=>{store.set(key,[...document.querySelectorAll('#ch [data-t]:checked')].map(x=>x.dataset.t));store.set('oo',$('#oo').checked?1:0);store.set('mr',$('#mr').checked?1:0);const y=scrollY;again();scrollTo(0,y)};
 const u=$('#un');if(u)u.onclick=()=>{const x=UN;UN=null;G.set(x.card,x.s);if(!x.s)delete G.get()[x.card],store.set('srs',G.get());for(const[i,h]of x.h)if(h)H[i]=h;else delete H[i];store.set('h',H);x.st.re=1;back(x.st);saveD();again();scrollTo(0,0)}}
const allRight=l=>store.get('oo',0)&&l.length?'<div class=panel><b>All done here.</b><p>You got every question in these topics fully right. Choose other topics, or untick “Only questions I have not got fully right yet”.</p></div>':'';
const often=c=>C[c].f>1?` In ${C[c].f} practice papers.`:'';
function dueNow(){const now=Date.now(),R=M.get(),n=pool().filter(i=>R[i]&&R[i].due<=now).length;return n?`<span class=due>${n} due now</span>`:''}
function newCard(not){const c=M.pick(not);if(c)DR.study={card:c,v:vr(c),a:{},chk:{},mk:{}};else delete DR.study;saveD()}
/* keep the card on show unless it left the chosen topics, is not due any more, or a more useful one was asked for */
function fresh(){const d=D0(),s=d&&M.get()[d.card];if(!d||(!d.show&&!d.re&&(!pool().includes(d.card)||(s&&s.due>Date.now()))))newCard()}
function openStudy(){view={m:'study'};fresh();study();scrollTo(0,0)}
function studyTopic(t){store.set('st',[t]);openStudy()}
function study(){bar();const d=D0(),c=d&&C[d.card],q=d?cq(d):[],due=d&&(d.show||d.re||!M.get()[d.card]||M.get()[d.card].due<=Date.now()),tot=t=>Object.values(C).filter(x=>x.t==t).length,self=q.filter(i=>needsSelf(Q[i]));
 $('#app').innerHTML=`<div class=stu>${M.bar()}${topics(SO(),tot)}
 ${c&&due?`<div class="paper one"><div class=sec><span>${c.ins?`<b>Case study.</b> ${esc(c.ins)}`:`<b>${esc(TN[c.t])}</b>`}</span></div><table class="q${d.show?' ro':''}"><tbody>${q.map(row).join('')}</tbody></table></div>${d.show?(self.some(i=>d.mk[i]!==4)?'<div class=act><button id=kn>I knew it all</button></div>':'')+'<div id=after></div>':'<div class=act><button class=pri id=sw>Check my answer</button><button id=sk>Skip</button></div>'}<p class=s>${often(d.card)}${!d.show&&self.length?' Short on time? Say the answer out loud, then check.':''}</p>`:allRight(SO())||M.none()}${M.prog()}</div>`;
 wireTop('st',M,()=>{if(view.m=='study'){fresh();study()}},st=>{DR.study=st});
 if(!c||!due)return;
 if(d.show){const k=$('#kn');if(k)k.onclick=()=>{self.forEach(i=>d.mk[i]=4);saveD();const y=scrollY;study();scrollTo(0,y)};next()}
 else{$('#sw').onclick=()=>{d.show=1;q.forEach(i=>d.chk[i]=true);saveD();study();$('.paper.one').scrollIntoView({block:'start'})};$('#sk').onclick=()=>{M.skip(d.card);newCard(d.card);study();scrollTo(0,0)}}}
function next(){const d=D0(),q=cq(d),n=q.filter(i=>sScore(i)==null).length;if(n){$('#after').innerHTML=`<p class=sr-res>${q.length==1?'Give your written answer points from 0 to 4':`Give points for ${n} written answer${n==1?'':'s'}`} to go on.</p>`;return}
 M.after(st=>{const one=q.length==1;remember(M,d.card,one?[d.card]:[d.card,...q],d);q.forEach(i=>{const p=sScore(i)/4;log(one?d.card:i,p);if(!d.re)window.wsAdd(i,p)});if(!one)log(d.card,cScore(d.card)/4);store.set('h',H);M.set(d.card,st);newCard(d.card);study();scrollTo(0,0)})}
/* Enter goes on in the circle drill; in Study Ctrl+Enter checks (Enter is a new line there) and Enter goes on. 1-9 circle in the drill */
document.addEventListener('keydown',e=>{if(e.repeat||e.defaultPrevented||!['study','drill'].includes(view.m)||[...document.querySelectorAll('#ed,.dlg,[aria-modal=true]')].some(x=>x.offsetWidth))return;const mod=e.ctrlKey||e.metaKey,f=e.target.closest('input,textarea,select,button,[role=button],a'),c=$('#sw');
 if(e.key=='Enter'){const b=c||$('#after #nx')||$('#after .sug');if(!b||f&&!mod||c&&view.m=='study'&&!mod)return;e.preventDefault();b.click()}
 else if(view.m=='drill'&&c&&/^[1-9]$/.test(e.key)&&!mod&&!e.altKey&&!e.target.closest('input,textarea,select')){const b=document.querySelectorAll('.paper.one .op')[e.key-1];if(b){e.preventDefault();b.click()}}});

/* ---------- circle drill: only the questions with something to circle, with the same Quick and Anki as Study.
   K: drill card id -> {t topic, l wordings, x context}. A question that is only circles is the same card as in Study, so both share its date and score.
   One that also has a written part (or belongs to a case) has its own entry, <id>~c, and only its circles count here. DR.drill = {card, v wording, a, chk, show} */
const K={},circ=i=>Q[i].o.length&&Q[i].kc.length;
for(const p of P)for(const s of p.s)for(const i0 of s.q){const i=(DATA.DUP||{})[i0]||i0;if(!circ(i))continue;const c=CO[i],one=C[c].q.length==1,all=one?C[c].all||[c]:[i],k=all.every(x=>!needsSelf(Q[x]))&&one?c:(one?c:i)+'~c',e=K[k]=K[k]||{t:C[c].t,l:[],x:{},c};
 if(!e.l.includes(i)){e.l.push(i);
 /* a case question needs the story and the lab values, which stand in the table of its first question */
 e.x[i]=s.ins?s.ins+' '+s.q.filter(x=>Q[x].tr).flatMap(x=>Q[x].tr.flat().map(r=>r.replace(/\u200b/g,'').trim())).filter(r=>r&&!/^[.…]+$/.test(r)).join(', '):Q[i].c||''}}
const kl=k=>K[k].l.filter(circ),dpool=()=>only(Object.keys(K).filter(k=>DO().includes(K[k].t)&&kl(k).length)),CD=()=>{const d=DR.drill;return d&&K[d.card]&&K[d.card].l.includes(d.v)&&circ(d.v)?d:null};
const dvr=k=>{const l=kl(k);return l[(H[k]?H[k].n:0)%l.length]},fc=i=>{const x=sScore0(i);return x>3.999?4:x>=2?2:0};
const M2=window.PROGO_SRS({S:S1,H:()=>H,esc,nf,T:TN,TK,topic:k=>K[k].t,max:()=>4,grid:2,pass:CFG.pass,need:CFG.need,btn:tbtn('drillTopic'),rank,ids:dpool,all:()=>Object.keys(K),cur:()=>{const d=CD();return d&&d.show?d.card:null},score:()=>fc(CD().v),key:k=>K[k].l.map(x=>Q[x].kc),guess:()=>({}),keep:()=>null});
function newCirc(not){const k=M2.pick(not);if(k)DR.drill={card:k,v:dvr(k),a:{},chk:{},mk:{}};else delete DR.drill;saveD()}
function freshCirc(){M2.load(M.get());const d=CD(),s=d&&M2.get()[d.card];if(!d||(!d.show&&!d.re&&(!dpool().includes(d.card)||(s&&s.due>Date.now()))))newCirc()}
function openDrill(){view={m:'drill'};freshCirc();drill();scrollTo(0,0)}
function drillTopic(t){store.set('dt',[t]);openDrill()}
function drill(){bar();M2.load(M.get());const d=CD(),k=d&&K[d.card],id=d&&d.v,q=d&&Q[id],s=d&&M2.get()[d.card],due=d&&(d.show||d.re||!s||s.due<=Date.now()),tot=t=>Object.keys(K).filter(x=>K[x].t==t&&kl(x).length).length,f=d&&d.show?fc(id):0;
 $('#app').innerHTML=`<div class=stu><h1>Circle drill</h1>${M2.bar()}${topics(DO(),tot)}
 ${due?`<div class="paper one"><div class=sec><span><b>${esc(TN[k.t])}.</b> Circle the correct answer (Several can be correct).</span></div><table class="q${d.show?' ro':''}"><tbody><tr><td class=p>${k.x[id]?`<span class=ctx>${esc(k.x[id])}</span>`:''}${boldify(q.p,q.b)}</td><td><div style="text-align:center;line-height:2.1">${optHtml(q,id,A(id))}</div>${d.show?q.pa.map((l,i)=>key(l+' '+(q.kp[i]||''))).join('')+(q.kf?key(q.kf):'')+`<div class=mk>${ED[id]?'<span class=edtag>edited by you</span>':''}<button class=edb onclick="edit('${id}')">✎ Edit question or answer</button></div>`:''}</td></tr></tbody></table></div>${d.show?`<p class=s id=cres role=status>${f==4?'All right.':'Green is right, also where you did not circle it. Red is wrong.'}</p><div id=after></div>`:'<div class=act><button class=pri id=sw>Check</button><button id=sk>Skip</button></div><p class="s kb">Keys: 1 to 9 circle, Enter checks and goes on.</p>'}<p class=s>${often(k.c)}</p>`:allRight(DO())||M2.none()}${M2.prog()}</div>`;
 $('.sr-est').remove();$('.sr-prog>.s').textContent='Your latest scores on the circle questions.';
 wireTop('dt',M2,()=>{if(view.m=='drill'){freshCirc();drill()}},st=>{DR.drill=st});if(!due)return;
 if(d.show)M2.after(st=>{remember(M2,d.card,[d.card],d);log(d.card,f/4);store.set('h',H);if(!d.re)window.wsAdd(id,f/4);M2.set(d.card,st);newCirc(d.card);drill();scrollTo(0,0)});
 else{$('#sw').onclick=()=>{d.show=1;d.chk[id]=true;saveD();drill();$('#after').scrollIntoView({block:'nearest'})};$('#sk').onclick=()=>{M2.skip(d.card);newCirc(d.card);drill();scrollTo(0,0)}}}

function edRow(kind,a,b){if(kind=='o')return `<div class=er><input type=checkbox data-e=oc ${b?'checked':''} aria-label="Right answer"><input data-e=ot value="${esc(a)}"></div>`;
 return `<div class=er><input data-e=udn value="${esc(a)}"><select data-e=uda><option ${b?'selected':''}>↑</option><option ${b?'':'selected'}>↓</option></select></div>`}
function edit(id){const q=Q[id];let h=`<div class=box><h3>Edit this question</h3><div class=sub style="font-size:12.5px;color:#555">Fix the question, the options or the answer key. Changes show an “edited by you” tag and are also sent anonymously to the author. You can restore the original at any time.</div>
 <label>Question text<textarea id=e_p rows=3>${esc(q.p)}</textarea></label>`;
 if(q.ud)h+=`<h4>Items and the right arrow</h4><div id=e_ud>${q.ud.map((x,j)=>edRow('u',x,q.kc.includes(2*j))).join('')}</div><button onclick="edAdd('u')">+ Add item</button>`;
 else if(q.o.length)h+=`<h4>Options – tick the right ones (clear the text to remove an option)</h4><div id=e_o>${q.o.map((o,j)=>edRow('o',o,q.kc.includes(j))).join('')}</div><button onclick="edAdd('o')">+ Add option</button>`;
 if(q.pa.length)h+=`<h4>Answers for each line</h4>${q.pa.map((x,i)=>`<div class=er><span class=lb>${esc(x)||'Line '+(i+1)}</span><input data-e=kp data-i=${i} value="${esc(q.kp[i]||'')}"></div>`).join('')}`;
 if(q.tr){const EM=['','...','…','……'];h+='<h4>Answers in the table</h4>';q.tr.forEach((r,ri)=>{let k=0;r.forEach((c,ci)=>{if(ci>0&&EM.includes((c||'').trim())){const raw=(r[ci-1]||'').trim(),lb=raw||('Row '+(ri+1));if(!EM.includes(raw)||k<((q.kt[ri]||[]).length)){h+=`<div class=er><span class=lb>${esc(lb)}</span><input data-e=kt data-r=${ri} data-k=${k} value="${esc((q.kt[ri]||[])[k]||'')}"></div>`}k++}})})}
 const showF=q.kf!=null||(!q.o.length&&!q.pa.length&&!q.tr);
 if(showF)h+=`<label>${q.o.length?'Extra note shown with the answer':'Answer key'}<textarea id=e_f rows=3>${esc(q.kf||'')}</textarea></label>`;
 else if(q.o.length)h+=`<label>Extra note shown with the answer (optional)<textarea id=e_f rows=2></textarea></label>`;
 h+=`<div class=btns><button class=pri id=e_sv onclick="saveEdit('${id}')">Save changes</button><button onclick="closeEd()">Cancel</button>${ED[id]?`<button id=e_rs onclick="restoreEdit('${id}')">Restore original</button>`:''}</div></div>`;
 let o=$('#ed');if(!o){o=document.createElement('div');o.id='ed';document.body.appendChild(o)}o.innerHTML=h;o.onclick=e=>{if(e.target===o)closeEd()};o.scrollTop=0}
function edAdd(k){const c=$(k=='o'?'#e_o':'#e_ud');c.insertAdjacentHTML('beforeend',edRow(k,'',k=='u'));c.lastElementChild.querySelector('input:not([type=checkbox])').focus()}
function closeEd(){const o=$('#ed');if(o)o.remove()}
function twoTap(b,txt){if(b.dataset.c)return true;b.dataset.c=1;const old=b.textContent;b.textContent=txt;setTimeout(()=>{if(b){delete b.dataset.c;b.textContent=old}},3000);return false}
function saveEdit(id){const q=Q[id],o=$('#ed');const f={p:$('#e_p').value.trim()||q.p};
 if(q.ud){const n=[...o.querySelectorAll('[data-e=udn]')],a=[...o.querySelectorAll('[data-e=uda]')];const it=n.map((x,j)=>[x.value.trim(),a[j].value]).filter(x=>x[0]);if(!it.length){alert0('Keep at least one item.');return}
  f.ud=it.map(x=>x[0]);f.o=it.flatMap(()=>['↑','↓']);f.kc=it.map((x,j)=>2*j+(x[1]=='↑'?0:1))}
 else if(q.o.length){const t=[...o.querySelectorAll('[data-e=ot]')],c=[...o.querySelectorAll('[data-e=oc]')];const it=t.map((x,j)=>[x.value.trim(),c[j].checked]).filter(x=>x[0]);
  if(it.length<2){alert0('Keep at least two options.');return}if(new Set(it.map(x=>x[0].toLowerCase())).size<it.length){alert0('Two options are the same.');return}
  f.o=it.map(x=>x[0]);f.kc=it.map((x,j)=>x[1]?j:-1).filter(j=>j>=0)}
 if(q.pa.length){f.kp=q.pa.map((x,i)=>{const e=o.querySelector(`[data-e=kp][data-i="${i}"]`);return e?e.value.trim():(q.kp[i]||'')})}
 if(q.tr){f.kt=q.kt.map(r=>r.slice());o.querySelectorAll('[data-e=kt]').forEach(e=>{const r=+e.dataset.r,k=+e.dataset.k;(f.kt[r]=f.kt[r]||[])[k]=e.value.trim()})}
 const fe=$('#e_f');if(fe)f.kf=fe.value.trim()||null;
 if(!twoTap($('#e_sv'),'Sure? Tap again to save'))return;
 ED[id]=Object.assign(ED[id]||{},f);if(window.progoReport)progoReport('Open question edited',id,ORIG[id].p,JSON.stringify(f));Object.assign(Q[id],f);store.set('edits',ED);closeEd();const y=scrollY;render();scrollTo(0,y)}
function restoreEdit(id){if(!twoTap($('#e_rs'),'Tap again to restore the original'))return;delete ED[id];store.set('edits',ED);Q[id]=JSON.parse(JSON.stringify(ORIG[id]));closeEd();const y=scrollY;render();scrollTo(0,y)}
function alert0(m){let e=$('#ed .btns');if(e){let w=$('#e_w');if(!w){e.insertAdjacentHTML('beforebegin','<p id=e_w style="color:#c62828;font-weight:600;margin:10px 0 0"></p>');w=$('#e_w')}w.textContent=m}}

function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function gTabs(on){return `<div class=tabs>${[['guide','How to solve a case study'],['cards','Range flashcards'],['drill','N / ↑ / ↓ drill'],['table','All ranges']].map(([k,t])=>`<button class="${on==k?'on':''}" onclick="openG('${k}')">${t}</button>`).join('')}</div>`}
let FC=null,DRL=null;
function openG(k){view={m:'g',k};bar();let h='';
 if(k=='guide')h=`<div class=gd>${GD.g}</div>`;
 else if(k=='table')h=`<div class=gd>${GD.t}</div>`;
 else if(k=='cards'){if(!FC||!FC.pile.length)FC={pile:shuf(GD.rr.map((_,i)=>i)),flip:false,known:0,again:0,total:GD.rr.length};h=fcHtml()}
 else {if(!DRL)DRL={n:0,ok:0,cur:null,ans:null};if(!DRL.cur)newDrill();h=drillHtml()}
 $('#app').innerHTML=`<div class=paper><div class="band key"><b>CASE STUDY HELP</b> – method and reference ranges</div>${gTabs(k)}<div id=gb>${h}</div><div class=foot><button onclick="home()">Back</button></div></div>`;scrollTo(0,0)}
function rrBack(r){return r.w?`Men ${esc(r.m)} · Women ${esc(r.w)} ${esc(r.u)}`:`${esc(r.m)} ${esc(r.u)}`}
function fcHtml(){if(!FC.pile.length)return `<div class=fc><div class=card2><div class=q>Round finished ✓</div><div class=m>You knew ${FC.known} of ${FC.total} at the first try.</div></div><div class=btns><button class=y onclick="fcRestart()">Start again</button></div></div>`;
 const r=GD.rr[FC.pile[0]];return `<div class=fc><div class=st>${FC.total-FC.pile.length} of ${FC.total} learned · ${FC.pile.length} left</div><div class=card2 onclick="fcFlip()"><div class=q>${esc(r.a)}</div><div class=m>${esc(r.n)}</div>${FC.flip?`<div class=a>${rrBack(r)}</div><div class=m>${esc(r.s)}</div>`:'<div class=m><i>Say the range out loud, then tap to check</i></div>'}</div>
 <div class=btns>${FC.flip?`<button class=n onclick="fcAns(0)">Again</button><button class=y onclick="fcAns(1)">Knew it</button>`:`<button class=y onclick="fcFlip()">Show answer</button>`}</div></div>`}
function fcFlip(){FC.flip=true;$('#gb').innerHTML=fcHtml()}
function fcAns(k){const c=FC.pile.shift();FC.flip=false;if(k){if(!FC.miss||!FC.miss.includes(c))FC.known++}else{(FC.miss=FC.miss||[]).push(c);FC.pile.splice(Math.min(3,FC.pile.length),0,c)}$('#gb').innerHTML=fcHtml()}
function newDrill(){const pool=GD.rr.filter(r=>r.rm);const r=pool[Math.floor(Math.random()*pool.length)];const sex=r.rw?(Math.random()<.5?'m':'w'):null;const [lo,hi]=sex=='w'?r.rw:r.rm;
 const cats=lo>0?['↓','N','↑']:['N','↑'];const c=cats[Math.floor(Math.random()*cats.length)];let v;
 if(c=='N')v=lo+(hi-lo)*(0.08+Math.random()*0.84);else if(c=='↓')v=lo*(0.45+Math.random()*0.5);else v=hi*(1.06+Math.random()*0.7);
 const dp=Math.max(...[lo,hi].map(x=>(String(x).split('.')[1]||'').length));v=+v.toFixed(dp);if(v<lo&&c!='↓')v=lo;
 DRL.cur={r,sex,v,c:v<lo?'↓':v>hi?'↑':'N',lo,hi};DRL.ans=null}
function drillHtml(){const d=DRL.cur,r=d.r;const who=d.sex=='m'?'Man':d.sex=='w'?'Woman':'Patient';
 return `<div class=fc><div class=st>${DRL.n?`${DRL.ok} of ${DRL.n} right`:'Is this value normal, high or low?'}</div><div class=card2><div class=m>${who}</div><div class=q>${esc(r.a)} ${String(d.v).replace('.',',')} ${esc(r.u)}</div><div class=m>${esc(r.n)}</div>
 ${DRL.ans?`<div class=${DRL.ans==d.c?'ok':'no'}>${DRL.ans==d.c?'Right':'No'} – it is ${d.c}</div><div class=m>Range${d.sex?' for '+(d.sex=='m'?'men':'women'):''}: ${esc(d.sex=='w'?r.w:r.m)} ${esc(r.u)}</div><div class=m>${esc(r.s)}</div>`:''}</div>
 <div class=btns>${DRL.ans?`<button class=y onclick="drNext()">Next</button>`:['↓','N','↑'].map(x=>`<button onclick="drAns('${x}')">${x}</button>`).join('')}</div></div>`}
function drNext(){newDrill();$('#gb').innerHTML=drillHtml()}
function fcRestart(){FC=null;openG('cards')}
function drAns(x){DRL.ans=x;DRL.n++;if(x==DRL.cur.c)DRL.ok++;$('#gb').innerHTML=drillHtml()}
function clearD(){const b=$('#clr');if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to clear';setTimeout(()=>{if(b){delete b.dataset.c;b.textContent='Clear my answers'}},3000);return}redo()}
Object.assign(window,{printPaper,openDrill,drillTopic,studyTopic,practise,openStudy,openAns,ansList,thmCycle,drNext,fcRestart,openG,fcFlip,fcAns,newDrill,drillHtml,drAns,edit,edAdd,closeEd,saveEdit,restoreEdit,openPaper,home,tog,typ,mark,finish,redo,clearD,resetAll,store});
Object.defineProperty(window,'view',{get:()=>view});
thmApply();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',thmApply);
home();
}
