
const CACHE_NAME = "pratos-jojo-v2";

const ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.json"
];

// Instalação e armazenamento dos arquivos
self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARQUIVOS))
  );

  self.skipWaiting();

});

// Ativação e limpeza de caches antigos
self.addEventListener("activate", event => {

  event.waitUntil(
    caches.keys().then(chaves => {

      return Promise.all(
        chaves
          .filter(chave => chave !== CACHE_NAME)
          .map(chave => caches.delete(chave))
      );

    })
  );

  self.clients.claim();

});

// Funcionamento offline
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // Não intercepta outros sites
  if (url.origin !== self.location.origin) return;

  event.respondWith(

    caches.match(event.request).then(resposta => {

      if (resposta) return resposta;

      return fetch(event.request).then(resposta => {

        if (
          !resposta ||
          resposta.status !== 200 ||
          resposta.type !== "basic"
        ) {
          return resposta;
        }

        const copia = resposta.clone();

        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, copia);
        });

        return resposta;

      }).catch(() => {

        if (event.request.mode === "navigate") {
          return caches.match("./index.html");
        }

      });

    })

  );

});
