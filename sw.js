const cacheName='margin-v1-'+self.registration.scope;
const files=['./','./index.html','./app.css','./app.js','./math.js','./input.js','./storage.js','./manifest.webmanifest','./icon.svg','./icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.open(cacheName).then(async cache=>{const hit=await cache.match(e.request);if(hit)return hit;try{return await fetch(e.request)}catch(error){if(e.request.mode==='navigate')return cache.match('./index.html');throw error}}))});
