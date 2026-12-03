const C='calotrack-v16';
const ASSETS=['./','./index.html','./manifest.json','./icon.svg','./dudu.png','./icon-180.png','./icon-192.png','./icon-512.png'];
// installation : on télécharge des copies fraîches (sans passer par le cache du navigateur)
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  // pages : réseau d'abord (toujours la dernière version), copie locale si hors ligne
  if(req.mode==='navigate'){
    e.respondWith(fetch(req.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{
      if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp));}
      return r;
    }).catch(()=>caches.match('./index.html').then(r=>r||caches.match('./'))));
    return;
  }
  // images, icônes… : copie locale d'abord, mise à jour en arrière-plan
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(req,{ignoreSearch:true});
    const net=fetch(req.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(req,r.clone());return r;}).catch(()=>hit);
    return hit||net;
  }));
});
