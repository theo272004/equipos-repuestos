// Guarda la app en el celular para que abra rápido y también sin señal.
//
// - index.html: siempre se pide a la red; la copia solo se usa sin señal o si
//   la red tarda más de 4 segundos.
// - assets/ con versión (?v=): se usa la copia y se compara con la red después.
//   Una versión nueva trae otra dirección, así que nunca se mezclan.
// - Todo lo demás (Firebase, manuales, guías 3D, gemelos) pasa de largo.
//
// Para apagarlo: dejar este archivo solo con
//   self.addEventListener("activate", () => self.registration.unregister());

const CACHE = "app-1";
const base = new URL(self.registration.scope).pathname;
const INICIO = base + "index.html";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("app-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const sirve = (r) => r && r.ok && r.type === "basic";

async function guardar(pedido, respuesta) {
  const c = await caches.open(CACHE);
  await c.put(pedido, respuesta);
  // Fuera las versiones viejas del mismo archivo.
  const u = new URL(typeof pedido === "string" ? pedido : pedido.url, self.location.origin);
  for (const k of await c.keys(u.href, { ignoreSearch: true })) if (k.url !== u.href) await c.delete(k);
}

async function inicio(e) {
  const red = fetch(e.request).then((r) => { if (sirve(r)) e.waitUntil(guardar(INICIO, r.clone())); return r; });
  e.waitUntil(red.catch(() => {}));
  const copia = () => caches.open(CACHE).then((c) => c.match(INICIO));
  const tarde = new Promise((ok) => setTimeout(ok, 4000)).then(copia).then((r) => r || red);
  return Promise.race([red, tarde]).catch(async () => (await copia()) || Response.error());
}

async function activo(e) {
  const copia = await (await caches.open(CACHE)).match(e.request);
  if (!copia) {
    const r = await fetch(e.request);
    if (sirve(r)) e.waitUntil(guardar(e.request, r.clone()));
    return r;
  }
  e.waitUntil(new Promise((ok) => setTimeout(ok, 6000))
    .then(() => fetch(e.request.url, { cache: "no-cache" }))
    .then((r) => { if (sirve(r)) return guardar(e.request, r); })
    .catch(() => {}));
  return copia;
}

const versionado = (u) => u.origin === self.location.origin && u.pathname.startsWith(base + "assets/") && /^\?v=\w{12}$/.test(u.search);

// En la primera visita la página ya bajó todo antes de que esto existiera:
// manda la lista y se guarda desde la caché del navegador, sin bajarlo otra vez.
self.addEventListener("message", (e) => {
  const lista = (e.data && e.data.guardar) || [];
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const d of lista) {
      const u = new URL(d), ini = u.origin === self.location.origin && (u.pathname === base || u.pathname === INICIO);
      if (!ini && !versionado(u)) continue;
      if (!ini && await c.match(u.href)) continue;
      try { const r = await fetch(u.href); if (sirve(r)) await guardar(ini ? INICIO : u.href, r); } catch {}
    }
  })());
});

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  if (e.request.mode === "navigate") { if (u.pathname === base || u.pathname === INICIO) e.respondWith(inicio(e)); return; }
  if (versionado(u)) e.respondWith(activo(e));
});
