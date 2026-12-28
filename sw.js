importScripts('./assets.js');
// Cache storage is shared by every site on this origin, including the
// three standalone games. Retire only this installation's earlier caches.
const prefix = 'meridian-collection:' + self.registration.scope + ':';
const version = prefix + revision;
// addAll replaces the listed files in one batch. A failed request leaves
// the previous offline game intact, including during a manual refresh.
async function downloadGame() {
  const cache = await caches.open(version);
  await cache.addAll(shell.map(file =>
    new Request(new URL(file, self.registration.scope), {cache:'reload'})));
}

self.addEventListener('install', event => {
  event.waitUntil(downloadGame().then(() => self.skipWaiting()));
});

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (event.data !== 'refresh-game' || !port || !event.source?.url?.startsWith(self.registration.scope)) return;
  event.waitUntil(downloadGame().then(
    () => port.postMessage('refreshed'),
    () => port.postMessage('failed')
  ));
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
    // Cache Storage owns the offline copy. Prevent a second copy in the
    // browser's memory cache from outliving a same-version repair.
    const headers = new Headers(hit.headers);
    headers.set('Cache-Control', 'no-store');
    if (headers.has('Content-Encoding')) {
      headers.delete('Content-Encoding');
      headers.delete('Content-Length');
    }
    return new Response(hit.body, {headers});
  })());
});
