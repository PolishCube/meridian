importScripts('./assets.js');
// Cache storage is shared by every site on this origin, including the
// three standalone games. Retire only this installation's earlier caches.
const prefix = 'meridian-collection:' + self.registration.scope + ':';
const version = prefix + revision;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(shell.map(path => {
      const url = new URL(path,self.registration.scope);
      return new Request(url,{cache:'reload'});
    }));
    // Only replace the previous offline copy once the entire release is ready.
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
// Safari can probe a sound with bytes=0-1 before it asks for the rest.
// Serve the requested bytes from the complete audio file saved at install time.
async function audioRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const file = await response.blob();
  const start = match[1] ? Number(match[1]) : Math.max(0,file.size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]),file.size-1) : file.size-1;
  if (start > end) {
    return new Response(null,{status:416,headers:{'Content-Range':`bytes */${file.size}`}});
  }
  return new Response(file.slice(start,end+1),{status:206,headers:{
    'Content-Type':file.type || 'audio/wav',
    'Accept-Ranges':'bytes',
    'Content-Range':`bytes ${start}-${end}/${file.size}`,
    'Content-Length':String(end-start+1)
  }});
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const hit = await cache.match(request, {ignoreSearch:true});
    if (!hit) return fetch(request);
    const range = request.headers.get('Range');
    if (range && /\.(wav|mp3)$/.test(new URL(request.url).pathname)) return audioRange(hit,range);
    return hit;
  })());
});
