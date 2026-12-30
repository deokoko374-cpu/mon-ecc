// Mon ECC — fonctionnement hors connexion (version web)
const CACHE = 'mon-ecc-v0.0.60.7';
const CORE = [
  "./",
  "app.js",
  "bible/index.js",
  "config.js",
  "data.js",
  "ecc.js",
  "t2data.js",
  "quiz.js",
  "bibles.js",
  "i18n.js",
  "grades.js",
  "paroisses.js",
  "img/ppf.webp",
  "img/ppf-visage.webp",
  "img/succ-bada.webp",
  "img/succ-bada-p.webp",
  "img/succ-ajose.webp",
  "img/succ-ajose-p.webp",
  "img/succ-agbaossi.webp",
  "img/succ-agbaossi-p.webp",
  "img/succ-oshoffa.webp",
  "img/succ-oshoffa-p.webp",
  "img/succ-adeogun.webp",
  "img/succ-adeogun-p.webp",
  "img/choriste-1.webp",
  "img/choriste-2.webp",
  "img/membre-h.webp",
  "img/membre-f.webp",
  "img/monecc-logo-splash.webp",
  "img/ecc-logo.webp",
  "img/monecc-nom-nuit.png",
  "img/monecc-nom-blanc.png",
  "fonts/andika-400Regular.woff2",
  "fonts/andika-400Regular_Italic.woff2",
  "fonts/andika-700Bold.woff2",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "index.html",
  "logo.png",
  "manifest.webmanifest",
  "pays.js",
  "style.css"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // v0.0.60.6 : après une mise à jour, la page se recharge une fois toute seule pour prendre la nouvelle version
  e.waitUntil(caches.keys().then(ks => { const old = ks.filter(k => k !== CACHE); return Promise.all(old.map(k => caches.delete(k))).then(() => self.clients.claim()).then(() => old.length ? self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(c => { try { c.navigate(c.url); } catch (err) {} })) : null); }));
});
// livres de la Bible, pages du Tome 2 et polices : mis en cache à la première utilisation
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // fichiers d'installation et page de mise à jour : toujours depuis Internet, jamais depuis la copie hors connexion
  if (/\.apk$|\/(maj|telecharger)\.html$/.test(new URL(e.request.url).pathname)) return;
  // contenu en ligne (affiches, annonces, boutique) : toujours la version la plus récente, sinon la copie gardée
  if (new URL(e.request.url).pathname.endsWith('/contenu.json')) {
    e.respondWith(fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('contenu.json', copy)); } return res; }).catch(() => caches.match('contenu.json')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
