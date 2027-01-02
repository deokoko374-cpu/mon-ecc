/* Agenda : calendrier du mois en haut (verre), notes en miniature sous chaque date, note rapide au toucher (mise à jour discrète) */
(function () {
  if (window.__calAg) return; window.__calAg = 1;
  var M = window.MonECC || {};
  var MO = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  var JR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  var cur = null, sel = '';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(t) { try { M.toast(t); } catch (e) {} }
  // les notes sont celles de l'appli (enregistrées sur le téléphone)
  function notes() { try { var L = JSON.parse(localStorage.getItem('cc.notes') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function byDay() {
    var o = {};
    notes().forEach(function (n) { if (n && n.date) (o[n.date] = o[n.date] || []).push(n); });
    Object.keys(o).forEach(function (k) { o[k].sort(function (a, b) { return String(a.time || '99').localeCompare(String(b.time || '99')); }); });
    return o;
  }
  // jours de culte connus de l'appli : petit point doré
  function cultes() {
    var o = {}, E = window.ECC || {};
    (E.weeks || []).forEach(function (w) { (w.days || []).forEach(function (d) { if (d && d.date && (d.s || []).length) o[d.date] = 1; }); });
    ((E.tb2027 && E.tb2027.pn) || []).forEach(function (w) { (w.days || []).forEach(function (d) { if (d && d.date && (d.s || []).length) o[d.date] = 1; }); });
    return o;
  }
  function css() {
    if (document.getElementById('calCss')) return;
    var st = document.createElement('style'); st.id = 'calCss';
    st.textContent =
      '.calg{position:relative;overflow:hidden;isolation:isolate;margin:2px 0 14px;padding:12px 10px 10px;border-radius:24px;background:var(--glass,rgba(255,255,255,.6));border:1px solid var(--glass-line,rgba(255,255,255,.75));box-shadow:var(--glass-shadow,0 8px 26px rgba(60,30,140,.1));-webkit-backdrop-filter:blur(18px) saturate(180%);backdrop-filter:blur(18px) saturate(180%);font-family:var(--font-ui,system-ui)}' +
      '.calg:before,.calg:after{content:"";position:absolute;z-index:-1;border-radius:50%;filter:blur(26px);opacity:.55;pointer-events:none}' +
      '.calg:before{width:180px;height:180px;top:-70px;right:-50px;background:radial-gradient(circle,#A78BFA,transparent 70%)}' +
      '.calg:after{width:160px;height:160px;bottom:-80px;left:-40px;background:radial-gradient(circle,#FDE68A,transparent 70%)}' +
      'html.dark .calg:before{opacity:.3}html.dark .calg:after{opacity:.18}' +
      '.calh{display:flex;align-items:center;gap:6px;padding:0 4px 8px}.calh b{flex:1;font-size:17px;font-weight:900;letter-spacing:-.01em;color:var(--text,#1B1838)}.calh b small{font-weight:700;opacity:.55;margin-left:4px}' +
      '.calh button{width:34px;height:34px;border-radius:50%;border:1px solid var(--glass-line,rgba(255,255,255,.75));background:rgba(255,255,255,.45);color:var(--violet,#6A2FD8);font-size:18px;font-weight:900;line-height:1}html.dark .calh button{background:rgba(255,255,255,.08);color:#CBBEFF}' +
      '.calh .caltd{width:auto;padding:0 12px;border-radius:99px;font-size:12.5px}' +
      '.calw,.calgr{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}.calw span{text-align:center;font-size:10.5px;font-weight:900;letter-spacing:.04em;color:var(--muted,#7A6F9B);padding-bottom:4px}' +
      '.cald{position:relative;min-height:46px;border-radius:12px;padding:4px 2px 3px;border:1px solid transparent;background:transparent;display:flex;flex-direction:column;align-items:center;gap:2px;font:inherit;color:var(--text,#1B1838);cursor:pointer;overflow:hidden}' +
      '.cald:active{transform:scale(.95)}.cald.out{opacity:.35}.cald .n{font-size:13.5px;font-weight:800;line-height:1.2}' +
      '.cald.has{background:rgba(255,255,255,.42);border-color:rgba(255,255,255,.7)}html.dark .cald.has{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.08)}' +
      '.cald.td .n{color:#fff;background:linear-gradient(140deg,#2F55E0,#6A2FD8);border-radius:99px;min-width:24px;padding:0 5px;box-shadow:0 3px 10px rgba(106,47,216,.35)}' +
      '.cald.on{border-color:var(--violet,#6A2FD8);box-shadow:0 0 0 1px var(--violet,#6A2FD8) inset}' +
      '.cald .m{display:block;max-width:100%;font-size:8.5px;line-height:1.15;font-weight:800;padding:1px 3px;border-radius:5px;background:rgba(106,47,216,.14);color:var(--violet,#6A2FD8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      'html.dark .cald .m{background:rgba(203,190,255,.16);color:#DCD2FF}.cald .m.more{background:transparent;padding:0;opacity:.8}' +
      '.cald .c{position:absolute;top:4px;right:4px;width:5px;height:5px;border-radius:50%;background:var(--yellow,#FACC15);box-shadow:0 0 0 1.5px rgba(255,255,255,.8)}' +
      '.calleg{display:flex;gap:12px;justify-content:center;margin-top:8px;font-size:11px;color:var(--muted,#7A6F9B);font-weight:700}.calleg i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--yellow,#FACC15);margin-right:4px;vertical-align:1px}.calleg em{font-style:normal;display:inline-block;width:12px;height:7px;border-radius:3px;background:rgba(106,47,216,.25);margin-right:4px;vertical-align:1px}' +
      '.calsh h3{margin:0 0 2px;font-size:19px}.calsh .sub{color:var(--muted,#7A6F9B);font-size:13px;margin-bottom:12px}' +
      '.calsh a.cn{display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border-radius:14px;margin-bottom:8px;text-decoration:none;color:inherit;background:rgba(106,47,216,.07);border:1px solid rgba(106,47,216,.12)}html.dark .calsh a.cn{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.08)}' +
      '.calsh a.cn span{flex:none;font-size:12px;font-weight:900;color:#fff;background:linear-gradient(140deg,#2F55E0,#6A2FD8);border-radius:99px;padding:3px 8px}.calsh a.cn b{display:block}.calsh a.cn small{display:block;color:var(--muted,#7A6F9B);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:62vw}' +
      '.calsh textarea{width:100%;min-height:76px;border-radius:16px;border:1.5px solid var(--violet-line,#C4B5FD);padding:12px;font:inherit;font-size:16px;background:rgba(255,255,255,.7);color:inherit;resize:vertical}html.dark .calsh textarea,html.dark .calsh input{background:rgba(255,255,255,.06)}' +
      '.calsh .row2{display:flex;gap:8px;align-items:center;margin:10px 0 4px}.calsh .row2 label{font-weight:800;font-size:14px}.calsh .row2 input{flex:1;border-radius:12px;border:1.5px solid var(--violet-line,#C4B5FD);padding:10px;font:inherit;font-size:15px;background:rgba(255,255,255,.7);color:inherit}';
    document.head.appendChild(st);
  }
  function grid() {
    var y = cur.getFullYear(), m = cur.getMonth(), first = new Date(y, m, 1), start = (first.getDay() + 6) % 7;
    var d0 = new Date(y, m, 1 - start), days = byDay(), cu = cultes(), t = iso(new Date()), h = '';
    var rows = Math.ceil((start + new Date(y, m + 1, 0).getDate()) / 7);
    for (var i = 0; i < rows * 7; i++) {
      var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), k = iso(d), L = days[k] || [];
      var mini = L.slice(0, 2).map(function (n) { return '<span class="m">' + esc(String(n.title || n.body || 'Note').slice(0, 14)) + '</span>'; }).join('') +
        (L.length > 2 ? '<span class="m more">+' + (L.length - 2) + '</span>' : '');
      h += '<button type="button" class="cald' + (d.getMonth() !== m ? ' out' : '') + (k === t ? ' td' : '') + (k === sel ? ' on' : '') + (L.length ? ' has' : '') + '" data-d="' + k + '">' +
        (cu[k] ? '<i class="c"></i>' : '') + '<span class="n">' + d.getDate() + '</span>' + mini + '</button>';
    }
    return h;
  }
  function paint(box) {
    var y = cur.getFullYear(), now = new Date(), same = y === now.getFullYear() && cur.getMonth() === now.getMonth();
    box.innerHTML = '<div class="calh"><button type="button" data-nav="-1" aria-label="Mois précédent">‹</button><b>' + MO[cur.getMonth()] + '<small>' + y + '</small></b>' +
      (same ? '' : '<button type="button" class="caltd" data-nav="0">Aujourd’hui</button>') + '<button type="button" data-nav="1" aria-label="Mois suivant">›</button></div>' +
      '<div class="calw"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>' +
      '<div class="calgr">' + grid() + '</div><div class="calleg"><span><em></em>Tes notes</span><span><i></i>Jour de culte</span><span>Touche une date pour noter</span></div>';
    [].forEach.call(box.querySelectorAll('[data-nav]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-nav'); cur = n ? new Date(cur.getFullYear(), cur.getMonth() + n, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); paint(box); };
    });
    [].forEach.call(box.querySelectorAll('.cald'), function (b) { b.onclick = function () { sel = b.getAttribute('data-d'); paint(box); day(sel); }; });
    // glisser à gauche / à droite pour changer de mois
    var x0 = null, gr = box.querySelector('.calgr');
    gr.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    gr.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) { cur = new Date(cur.getFullYear(), cur.getMonth() + (dx < 0 ? 1 : -1), 1); paint(box); } }, { passive: true });
  }
  // note rapide : elle passe par le formulaire de l'appli (enregistrement et rappel comme d'habitude)
  function quickSave(k, text, time) {
    var lines = text.split('\n'), title = lines[0].slice(0, 80), body = (lines[0].length > 80 ? lines[0].slice(80) + '\n' : '') + lines.slice(1).join('\n');
    location.hash = '#note-new';
    var tries = 0;
    (function fill() {
      var f = document.getElementById('nf'), nt = document.getElementById('nt');
      if (!f || !nt) { if (++tries < 40) setTimeout(fill, 50); else toast('Ouvre « Nouvelle note » pour l’ajouter'); return; }
      nt.value = title; document.getElementById('nb').value = body.trim();
      document.getElementById('nd').value = k; document.getElementById('nh').value = time || '';
      if (!time) { var r = document.getElementById('nr'); if (r && [].some.call(r.options, function (o) { return o.value === 'none'; })) r.value = 'none'; }
      var b = f.querySelector('button[type=submit]'); if (f.requestSubmit) f.requestSubmit(b); else b.click();
    })();
  }
  function day(k) {
    var sh = document.getElementById('sheet'), body = document.getElementById('sheetBody'); if (!sh || !body) return;
    var d = new Date(k + 'T12:00:00'), L = byDay()[k] || [];
    body.innerHTML = '<div class="calsh"><h3>' + JR[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MO[d.getMonth()].toLowerCase() + '</h3>' +
      '<div class="sub">' + (L.length ? L.length + ' note' + (L.length > 1 ? 's' : '') + ' ce jour-là' : 'Aucune note ce jour-là') + (cultes()[k] ? ' · jour de culte' : '') + '</div>' +
      L.map(function (n) { return '<a class="cn" href="#note-' + esc(n.id) + '"><span>' + esc(n.time || '—') + '</span><div><b>' + esc(n.title || 'Sans titre') + '</b>' + (n.body ? '<small>' + esc(n.body) + '</small>' : '') + '</div></a>'; }).join('') +
      '<textarea id="calTx" maxlength="600" placeholder="Note rapide pour ce jour…"></textarea>' +
      '<div class="row2"><label for="calTm">Heure</label><input id="calTm" type="time"><span class="muted" style="font-size:12px">(rappel 1 h avant)</span></div>' +
      '<div class="stack" style="margin-top:10px"><button class="btn primary" id="calGo" type="button">Enregistrer la note</button><button class="btn ghost" data-close type="button">Fermer</button></div></div>';
    sh.hidden = false;
    [].forEach.call(body.querySelectorAll('a.cn'), function (a) { a.addEventListener('click', function () { sh.hidden = true; }); });
    var tm = document.getElementById('calTm');
    tm.addEventListener('change', function () { var s = body.querySelector('.row2 .muted'); if (s) s.style.display = tm.value ? '' : 'none'; });
    body.querySelector('.row2 .muted').style.display = 'none';
    document.getElementById('calGo').onclick = function () {
      var t = document.getElementById('calTx').value.trim();
      if (!t) { toast('Écris ta note'); document.getElementById('calTx').focus(); return; }
      sh.hidden = true; quickSave(k, t, tm.value);
    };
  }
  function run() {
    if ((location.hash || '').replace(/^#\/?/, '') !== 'agenda') return;
    var v = document.getElementById('view'); if (!v || v.querySelector('.calg')) return;
    css();
    if (!cur) { var n = new Date(); cur = new Date(n.getFullYear(), n.getMonth(), 1); }
    var box = document.createElement('div'); box.className = 'calg';
    v.insertBefore(box, v.firstChild);
    paint(box);
    var e = v.querySelector('.empty'); if (e) { e.style.padding = '18px 10px'; var ic = e.querySelector('.ico'); if (ic) ic.style.display = 'none'; }
  }
  var t = 0;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 40); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { setTimeout(run, 60); });
  run();
})();
