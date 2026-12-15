// Parco Ri-Fiorito – funzionamento come app sul telefono.
// Quando pubblichi una nuova versione della pagina, aumenta il numero qui sotto.
const VERSIONE = 'prf-v10';
const FILE_BASE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './fonts/caprasimo-400.woff2',
  './fonts/atkinson-400.woff2',
  './fonts/atkinson-700.woff2',
  './icone/icona-192.png',
  './icone/icona-512.png',
  './icone/apple-touch-icon.png',
  './icone/favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE_BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((chiavi) => Promise.all(chiavi.filter((k) => k !== VERSIONE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // La bacheca (Foglio Google) passa sempre dalla rete
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // La pagina: prima la rete, così si vede sempre l'ultima versione; senza rete, la copia salvata
  // Anche le notizie (notizie.json) passano prima dalla rete, così sono sempre aggiornate
  if (req.mode === 'navigate' || url.pathname.endsWith('.json')) {
    e.respondWith(
      fetch(req)
        .then((r) => { const copia = r.clone(); const chiave = req.mode === 'navigate' ? './index.html' : req; caches.open(VERSIONE).then((c) => c.put(chiave, copia)); return r; })
        .catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req))
    );
    return;
  }

  // Caratteri e icone: prima la copia salvata
  e.respondWith(
    caches.match(req).then((salvato) => salvato || fetch(req).then((r) => {
      const copia = r.clone();
      caches.open(VERSIONE).then((c) => c.put(req, copia));
      return r;
    }))
  );
});
