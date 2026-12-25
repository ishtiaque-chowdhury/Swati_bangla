/* Swati service worker: keeps the app working offline. Cache name changes with every new build. */
const CACHE = 'swati-e088a27aff';
const LIB = 'swati-lib';           // speech engine files, kept across versions
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icons/favicon.svg",
  "icons/favicon-32.png",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-192.png",
  "icons/maskable-512.png",
  "vendor/harfbuzz.wasm"
];

self.addEventListener('install', (event) => {
  // each file on its own, so one missing file (for example a folder that was not uploaded) does not stop offline use
  event.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('swati-') && k !== CACHE && k !== LIB).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page is served "cross-origin isolated" (these two headers), which lets the Bangla voice model use
// several processor cores at once. GitHub Pages can't send headers itself, so the service worker adds them.
function isolated(res) {
  if (!res || res.type === 'opaqueredirect' || res.type === 'opaque' || res.status === 0) return res;
  const h = new Headers(res.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'cdn.jsdelivr.net' && (url.pathname.indexOf('/npm/onnxruntime-web@') === 0 || url.pathname.indexOf('/npm/@huggingface/transformers@') === 0)) {
    // the speech engine (WebAssembly) for the Bangla voice model: download once, then keep
    event.respondWith(caches.open(LIB).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // the page: from the internet when possible (newest version), otherwise the saved copy
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); }
        return isolated(res);
      }).catch(() => caches.match('./index.html', { ignoreSearch: true }).then(isolated))
    );
    return;
  }
  // fonts, icons, manifest: saved copy first
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
