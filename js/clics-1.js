/* Mon ECC — clics sur les liens (musique, boutique) et icônes « Stats musique » / « Stats boutique » dans l'appli administrateur.
   Chaque clic est compté : « personnes » (une fois par téléphone) et « total ». Rien n'indique qui a cliqué. */
(function () {
  if (window.__clics) return; window.__clics = 1;
  var M = window.MonECC || {}, API = ((window.MONECC_CONFIG || {}).syncUrl || '').trim();
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash() { return (location.hash || '').replace(/^#\/?/, ''); }

  /* ---------- comptage ---------- */
  var U = get('cc.clicU', {}), Q = get('cc.clicQ', []), busy = false;
  function track(k) {
    k = String(k || '').replace(/\s+/g, ' ').trim().slice(0, 74); if (!k) return;
    var c = ['ct:' + k]; if (!U[k]) { U[k] = 1; put('cc.clicU', U); c.push('cu:' + k); }
    Q = Q.concat(c).slice(-300); put('cc.clicQ', Q); flush();
  }
  function flush() {
    if (busy || !Q.length || !API || navigator.onLine === false) return;
    busy = true; var send = Q.slice(0, 60);
    fetch(API, { method: 'POST', body: JSON.stringify({ action: 'vue', cibles: send }), redirect: 'follow', keepalive: true })
      .then(function () { Q = Q.slice(send.length); put('cc.clicQ', Q); busy = false; if (Q.length) setTimeout(flush, 500); })
      .catch(function () { busy = false; });
  }
  setTimeout(flush, 3000);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href],button[data-sh]'); if (!a) return;
    var h = hash(), href = a.getAttribute('href') || '';
    if (h === 'musique') {
      var card = a.closest('.card.song'); if (!card) return;
      var t = (card.querySelector('.sbody b') || {}).textContent || '';
      if (a.hasAttribute('data-sh')) track('ms:' + t);
      else if (/^https:\/\/wa\.me\//.test(href)) track('mc:' + t);
      else if (/^https?:/.test(href)) track('m:' + t);
    } else if (h === 'boutique' || /^produit-/.test(h)) {
      if (!/^https:\/\/wa\.me\//.test(href)) return;
      var id = '', pc = a.closest('.card.prod');
      if (pc) id = (pc.getAttribute('data-href') || '').replace(/^#produit-/, '');
      else if (/^produit-/.test(h)) id = decodeURIComponent(h.slice(8));
      if (id) track('bw:' + id);
    }
  }, true);
  var lastProd = '';
  function onHash() { var h = hash(); if (/^produit-/.test(h)) { var id = decodeURIComponent(h.slice(8)); if (id !== lastProd) { lastProd = id; track('bv:' + id); } } else lastProd = ''; }
  window.addEventListener('hashchange', onHash); onHash();

  /* ---------- appli administrateur : deux icônes de statistiques ---------- */
  if (!M.admin) return;
  function code() { try { return (JSON.parse(localStorage.getItem('cc.admin') || '{}') || {}).code || ''; } catch (e) { return ''; } }
  function R() { try { return M.remote() || {}; } catch (e) { return {}; } }
  function songs() {
    var r = R(), srv = r._srvMusique || get('cc.srvMus', []) || [];
    return srv.concat((r.musique || []).filter(function (x) { return !/^srv-/.test(String(x && x.id || '')); })).filter(function (x) { return x && x.titre; });
  }
  function prods() {
    var r = R(), S = r.boutique || {}, srv = r._srvProduits || [], sid = {};
    srv.forEach(function (p) { if (p && p.id) sid[String(p.id).replace(/^srv-/, '')] = 1; });
    return srv.concat((S.produits || []).filter(function (p) { return !(p && p.id && sid[p.id]); })).map(function (p, i) { return p && !p.id ? Object.assign({ id: 'p' + i }, p) : p; }).filter(Boolean);
  }
  function css() {
    if (document.getElementById('stCss')) return;
    var s = document.createElement('style'); s.id = 'stCss';
    s.textContent = '.stp h3{margin:0 0 4px}.stp .muted{margin:0 0 12px}' +
      '.stsum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 14px}.stsum div{border-radius:16px;padding:10px 8px;text-align:center;background:linear-gradient(150deg,rgba(47,85,224,.12),rgba(106,47,216,.14));border:1px solid rgba(106,47,216,.15)}.stsum b{display:block;font-size:22px;font-weight:900;color:var(--violet,#6A2FD8)}html.dark .stsum b{color:#CBBEFF}.stsum small{font-size:11.5px;font-weight:700;color:var(--muted,#7A6F9B)}' +
      '.stseg{display:flex;gap:6px;margin-bottom:10px}.stseg button{flex:1;border:1px solid var(--glass-line,#E5E0F5);background:var(--glass,#fff);border-radius:99px;padding:8px;font:inherit;font-size:13px;font-weight:800;color:inherit}.stseg button.on{background:linear-gradient(140deg,#2F55E0,#6A2FD8);color:#fff;border-color:transparent}' +
      '.strow{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(106,47,216,.1)}.strow:first-of-type{border-top:0}.strow .rk{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:900;background:rgba(106,47,216,.12);color:var(--violet,#6A2FD8)}' +
      '.strow img,.strow .ph{flex:none;width:44px;height:44px;border-radius:10px;object-fit:cover;background:#EEE9FB;display:grid;place-items:center;font-size:20px}' +
      '.strow .tx{flex:1;min-width:0}.strow .tx b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.strow .tx small{display:block;font-size:12px;color:var(--muted,#7A6F9B)}' +
      '.strow .nb{flex:none;text-align:right}.strow .nb b{display:block;font-size:18px;font-weight:900;color:var(--violet,#6A2FD8)}html.dark .strow .nb b{color:#CBBEFF}.strow .nb small{font-size:11px;color:var(--muted,#7A6F9B)}' +
      '.stbar{height:5px;border-radius:9px;background:rgba(106,47,216,.1);margin-top:5px;overflow:hidden}.stbar i{display:block;height:100%;background:linear-gradient(90deg,#2F55E0,#6A2FD8)}';
    document.head.appendChild(s);
  }
  function fmt(d) { d = String(d || ''); var x = new Date(d); return isNaN(x) ? d.slice(0, 10) : x.getDate() + '/' + (x.getMonth() + 1) + ' ' + ('0' + x.getHours()).slice(-2) + 'h' + ('0' + x.getMinutes()).slice(-2); }
  function load(cb, err) {
    if (!code()) { err('Entre d’abord ton code administrateur dans un onglet.'); return; }
    fetch(API, { method: 'POST', body: JSON.stringify({ action: 'adminStats', adminCode: code() }), redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) { err(j && j.error === 'code' ? 'Code administrateur incorrect.' : 'Statistiques indisponibles.'); return; }
      if (!Array.isArray(j.clics)) { err('Le serveur doit être mis à jour pour compter les clics.'); return; }
      var o = {}; j.clics.forEach(function (c) { var t = c.k.slice(0, 2), k = c.k.slice(3); var x = o[k] = o[k] || { u: 0, t: 0, last: '' }; if (t === 'cu') x.u = c.n; else { x.t = c.n; x.last = c.last; } });
      cb(o);
    }).catch(function () { err('Pas de connexion Internet.'); });
  }
  function music(box, o) {
    var L = songs().map(function (s) {
      var t = String(s.titre).replace(/\s+/g, ' ').trim(), K = function (p) { return (p + t).slice(0, 74); };
      var a = o[K('m:')] || {}, c = o[K('mc:')] || {}, sh = o[K('ms:')] || {};
      return { t: s.titre, sub: s.artiste || '', img: s.img || '', u: a.u || 0, n: a.t || 0, c: c.t || 0, s: sh.t || 0, last: a.last || '' };
    });
    var tot = L.reduce(function (z, x) { z.u += x.u; z.n += x.n; z.c += x.c; return z; }, { u: 0, n: 0, c: 0 });
    L.sort(function (a, b) { return b.u - a.u || b.n - a.n; });
    var max = Math.max(1, L[0] ? L[0].u : 1);
    box.innerHTML = '<h3>🎵 Statistiques musique</h3><p class="muted">Clics sur « Écouter » pour chaque chant (comptés depuis le 2 janvier 2027).</p>' +
      '<div class="stsum"><div><b>' + tot.u + '</b><small>écoutes (1 par téléphone)</small></div><div><b>' + tot.n + '</b><small>clics au total</small></div><div><b>' + tot.c + '</b><small>contacts artistes</small></div></div>' +
      (L.length ? L.map(function (x, i) {
        return '<div class="strow"><span class="rk">' + (i + 1) + '</span>' + (x.img ? '<img src="' + esc(x.img) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=ph>🎵</span>\'">' : '<span class="ph">🎵</span>') +
          '<div class="tx"><b>' + esc(x.t) + '</b><small>' + esc(x.sub) + (x.c ? ' · 💬 ' + x.c + ' contact' + (x.c > 1 ? 's' : '') : '') + (x.s ? ' · 📤 ' + x.s + ' partage' + (x.s > 1 ? 's' : '') : '') + (x.last ? ' · dernier ' + esc(fmt(x.last)) : '') + '</small><div class="stbar"><i style="width:' + Math.round(x.u / max * 100) + '%"></i></div></div>' +
          '<div class="nb"><b>' + x.u + '</b><small>' + x.n + ' clic' + (x.n > 1 ? 's' : '') + '</small></div></div>';
      }).join('') : '<p class="muted">Aucun chant pour l’instant.</p>');
  }
  function shop(box, o) {
    var L = prods().map(function (p) {
      var v = o['bv:' + p.id] || {}, w = o['bw:' + p.id] || {}, ph = (p.photos && p.photos[0]) || p.img || p.photo || '';
      return { t: p.nom || 'Article', sub: [p.prix, p.vendeur, p.ville].filter(Boolean).join(' · '), img: ph, vu: v.u || 0, vt: v.t || 0, wu: w.u || 0, wt: w.t || 0, last: w.last || v.last || '' };
    });
    var tot = L.reduce(function (z, x) { z.v += x.vu; z.w += x.wu; z.wt += x.wt; return z; }, { v: 0, w: 0, wt: 0 });
    L.sort(function (a, b) { return b.wu - a.wu || b.vu - a.vu; });
    var max = Math.max(1, L.reduce(function (m, x) { return Math.max(m, x.wu); }, 0));
    box.innerHTML = '<h3>🛍 Statistiques boutique</h3><p class="muted">Pour chaque article : personnes qui l’ont ouvert et qui ont cliqué sur « WhatsApp » pour commander.</p>' +
      '<div class="stsum"><div><b>' + tot.v + '</b><small>vues d’articles</small></div><div><b>' + tot.w + '</b><small>personnes sur WhatsApp</small></div><div><b>' + tot.wt + '</b><small>clics WhatsApp</small></div></div>' +
      (L.length ? L.map(function (x, i) {
        return '<div class="strow"><span class="rk">' + (i + 1) + '</span>' + (x.img ? '<img src="' + esc(x.img) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=ph>🛍</span>\'">' : '<span class="ph">🛍</span>') +
          '<div class="tx"><b>' + esc(x.t) + '</b><small>👁 ' + x.vu + ' vue' + (x.vu > 1 ? 's' : '') + (x.sub ? ' · ' + esc(x.sub) : '') + (x.last ? ' · dernier ' + esc(fmt(x.last)) : '') + '</small><div class="stbar"><i style="width:' + Math.round(x.wu / max * 100) + '%"></i></div></div>' +
          '<div class="nb"><b>' + x.wu + '</b><small>WhatsApp</small></div></div>';
      }).join('') : '<p class="muted">La boutique n’a pas encore d’article. Les statistiques s’afficheront dès que des articles seront en ligne.</p>');
  }
  var ICO = {
    mus: ['#E11D48', '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'],
    shop: ['#0E9F6E', '<path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M9.5 14.5l1.8 1.8 3.5-3.6"/>']
  };
  function open(tabs, view, kind, btn) {
    [].forEach.call(tabs.querySelectorAll('button.on'), function (b) { b.classList.remove('on'); });
    btn.classList.add('on');
    var n = tabs.nextElementSibling; while (n) { n.style.display = 'none'; n = n.nextElementSibling; }
    var old = view.querySelector('.stp'); if (old) old.remove();
    css();
    var box = document.createElement('div'); box.className = 'card page stp'; box.innerHTML = '<p class="muted">Chargement des statistiques…</p>';
    tabs.parentNode.insertBefore(box, tabs.nextSibling); box.style.display = '';
    load(function (o) { (kind === 'mus' ? music : shop)(box, o); }, function (m) { box.innerHTML = '<p class="muted">' + esc(m) + '</p>'; });
    try { btn.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
  }
  function admin() {
    if (location.hash !== '#admin') return;
    var view = document.getElementById('view'); if (!view) return;
    var tabs = view.querySelector('.admtabs'); if (!tabs || tabs.querySelector('.sttab')) return;
    var after = tabs.querySelector('.dltab');
    [['mus', 'Stats musique'], ['shop', 'Stats boutique']].forEach(function (d) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sttab';
      b.innerHTML = '<i style="--c:' + ICO[d[0]][0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[d[0]][1] + '</svg></i><span>' + d[1] + '</span>';
      b.onclick = function () { open(tabs, view, d[0], b); };
      if (after && after.nextSibling) tabs.insertBefore(b, after.nextSibling); else if (after) tabs.appendChild(b); else tabs.insertBefore(b, tabs.firstChild);
      after = b;
    });
  }
  var t = 0;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(admin, 80); }).observe(document.body, { childList: true, subtree: true });
  admin();
})();
