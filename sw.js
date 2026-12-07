const V='moodlens-v5';
const FILES=['./','index.html','face-api.js','manifest.json','icon-192.png','icon-512.png',
'models/tiny_face_detector_model.json','models/face_landmark_68_model.json','models/face_expression_model.json','models/age_gender_model.json','models/ssd_mobilenetv1_model.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin){
    e.respondWith(caches.open(V).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n}).catch(()=>r))));return;}
  // big AI model files: from the cache
  if(u.pathname.includes('/models/')||u.pathname.endsWith('face-api.js')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  // the app page and small files: always ask the server first, skipping the browser's own cache, so updates show at once
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(n=>{const cp=n.clone();caches.open(V).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
