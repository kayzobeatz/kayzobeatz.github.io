const CACHE='kayzo-beats-v26-2028';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 if(url.pathname.includes('/covers/')){
  // Covers: cache-first mit versionierter URL (?v=2007). Neue Version = neue URL = frisch laden.
  // Retry-URLs (&r=) gehen ans Netz, fallen aber auf Cache zurueck.
  e.respondWith(caches.open(CACHE).then(async c=>{
   const isRetry=url.search.includes('r=');
   if(!isRetry){
    const hit=await c.match(e.request);
    if(hit)return hit;
   }
   try{
    const res=await fetch(e.request);
    if(res.ok&&res.status===200)c.put(e.request,res.clone());
    return res;
   }catch(err){
    const hit=await c.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    throw err;
   }
  }));
  return;
 }
 // Beats bewusst NICHT abfangen: iOS Safari bricht Media-Playback/Seek mit SW-Range-Antworten ab.
});
