'use strict';
const CACHE_NAME='cdg-offline-shell-v1';
const BASE=self.registration.scope;
const ASSET_PATHS=['app-new.html','scientific-core.js','crystal-dive-enhancements.js','global-geology-data.js','offline-field-tools.js','account-backup-config.js','account-backup.js','manifest.json','icon-192.png','icon-512.png'];
const ASSETS=ASSET_PATHS.map(p=>new URL(p,BASE).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cdg-offline-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{
      if(response&&response.ok&&url.href.startsWith(BASE))caches.open(CACHE_NAME).then(cache=>cache.put(req,response.clone()));
      return response;
    }).catch(async()=>{
      const cache=await caches.open(CACHE_NAME);
      return (await cache.match(req))||(await cache.match(new URL('app-new.html',BASE).href))||Response.error();
    }));
    return;
  }
  if(ASSETS.includes(url.href)){
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(response=>{
      if(response&&response.ok)caches.open(CACHE_NAME).then(cache=>cache.put(req,response.clone()));
      return response;
    })));
  }
});
