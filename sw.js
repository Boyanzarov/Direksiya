/* Poligon nazorati — xizmat oqimi (service worker): ilova kabi o'rnatish va internet uzilganda oxirgi nusxani ochish.
   Firebase, Worker va boshqa tashqi so'rovlarga TEGMAYDI (ma'lumot har doim yangi). Sayt yangilansa, hamma narsa o'zi yangilanadi. */
const V = 'pg-shell-v3';
const ASSETS_RE = /\/assets\/[A-Za-z0-9._\/-]+\.(?:js|css)/g;
const SHELL = ['/tizim', 'icons/icon-192.png', 'icons/icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => {
  // v8: dastur fayllari (CSS/JS) alohida — sahifa bilan birga oldindan keshga olinadi (internet uzilsa ham ochiladi)
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL).catch(() => {}).then(() => precacheAssets(c))).then(() => self.skipWaiting()));
});
async function precacheAssets(c, html) {
  try {
    if (!html) { const r = await c.match('/tizim'); html = r ? await r.text() : ''; }
    const want = Array.from(new Set(html.match(ASSETS_RE) || []));
    await Promise.all(want.map((u) => c.match(u).then((m) => m || fetch(u).then((fr) => { if (fr.ok) return c.put(u, fr); }).catch(() => {}))));
    // eski versiya fayllari keshdan tozalanadi
    const ks = await c.keys();
    await Promise.all(ks.filter((k) => /\/assets\//.test(new URL(k.url).pathname) && !want.includes(new URL(k.url).pathname)).map((k) => c.delete(k)));
  } catch (err) {}
}
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;            // tashqi manzillar (Firebase, Worker, CDN) — to'g'ridan-to'g'ri
  if (/version\.json$/.test(u.pathname)) return;
  if (r.mode === 'navigate' && !/^\/tizim(\.html)?\/?$/.test(u.pathname)) return;  // ommaviy sayt va boshqa sahifalar — keshga aralashmaymiz
  if (/^\/portal(\/|$)/.test(u.pathname)) return;        // ommaviy yangiliklar sayti — dastur keshiga aralashmaydi           // versiya tekshiruvi — doim tarmoqdan
  if (r.mode === 'navigate') {                             // sahifa: avval tarmoq (yangi versiya), uzilsa — oxirgi nusxa
    e.respondWith((async () => {
      try {
        const fr = await Promise.race([fetch(r), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 7000))]);
        if (fr && fr.ok) { const c = await caches.open(V); const cp = fr.clone(); c.put('/tizim', fr.clone()); cp.text().then((h) => precacheAssets(c, h)).catch(() => {}); }
        return fr;
      } catch (err) {
        const c = await caches.open(V);
        return (await c.match('/tizim')) || (await c.match(r)) || new Response('<meta charset="utf-8"><body style="font-family:sans-serif;background:#071226;color:#e9f1ff;padding:30px"><h2>Internet yöq</h2><p>Aloqa tiklangaç sahifani yangilang.</p>', { headers: { 'Content-Type': 'text/html;charset=utf-8' } });
      }
    })());
    return;
  }
  if (/^\/(lib|assets)\//.test(u.pathname)) {                     // tizim kutubxonalari (Excel, PDF, rasm): nomi o'zgarmaydi — bir marta yuklanadi
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((fr) => { if (fr.ok) { const cp = fr.clone(); caches.open(V).then((c) => c.put(r, cp)); } return fr; })));
    return;
  }
  if (/\/icons\/|manifest\.webmanifest$/.test(u.pathname)) {  // ikonka va manifest: avval kesh
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((fr) => { const cp = fr.clone(); caches.open(V).then((c) => c.put(r, cp)); return fr; })));
  }
});
