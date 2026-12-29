// Pega a versão nova quando há internet; sem ela (ou lenta demais), abre a guardada.
const C = 'estoque-v1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'icone-180.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith('http')) return;
  const pagina = r.mode === 'navigate', chave = pagina ? './' : r;
  const guardada = caches.open(C).then(c => c.match(chave));
  const rede = fetch(pagina ? new Request('./', { cache: 'no-cache' }) : r).then(async p => {
    if (p.ok) await (await caches.open(C)).put(chave, p.clone());
    return p;
  });
  e.waitUntil(rede.catch(() => {}));
  e.respondWith((async () => {
    const g = await guardada;
    if (!g) return rede;
    if (!pagina) return g;
    return Promise.race([rede.then(p => p.ok ? p : g).catch(() => g), new Promise(ok => setTimeout(ok, 4000, g))]);
  })());
});
