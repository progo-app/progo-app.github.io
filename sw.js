const V='progo-v23';
const CORE=['./','./index.html','./icon.svg','./r-192.png','./sync.js','./r-favicon.svg','./biology1-ct2/','./biology1-ct2/manifest.webmanifest','./microbiology2-ct/','./microbiology2-ct/manifest.webmanifest','./physiology1-blood/','./physiology1-blood/manifest.webmanifest','./physiology1-cvs/','./physiology1-cvs/manifest.webmanifest','./physiology1-respiration/','./physiology1-respiration/manifest.webmanifest','./pathophysiology1-ct2/','./pathophysiology1-ct2/manifest.webmanifest','./surgery-prop/','./surgery-prop/manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))))});
