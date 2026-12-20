const C = "evalpro-v3";
const F = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(F)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  // Ne gérer que les fichiers de l'application et la bibliothèque Firebase.
  // Les échanges avec la base de données (googleapis) passent directement.
  const own = u.origin === self.location.origin;
  const lib = u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/");
  if (!own && !lib) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || (own ? caches.match("index.html") : undefined)))
  );
});
