const CACHE_CGOMES = "cgomes-vendas-rc3-h1";
const ARQUIVOS_INICIAIS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icone-cgomes.png"
];

self.addEventListener("install", function(evento) {
  evento.waitUntil(
    caches.open(CACHE_CGOMES).then(function(cache) {
      return cache.addAll(ARQUIVOS_INICIAIS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(evento) {
  evento.waitUntil(
    caches.keys().then(function(chaves) {
      return Promise.all(chaves.filter(function(chave) {
        return chave.startsWith("cgomes-vendas-") && chave !== CACHE_CGOMES;
      }).map(function(chave) {
        return caches.delete(chave);
      }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(evento) {
  if (evento.request.method !== "GET") return;
  const url = new URL(evento.request.url);
  if (url.origin !== self.location.origin) return;
  evento.respondWith(
    fetch(evento.request).then(function(resposta) {
      if (resposta.ok) {
        const copia = resposta.clone();
        caches.open(CACHE_CGOMES).then(function(cache) {
          return cache.put(evento.request, copia);
        }).catch(function() {});
      }
      return resposta;
    }).catch(function() {
      return caches.match(evento.request);
    })
  );
});
