const C='cafe-v16',F=['./','index.html','app.js','store.js','icons.js','manifest.json','icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!='cafe-fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// اول اینترنت (تا آپدیت‌ها زود برسند)، اگر نبود از حافظه
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
 // فونت‌ها یک بار دانلود می‌شوند و می‌مانند
 if(/fonts\.(googleapis|gstatic)\.com/.test(e.request.url)){e.respondWith(caches.open('cafe-fonts').then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));return}e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
