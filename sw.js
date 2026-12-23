const cacheName = 'travel-itinerary-shell-1';
const root = self.registration.scope;
const assets = [
  'https://www.gstatic.com/firebasejs/12.0.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore-compat.js',
  'https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js',
  'https://unpkg.com/lucide@1.43.0/dist/umd/lucide.min.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll([new Request(root,{cache:'reload'}),...assets]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(assets.includes(req.url)){
    event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(req.url))||fetch(req)));
  }else if(req.mode==='navigate' && [root,root+'index.html'].includes(url.origin+url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      try{
        const response=await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(7500)});
        if(response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html')){
          try{await cache.put(root,response.clone())}catch{}
        }
        return response;
      }catch{return (await cache.match(root))||Response.error()}
    })());
  }
});
