const V='moodlens-v3';
const FILES=['./','index.html','face-api.js','manifest.json','icon-192.png','icon-512.png',
'models/tiny_face_detector_model.json','models/face_landmark_68_model.json','models/face_expression_model.json','models/age_gender_model.json','models/ssd_mobilenetv1_model.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin){ // fonts: cache as we go
    e.respondWith(caches.open(V).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{c.put(e.request,n.clone());return n}).catch(()=>r))));return;}
  // app files: network first for the page so updates arrive, cache first for big models
  if(u.pathname.includes('/models/')||u.pathname.endsWith('face-api.js')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));return}
  e.respondWith(fetch(e.request).then(n=>{const cp=n.clone();caches.open(V).then(c=>c.put(e.request,cp));return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));
});
