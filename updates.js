/* PROGO "what's new": quiet NEW / UPDATED labels on the hub, louder only for subjects a student really uses.
   Each entry: d = date added, f = subject folder, t = 'new' | 'updated', n = short note.
   Year and subject come from where the link sits on the hub, so entries never need them. */
var PROGO_UPDATES=[
 {d:'2026-12-25',all:'All open-question tests',n:'show only what you don\'t know yet, undo, exam date with a daily count, study one topic, practise what you missed; repeated questions count once'},
 {d:'2026-12-25',all:'All multiple-choice tests',n:'repeated questions count once, pick only what you don\'t know yet, undo, exam date with a daily count, practise what you missed'},
 {d:'2026-12-25',f:'pathophysiology2-ct3-open',t:'new',n:'154 open questions with ECG strips, a circle drill, Quick, Anki and practice papers'},
 {d:'2026-12-25',f:'biochemistry1-ct1',t:'new',n:'new subject: 189 open questions, type or draw your answers'},
 {d:'2026-12-25',f:'biochemistry1-ct2',t:'new',n:'127 open questions, type or draw your answers'},
 {d:'2026-12-25',f:'biochemistry2-ct1',t:'new',n:'160 open questions, type or draw your answers'},
 {d:'2026-12-25',f:'biochemistry2-ct2',t:'new',n:'190 open questions, type or draw your answers'},
 {d:'2026-12-25',f:'medical-chemistry-ct1',t:'new',n:'152 open questions, plus practice for the final'},
 {d:'2026-12-25',f:'medical-chemistry-ct2',t:'new',n:'246 open questions, plus practice for the final'},
 {d:'2026-12-25',f:'biology2-ct1',t:'new',n:'14 open tasks on a sheet like the printed test'},
 {d:'2026-12-25',f:'biology2-ct2',t:'new',n:'15 open tasks and 20 multiple choice questions'},
 {d:'2026-12-25',f:'pathophysiology1-ct1-open',t:'new',n:'451 open questions, now with a circle drill, no repeats in Study and faster ways to practise'},
 {d:'2026-12-25',f:'pathophysiology1-ct2-open',t:'new',n:'372 open questions, now with a circle drill, no repeats in Study and faster ways to practise'},
 {d:'2026-12-25',f:'dentistry-final',t:'new',n:'new subject: 88 practice questions in the Microsoft Forms style, sorted by the official week-by-week topics'},
 {d:'2026-12-25',f:'dermatology-ct',t:'new',n:'new subject: 277 practice questions with one right answer, sorted by the official week-by-week topics'},
 {d:'2026-12-25',f:'pharmacology1-ct',t:'new',n:'1624 practice questions for the credit tests, sorted by the official week-by-week topics'},
 {d:'2026-12-25',f:'neurology2-ct',t:'new',n:'415 practice questions with one right answer, sorted by the official week-by-week topics'},
 {d:'2026-12-25',f:'neurology2-yn',t:'new',n:'307 practice questions with Yes/No statements, sorted by the official week-by-week topics'},
 {d:'2026-12-25',f:'pharmacology2-final',t:'new',n:'new subject: 1203 practice questions for the final, plus 445 extra ones on Pharmacology 1'},
 {d:'2026-12-25',f:'medical-informatics-ct1',t:'updated',n:'+15 new questions'},
 {d:'2026-12-25',f:'social-medicine',t:'updated',n:'+4 new questions'},
 {d:'2026-12-25',f:'physiology1-blood',t:'updated',n:'+14 new questions'},
 {d:'2026-12-25',f:'physiology1-cvs',t:'updated',n:'+21 new questions'},
 {d:'2026-12-25',f:'physiology1-respiration',t:'updated',n:'+6 new questions'},
 {d:'2026-12-25',f:'physiology2-ct1',t:'updated',n:'+38 new questions'},
 {d:'2026-12-25',f:'physiology2-ct2',t:'updated',n:'+38 new questions'},
 {d:'2026-12-25',f:'physiology2-ct3',t:'updated',n:'+54 new questions'},
 {d:'2026-12-25',f:'slovak1',t:'new',n:'5 practice sheets for the written test, on a sheet you fill in'},
 {d:'2026-12-25',f:'slovak3',t:'new',n:'4 practice sheets for the written test, on a sheet you fill in'},
 {d:'2026-12-25',f:'slovak4',t:'new',n:'6 practice sheets for the written test, on a sheet you fill in'},
 {d:'2026-12-25',f:'slovak2',t:'new',n:'new subject: 5 practice papers for the written test, on a sheet you fill in'},
 {d:'2026-12-25',f:'pathophysiology2-ct3',t:'new',n:'106 practice questions on the heart and lungs, sorted by the official week-by-week topics'},
 {d:'2026-12-25',f:'pathophysiology2-ct4',t:'new',n:'211 practice questions on nerves, hormones, diabetes and digestion, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'psychology-final',t:'new',n:'new subject: 116 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'pathoanatomy2-ct1',t:'new',n:'453 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'pathoanatomy2-ct2',t:'new',n:'264 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'microbiology1-ct',t:'new',n:'288 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'epidemiology-final',t:'new',n:'new subject: 334 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'internal2-ct',t:'new',n:'281 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'hygiene',t:'new',n:'new subject: 178 practice questions, sorted by the official week-by-week topics'},
 {d:'2026-12-23',f:'nursingcare2-final',t:'new',n:'new subject: 212 questions, 12 with pictures, covering Nursing Care 1 and 2 by the official topics'},
 {d:'2026-12-23',f:'internal1-ct',t:'new',n:'60 practice questions'},
 {d:'2026-12-22',f:'physiology2-ct1',t:'new',n:'250 questions, sorted by the official week-by-week topics'},
 {d:'2026-12-22',f:'physiology2-ct2',t:'new',n:'135 questions, sorted by the official week-by-week topics'},
 {d:'2026-12-22',f:'physiology2-ct3',t:'new',n:'277 questions, sorted by the official week-by-week topics'},
 {d:'2026-12-13',f:'social-medicine',t:'new',n:'new subject: 187 practice questions'},
 {d:'2026-12-13',f:'medical-ethics',t:'new',n:'new subject: 361 practice questions, in the Microsoft Forms style'},
 {d:'2026-12-12',f:'anatomy-ct3-pin',t:'new',n:'pin test practice: 726 cards from Dr J.V.\'s dissection videos'},
 {d:'2026-12-12',f:'neurology1-ct',t:'new',n:'new subject: 792 practice questions'},
 {d:'2026-12-12',f:'medical-chemistry-ct3',t:'new',n:'new subject: 23 new questions for credit test 3'},
 {d:'2026-12-10',f:'biology1-ct1',t:'new',n:'433 questions'},
 {d:'2026-12-10',f:'biology1-ct2',t:'updated',n:'+72 new questions: a 2026/27 practice paper'},
 {d:'2026-12-10',f:'medical-informatics-ct1',t:'new',n:'new subject'},
 {d:'2026-12-10',f:'medical-informatics-ct3',t:'new',n:'statistics, with histogram questions'},
 {d:'2026-12-09',f:'pathophysiology1-ct1',t:'new',n:'181 questions'},
 {d:'2026-12-09',f:'microbiology2-ct',t:'updated',n:'1148 questions, 4 options each'}
];
(function(){
var SHOW_DAYS=14,KEEP_DAYS=60,MIN_DAYS=2;
var DAY=864e5;
function now(){return window.PROGO_NOW||Date.now()}
function today(){return new Date(now()).toISOString().slice(0,10)}
function g(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmtDate(d){var m=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return +d.slice(8)+' '+m[+d.slice(5,7)-1]}

/* record a study day for a subject folder (called from subject pages; the mock calls it on click) */
window.progoNoteUse=function(folder){var u=g('hub:use',{}),t=today(),a=u[folder]||[];if(a.indexOf(t)<0)a.push(t);u[folder]=a.slice(-12);s('hub:use',u)};

/* map every subject link on the hub to its year and subject */
function hubMap(){var m={};document.querySelectorAll('a.c[href]').forEach(function(a){
 var f=a.getAttribute('href').replace(/\/$/,'').split('/').pop();var sub=a.closest('details.sub'),yr=sub&&sub.parentElement.closest('details');
 m[f]={a:a,title:a.querySelector('b')?a.querySelector('b').textContent:f,sub:sub,subName:sub?sub.querySelector('summary').firstChild.textContent.trim():'',year:yr,yearName:yr?yr.querySelector('summary').firstChild.textContent.trim():''}});return m}

function mine(map){
 var u=g('hub:use',{}),cut=new Date(now()-KEEP_DAYS*DAY).toISOString().slice(0,10),subs={},years={};
 Object.keys(u).forEach(function(f){var days=(u[f]||[]).filter(function(d){return d>=cut});var h=map[f];if(!h||days.length<MIN_DAYS)return;subs[h.subName]=1;years[h.yearName]=1});
 return{subs:subs,years:years}}

var CSS='a.c .up-l{display:inline-block;font:700 10px/1 system-ui,sans-serif;letter-spacing:.4px;padding:3px 5px;border-radius:3px;margin-left:6px;vertical-align:2px;background:#295f99;color:#fff}'+
'a.c .up-l.u{background:#e8f0f8;color:#295f99!important;border:1px solid #295f99}a.c .up-l.q{background:transparent;color:#8a97a6!important;border:1px solid #c8ced6;font-weight:600}'+
'a.c .up-n{display:block;font-size:12px;color:#295f99;margin-top:3px}a.c .up-n.q{color:#8a97a6}'+
'.up-c{font:600 12px system-ui,sans-serif;color:#295f99;margin-left:8px}.up-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#9fb4cc;margin-left:8px;vertical-align:1px}'+
'#up-ban{display:flex;gap:10px;align-items:flex-start;background:#eef3f9;border:1px solid #c9d7e8;border-left:4px solid #295f99;border-radius:8px;padding:10px 12px;margin:0 0 12px;font:14px/1.4 system-ui,sans-serif;color:#1e3550}'+
'#up-ban a{color:#295f99;font-weight:600}#up-ban .x{margin-left:auto;background:none;border:0;font-size:16px;color:#6b7d92;cursor:pointer;padding:0 2px}'+
'#up-log .e{padding:7px 2px;border-bottom:1px solid #e6e9ee;font-size:14px}#up-log .e:last-child{border:0}#up-log .dt{color:#8a97a6;font-size:12px;margin-right:6px}';

/* existing students: subjects with real saved progress count as studied (runs once) */
var PREFIX=window.PROGO_PREFIX={"pathophysiology2-ct3-open": "pathophys2ct3open", "biochemistry1-ct1": "biochem1ct1open", "biochemistry1-ct2": "biochem1ct2open", "biochemistry2-ct1": "biochem2ct1open", "biochemistry2-ct2": "biochem2ct2open", "medical-chemistry-ct1": "medchemct1open", "medical-chemistry-ct2": "medchemct2open", "biology2-ct1": "biology2ct1", "biology2-ct2": "biology2ct2", "pathophysiology1-ct1-open": "pathophysct1open", "pathophysiology1-ct2-open": "pathophysct2open", "dentistry-final": "dentistryforms", "dermatology-ct": "dermatologyone", "pharmacology1-ct": "pharmacology1", "neurology2-ct": "neurology2", "neurology2-yn": "neurology2yn", "pharmacology2-final": "pharmacology2", "pathophysiology2-ct3": "pathophysiology2ct3", "pathophysiology2-ct4": "pathophysiology2ct4", "psychology-final": "psychology", "pathoanatomy2-ct1": "pathologicalanatomy2test1", "pathoanatomy2-ct2": "pathologicalanatomy2test2", "microbiology1-ct":"microbiology1m4","epidemiology-final": "epidemiology", "internal2-ct": "internalmedicine2", "hygiene": "hygiene", "nursingcare2-final": "nursingcare2", "internal1-ct": "internalmedicine1", "physiology2-ct1": "physiology2ct1", "physiology2-ct2": "physiology2ct2", "physiology2-ct3": "physiology2ct3", "neurology1-ct": "neurology1", "medical-chemistry-ct3": "medicalchemistryct3", "anatomy-ct1": "anatomyct1tap2", "anatomy-ct2": "anatomyct2tap2", "anatomy-ct3": "anatomyct3tap2", "anatomy-ct4": "anatomyct4tap2", "anatomy-ct5": "anatomyct5tap2", "anatomy-ct6": "anatomyct6tap2", "biology1-ct1": "biology1ct1y2", "biology1-ct2": "biology1ct2y2", "first-aid": "firstaidm4", "histology1-ct": "histology1", "histology2-final": "histology2", "internal-prop": "internalprop", "medical-ecology": "medicalecology", "medical-informatics-ct1": "medicalinformaticsct1", "medical-informatics-ct3": "medicalinformaticsct3", "microbiology2-ct": "microbiology2single", "pathoanatomy1-ct1": "pathoanatomyct1", "pathoanatomy1-ct2": "pathoanatomyct2", "pathophysiology1-ct2": "pathophysct2", "physiology1-blood": "physiology1blood", "physiology1-cvs": "physiology1cvs", "physiology1-respiration": "physiology1respiration", "surgery-prop": "surgery", "pathophysiology1-ct1": "pathophysct1", "medical-ethics": "medicalethics", "social-medicine": "socialmedicine"};
function seed(){if(g('progo_use_seeded',0))return;var u=g('hub:use',{}),d1=new Date(now()-8*DAY).toISOString().slice(0,10),d2=new Date(now()-7*DAY).toISOString().slice(0,10);
 Object.keys(PREFIX).forEach(function(f){var srs=g(PREFIX[f]+':srs',{});if(srs&&typeof srs==='object'&&Object.keys(srs).length>=20&&!(u[f]&&u[f].length>=2))u[f]=[d1,d2]});
 s('hub:use',u);s('progo_use_seeded',1)}
function render(){
 seed();
 document.querySelectorAll('.up-l,.up-n,.up-c,.up-dot,#up-ban').forEach(function(e){e.remove()});
 var map=hubMap(),t=today(),first=g('progo_updates_init',null);
 if(!document.getElementById('up-css')){var st=document.createElement('style');st.id='up-css';st.textContent=CSS;document.head.appendChild(st)}
 // a brand-new visitor: everything is new to them, so no labels (existing users count from the start)
 if(!first){var old=!!localStorage.getItem('progo_did')||!!localStorage.getItem('hub:use');for(var i=0;i<localStorage.length&&!old;i++)if(/^[a-z0-9]+:/.test(localStorage.key(i)))old=true;
  first=old?'2000-01-01':t;s('progo_updates_init',first)}
 var me=mine(map),use=g('hub:use',{}),dismissed=g('progo_updates_dismissed',[]);
 var shown=[],ban=[],perYear={},perSub={};
 PROGO_UPDATES.forEach(function(up){var h=map[up.f];if(!h)return;
  var age=(new Date(t)-new Date(up.d))/DAY;if(age>SHOW_DAYS||up.d<=first)return;
  var opened=(use[up.f]||[]).some(function(d){return d>=up.d});if(opened)return;
  var tier=me.subs[h.subName]?1:me.years[h.yearName]?2:3;
  shown.push({up:up,h:h,tier:tier});
  var loud=tier<3,lab=document.createElement('span');lab.className='up-l'+(up.t==='updated'?' u':'')+(loud?'':' q');lab.textContent=up.t==='updated'?'UPDATED':'NEW';h.a.querySelector('b').appendChild(lab);
  var note=document.createElement('span');note.className='up-n'+(loud?'':' q');note.textContent=up.t==='updated'?'Updated '+fmtDate(up.d)+(up.n?' · '+up.n:''):'Added '+fmtDate(up.d);h.a.appendChild(note);
  var ys=perYear[h.yearName]=perYear[h.yearName]||{loud:0,quiet:0,el:h.year};ys[loud?'loud':'quiet']++;
  var ss=perSub[h.subName+'|'+h.yearName]=perSub[h.subName+'|'+h.yearName]||{loud:0,quiet:0,el:h.sub};ss[loud?'loud':'quiet']++;
  if(tier<3&&dismissed.indexOf(up.d+up.f)<0)ban.push({up:up,h:h})});
 [perYear,perSub].forEach(function(o){Object.keys(o).forEach(function(k){var x=o[k],sm=x.el&&x.el.querySelector('summary');if(!sm)return;
  var e=document.createElement('span');if(x.loud){e.className='up-c';e.textContent='· '+x.loud+' new'}else{e.className='up-dot';e.title=x.quiet+' new'}
  var i=sm.querySelector('i');sm.insertBefore(e,i?i.nextSibling:null)})});
 if(ban.length){var b=document.createElement('div');b.id='up-ban';
  b.innerHTML='<div><b>New for you:</b> '+ban.map(function(x){return '<a href="'+esc(x.h.a.getAttribute('href'))+'" data-f="'+esc(x.up.f)+'">'+esc(x.h.title.replace(/ – Credit Test/,' CT').replace(/ – /,' – '))+'</a>'+(x.up.t==='updated'?' ('+esc(x.up.n)+')':'')}).join(' · ')+'</div><button class=x aria-label="Hide">✕</button>';
  b.querySelector('.x').onclick=function(){s('progo_updates_dismissed',dismissed.concat(ban.map(function(x){return x.up.d+x.up.f})));b.remove()};
  var w=document.querySelector('body > .w');w.insertBefore(b,w.firstChild)}
 // full history at the bottom
 var log=document.getElementById('up-log');
 if(!log){var d=document.createElement('details');d.innerHTML='<summary>What\'s new<i>latest additions</i></summary><div class=in id=up-log></div>';var acc=document.getElementById('progo-sync');var anchor=acc?acc.closest('details'):null;(anchor?anchor.parentNode:document.querySelector('body > .w')).insertBefore(d,anchor);log=d.querySelector('#up-log')}
 log.innerHTML=PROGO_UPDATES.map(function(up){var h=map[up.f];if(up.all)return '<div class=e><span class=dt>'+fmtDate(up.d)+'</span><b>'+esc(up.all)+':</b> '+esc(up.n)+'</div>';if(!h)return'';return '<div class=e><span class=dt>'+fmtDate(up.d)+'</span><b>'+(up.t==='new'?'New':'Updated')+':</b> '+esc(h.title)+(up.n?' – '+esc(up.n):'')+' <span class=dt>('+esc(h.yearName)+')</span></div>'}).join('');
 return shown}
window.progoUpdatesRender=render;
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.c[href],#up-ban a[data-f]');if(!a)return;var f=(a.getAttribute('data-f')||a.getAttribute('href').replace(/\/$/,'').split('/').pop());progoNoteUse(f)},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
