// StarCheck: Seite aus dem Gerätespeicher starten und im Hintergrund auffrischen. data.json und charts/ laufen nicht hier durch.
const C='starcheck-seite';
const S=['index.html','icon.svg','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(S.map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),basis=new URL('./',self.location).pathname;
  if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(basis))return;
  let n=u.pathname.slice(basis.length);if(n==='')n='index.html';
  if(!S.includes(n))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),alt=await c.match(n);
    const neu=fetch(n,{cache:'no-cache'}).then(async r=>{
      if(!r.ok)return r;
      if(n==='index.html'&&alt){const [a,b]=await Promise.all([alt.clone().text(),r.clone().text()]);
        await c.put(n,r.clone());
        if(a!==b)for(const k of await self.clients.matchAll({includeUncontrolled:true}))k.postMessage('neu')}
      else await c.put(n,r.clone());
      return r});
    if(alt){e.waitUntil(neu.catch(()=>{}));return alt.clone()}
    return neu})())});
