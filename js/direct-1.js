/* Direct : l'admin lance un direct (lien YouTube/Facebook) → bandeau 🔴 EN DIRECT chez tout le monde */
(function () {
  if (window.__direct) return; window.__direct = 1;
  var M = (typeof MonECC !== 'undefined' && MonECC) || window.MonECC || {};
  var TAG = '🔴 EN DIRECT';
  function R() { try { return (M.remote && M.remote()) || {}; } catch (e) { return {}; } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function lives() {
    var t = today();
    return ((R().statuts) || []).filter(function (x) { return x && x.lien && String(x.titre || '').indexOf(TAG) === 0 && (!x.au || x.au >= t); });
  }
  function ytId(u) {
    var m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|live\/|shorts\/|embed\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var css = document.createElement('style'); css.id = 'directCss';
  css.textContent =
    '.dlive{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:12px 14px;border-radius:18px;background:linear-gradient(110deg,#B91C1C,#E11D48 55%,#6A2FD8);color:#fff;text-decoration:none;box-shadow:0 8px 22px rgba(225,29,72,.28);position:relative;overflow:hidden}' +
    '.dlive .dl-dot{flex:none;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}' +
    '.dlive .dl-dot i{width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 0 0 0 rgba(255,255,255,.7);animation:dlPulse 1.4s infinite}' +
    '@keyframes dlPulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}70%{box-shadow:0 0 0 14px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}' +
    '.dlive .dl-tx{flex:1;min-width:0}.dlive .dl-k{font-size:11px;font-weight:900;letter-spacing:.08em;color:#FDE68A}' +
    '.dlive b{display:block;font-size:15px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlive small{font-size:12px;opacity:.9}' +
    '.dlive .dl-go{flex:none;background:#fff;color:#B91C1C;font-weight:900;font-size:13px;padding:8px 12px;border-radius:99px}' +
    '#dlView{position:fixed;inset:0;z-index:99990;background:rgba(10,5,30,.94);display:flex;flex-direction:column;justify-content:center;padding:16px;padding-top:calc(16px + env(safe-area-inset-top))}' +
    '#dlView .dlv-h{display:flex;align-items:center;gap:10px;color:#fff;margin-bottom:12px}#dlView .dlv-h b{flex:1;font-size:15px}' +
    '#dlView .dlv-h span{background:#E11D48;font-size:11px;font-weight:900;padding:4px 8px;border-radius:6px;letter-spacing:.06em}' +
    '#dlView button{border:0;border-radius:50%;width:38px;height:38px;background:rgba(255,255,255,.15);color:#fff;font-size:20px}' +
    '#dlView .dlv-f{position:relative;width:100%;padding-top:56.25%;border-radius:14px;overflow:hidden;background:#000}#dlView iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
    '#dlView .dlv-o{display:block;margin:14px auto 0;color:#FDE68A;font-weight:800;text-align:center;text-decoration:none}' +
    '.admtabs .dltab i{position:relative}.admtabs .dltab em{display:none;position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:#FACC15;box-shadow:0 0 0 2px #fff;animation:dlPulse 1.4s infinite}.admtabs .dltab.islive em{display:block}' +
    '.dadm .dlab{display:flex;align-items:center;gap:8px}.dadm .dlab svg,.dadm .dpi svg{width:22px;height:22px;flex:none}.dadm .dpi{display:grid;place-items:center}' +
    '#dlView .dlch{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.1);border-radius:16px;padding:14px;margin-bottom:10px;color:#fff;text-decoration:none}' +
    '#dlView .dlch i svg{width:40px;height:40px;display:block}#dlView .dlch span{flex:1;min-width:0}#dlView .dlch b{display:block;font-size:17px}#dlView .dlch small{opacity:.8}#dlView .dlch em{font-style:normal;font-size:20px}' +
    '.dadm{border:2px solid #E11D48}.dadm h3{margin:0 0 6px}.dadm label{display:block;font-weight:700;margin:10px 0 4px}.dadm input{width:100%;box-sizing:border-box}' +
    '.dadm input{padding:11px 12px;border:1.5px solid #E5E0F5;border-radius:12px;font:inherit;font-size:15px;background:#fff}' +
    '.dadm .drow{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:12px;background:#FFF1F2}.dadm .drow b{flex:1;min-width:0;font-size:13.5px;line-height:1.3}.dadm .drow button{flex:none;width:auto}';
  document.head.appendChild(css);

  function plat(u) { return /facebook\.com|fb\.watch|fb\.com/i.test(String(u)) ? 'fb' : ytId(u) ? 'yt' : ''; }
  var YT = '<svg viewBox="0 0 24 24"><path fill="#FF0000" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.4-1.6.5-3.2.5-4.8s-.1-3.2-.5-4.8z"/><path fill="#fff" d="M9.7 15.1 15.5 12 9.7 8.9z"/></svg>';
  var FB = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.5" fill="#1877F2"/><path fill="#fff" d="M13.4 19.5v-6.1h2.1l.3-2.4h-2.4V9.5c0-.7.2-1.2 1.2-1.2h1.3V6.2a17 17 0 0 0-1.9-.1c-1.9 0-3.2 1.2-3.2 3.3V11H8.7v2.4h2.1v6.1z"/></svg>';
  function clean(t) { return String(t || '').replace(TAG, '').replace(/^[\s·:–-]+/, ''); }
  function open(x) {
    var p = plat(x.lien), id = ytId(x.lien), src = '';
    if (p === 'yt') src = 'https://www.youtube.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
    else if (p === 'fb') src = 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(x.lien) + '&show_text=false&autoplay=true&allowfullscreen=true';
    if (!src) { window.open(x.lien, '_blank'); return; }
    var v = document.createElement('div'); v.id = 'dlView';
    v.innerHTML = '<div class="dlv-h"><span>EN DIRECT</span><b>' + esc(clean(x.titre)) + '</b><button aria-label="Fermer">×</button></div>' +
      '<div class="dlv-f"><iframe src="' + esc(src) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
      '<a class="dlv-o" href="' + esc(x.lien) + '" target="_blank" rel="noopener">Ouvrir dans ' + (p === 'fb' ? 'Facebook' : 'YouTube') + ' ›</a>';
    document.body.appendChild(v);
    v.querySelector('button').onclick = function () { v.remove(); };
  }
  // plusieurs directs (YouTube et Facebook) : on choisit où regarder
  function choose(L) {
    if (L.length < 2) { open(L[0]); return; }
    var v = document.createElement('div'); v.id = 'dlView';
    v.innerHTML = '<div class="dlv-h"><span>EN DIRECT</span><b>Où veux-tu regarder ?</b><button aria-label="Fermer">×</button></div>' +
      L.map(function (x, i) { var p = plat(x.lien); return '<a class="dlch" href="#" data-i="' + i + '"><i>' + (p === 'fb' ? FB : YT) + '</i><span><b>' + (p === 'fb' ? 'Facebook' : 'YouTube') + '</b><small>' + esc(clean(x.titre)) + '</small></span><em>▶</em></a>'; }).join('');
    document.body.appendChild(v);
    v.querySelector('button').onclick = function () { v.remove(); };
    [].forEach.call(v.querySelectorAll('.dlch'), function (a) { a.onclick = function (e) { e.preventDefault(); v.remove(); open(L[+a.getAttribute('data-i')]); }; });
  }
  function banner() {
    var box = document.getElementById('annonces'); var old = document.querySelector('.dlive');
    var L = lives();
    if (!box || !L.length) { if (old) old.remove(); return; }
    var x = L[0], key = L.map(function (y) { return y.id + '|' + y.lien; }).join(',');
    var where = L.map(function (y) { return plat(y.lien) === 'fb' ? 'Facebook' : 'YouTube'; }).filter(function (w, i, a) { return a.indexOf(w) === i; }).join(' et ');
    if (old && old.getAttribute('data-k') === key) return;
    if (old) old.remove();
    var a = document.createElement('a'); a.className = 'dlive'; a.href = '#'; a.setAttribute('data-k', key);
    a.innerHTML = '<span class="dl-dot"><i></i></span><span class="dl-tx"><span class="dl-k">EN DIRECT MAINTENANT</span><b>' +
      esc(clean(x.titre) || 'Direct Mon ECC') + '</b><small>Touche pour regarder · ' + where + '</small></span><span class="dl-go">▶ Regarder</span>';
    a.onclick = function (e) { e.preventDefault(); choose(L); };
    box.parentNode.insertBefore(a, box);
  }

  /* --- onglet Direct dans l'espace administrateur --- */
  function code() { try { return (JSON.parse(localStorage.getItem('cc.admin') || '{}') || {}).code || ''; } catch (e) { return ''; } }
  function url() { return ((window.MONECC_CONFIG || {}).syncUrl || '').trim(); }
  function post(b) { return fetch(url(), { method: 'POST', body: JSON.stringify(b), redirect: 'follow' }).then(function (r) { return r.json(); }); }
  function toast(t) { try { M.toast ? M.toast(t) : alert(t); } catch (e) {} }
  function refresh() { try { M.refresh && M.refresh(); } catch (e) {} }
  var ICO = '<circle cx="12" cy="12" r="2.2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2"/>';
  function panel(view, tabs) {
    var L = lives();
    var c = document.createElement('div'); c.className = 'card page dadm';
    c.innerHTML = '<h3>🔴 Direct YouTube et Facebook</h3><p class="muted" style="margin:0">Lance d’abord le direct sur YouTube et/ou sur Facebook, puis colle le lien ici. Un bandeau « EN DIRECT » s’affiche chez tout le monde et on regarde dans l’appli.</p>' +
      '<label>Titre du direct</label><input id="dT" maxlength="80" placeholder="Ex. Couverture de la fête à Porto-Novo">' +
      '<label class="dlab">' + YT + 'Lien du direct YouTube</label><input id="dY" inputmode="url" placeholder="https://youtube.com/live/…">' +
      '<label class="dlab">' + FB + 'Lien du direct Facebook</label><input id="dF" inputmode="url" placeholder="https://www.facebook.com/…/videos/…">' +
      '<p class="muted" style="font-size:12px;margin:6px 0 0">Remplis un seul lien ou les deux : les fidèles choisissent où regarder.</p>' +
      '<div class="stack" style="margin-top:12px"><button class="btn primary" id="dGo">🔴 Lancer le direct pour tout le monde</button></div>' +
      (L.length ? '<h3 style="margin-top:16px">En cours</h3>' : '') +
      L.map(function (x) { return '<div class="drow"><i class="dpi">' + (plat(x.lien) === 'fb' ? FB : YT) + '</i><b>' + esc(clean(x.titre)) + '</b><button class="btn ghost sm" data-stop="' + esc(x.id) + '">Arrêter</button></div>'; }).join('');
    tabs.parentNode.insertBefore(c, tabs.nextSibling);
    var go = c.querySelector('#dGo'), LBL = go.textContent;
    go.onclick = function () {
      var t = c.querySelector('#dT').value.trim(), y = c.querySelector('#dY').value.trim(), f = c.querySelector('#dF').value.trim();
      if (!y && !f) { toast('Colle au moins un lien : YouTube ou Facebook'); return; }
      if (y && plat(y) !== 'yt') { toast('Le lien YouTube n’est pas reconnu'); return; }
      if (f && plat(f) !== 'fb') { toast('Le lien Facebook n’est pas reconnu'); return; }
      if (!code()) { toast('Entre d’abord ton code administrateur dans un onglet'); return; }
      go.disabled = true; go.textContent = 'Lancement…';
      var links = [y, f].filter(Boolean), ok = 0;
      links.reduce(function (p, l) {
        return p.then(function () { return post({ action: 'adminPost', adminCode: code(), type: 'statut', titre: TAG + ' · ' + (t || 'Mon ECC'), texte: 'Touche pour regarder le direct', lien: l, au: today() }).then(function (j) { if (j && j.ok) ok++; else if (j && j.error === 'code') throw new Error('code'); }); });
      }, Promise.resolve()).then(function () {
        go.disabled = false; go.textContent = LBL;
        if (ok) { toast('Direct lancé : visible chez tout le monde'); refresh(); setTimeout(function () { var o = document.querySelector('.dadm'); if (o) { var tb = o.previousElementSibling; o.remove(); if (tb) panel(view, tb); } }, 1800); }
        else toast('Lancement impossible');
      }).catch(function (e) { go.disabled = false; go.textContent = LBL; toast(String(e && e.message) === 'code' ? 'Code administrateur incorrect' : 'Pas de connexion Internet'); });
    };
    [].forEach.call(c.querySelectorAll('[data-stop]'), function (b) {
      b.onclick = function () {
        b.disabled = true;
        post({ action: 'adminDelete', adminCode: code(), type: 'statut', id: b.getAttribute('data-stop') }).then(function (j) {
          if (j && j.ok) { toast('Direct arrêté'); b.closest('.drow').remove(); refresh(); } else { b.disabled = false; toast('Impossible d’arrêter'); }
        }).catch(function () { b.disabled = false; toast('Pas de connexion Internet'); });
      };
    });
  }
  // une icône « Direct » parmi les options de l'espace administrateur
  function admin() {
    if (!M.admin || location.hash !== '#admin') return;
    var view = document.getElementById('view') || document.querySelector('main'); if (!view) return;
    var tabs = view.querySelector('.admtabs'); if (!tabs) return;
    var btn = tabs.querySelector('.dltab'), live = lives().length > 0;
    if (btn) { btn.classList.toggle('islive', live); return; }
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dltab' + (live ? ' islive' : '');
    btn.innerHTML = '<i style="--c:#E11D48"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO + '</svg><em></em></i><span>Direct</span>';
    tabs.insertBefore(btn, tabs.firstChild);
    btn.onclick = function () {
      if (btn.classList.contains('on')) return;
      [].forEach.call(tabs.querySelectorAll('button.on'), function (b) { b.classList.remove('on'); });
      btn.classList.add('on');
      // on cache le formulaire de l'option ouverte et on montre celui du direct
      var n = tabs.nextElementSibling; while (n) { if (!n.classList.contains('dadm')) n.style.display = 'none'; n = n.nextElementSibling; }
      if (!view.querySelector('.dadm')) panel(view, tabs);
      try { btn.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
    };
  }
  var t = 0;
  function run() { banner(); admin(); }
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 80); }).observe(document.body, { childList: true, subtree: true });
  setInterval(banner, 60000);
  run();
})();
