(function () {
  'use strict';
  var D = window.CANTIQUES;
  var BIDX = window.BIBLE_INDEX;
  var NATIVE = window.AndroidApp || null;
  var BY_ID = {};
  var LANGS = ['ewe', 'fr', 'goun', 'yo', 'en'];
  var BOOK = { ewe: [], fr: [], goun: [], yo: [], en: [] };
  D.hymns.forEach(function (h) { BY_ID[h.id] = h; BOOK[h.lang].push(h); });
  var LANG = {
    ewe: { short: 'EƲE', name: 'Eʋe', adj: 'eʋe' },
    fr: { short: 'FR', name: 'Français', adj: 'française' },
    goun: { short: 'GOUN', name: 'Goun', adj: 'goun' },
    yo: { short: 'YO', name: 'Yoruba', adj: 'yoruba' },
    en: { short: 'EN', name: 'English', adj: 'anglaise' }
  };
  var FONTS = [
    { key: 'andika', label: 'Andika', note: 'Par défaut · conçue pour les langues africaines', content: "'Andika', Roboto, sans-serif", ui: null },
    { key: 'roboto', label: 'Roboto', note: 'La police d’Android', stack: "Roboto, 'RobotoW', 'Andika', sans-serif" },
    { key: 'helvetica', label: 'Helvetica', note: 'Sur Android : Arimo, son équivalent libre', stack: "'Helvetica Neue', Helvetica, 'ArimoW', 'Andika', sans-serif" },
    { key: 'systeme', label: 'Police du téléphone', note: 'Celle des réglages du téléphone (sur Samsung : SamsungOne en général)', stack: "system-ui, sans-serif" },
    { key: 'krugla', label: 'Croogla 4F (Krugla)', note: 'Police de la charte Egno · les lettres africaines (ɛ, ɔ, ʋ, ẹ…) s’affichent en Andika', stack: "'Croogla W', 'Andika', sans-serif" },
    { key: 'notosans', label: 'Noto Sans', note: 'Très lisible, toutes les langues', stack: "'Noto Sans W', 'Andika', sans-serif" },
    { key: 'notoserif', label: 'Noto Serif', note: 'Avec empattements, style livre', stack: "'Noto Serif W', 'Andika', serif" },
    { key: 'inter', label: 'Inter', note: 'Moderne et nette', stack: "'Inter W', 'Andika', sans-serif" },
    { key: 'firasans', label: 'Fira Sans', note: 'Douce et lisible', stack: "'Fira Sans W', 'Andika', sans-serif" },
    { key: 'montserrat', label: 'Montserrat', note: 'Géométrique, style affiche', stack: "'Montserrat W', 'Andika', sans-serif" },
    { key: 'merriweather', label: 'Merriweather', note: 'Confortable pour la lecture', stack: "'Merriweather W', 'Andika', serif" },
    { key: 'charis', label: 'Charis SIL', note: 'Classique, faite pour les langues africaines', stack: "'Charis SIL W', 'Andika', serif" },
    { key: 'gentium', label: 'Gentium Book Plus', note: 'Élégante, style recueil', stack: "'Gentium Book Plus W', 'Andika', serif" },
    { key: 'garamond', label: 'EB Garamond', note: 'Style Bible ancienne', stack: "'EB Garamond W', 'Andika', serif" },
    { key: 'sourcesans', label: 'Source Sans 3', note: 'Simple et claire', stack: "'Source Sans 3 W', 'Andika', sans-serif" }
  ];
  var UILANGS = [['fr', 'Français'], ['en', 'English']];
  var uiLang = (function () { try { return JSON.parse(localStorage.getItem('cc.uiLang')) || 'fr'; } catch (e) { return 'fr'; } })();
  if (window.MonEccI18n) window.MonEccI18n.set(uiLang);
  function setUiLang(l) {
    if (l === uiLang) return;
    uiLang = l; try { localStorage.setItem('cc.uiLang', JSON.stringify(l)); } catch (e) {}
    location.hash = '#parametres'; location.reload();
  }
  var SIZES = [
    { key: 'petit', label: 'Petit', px: 15 },
    { key: 'normal', label: 'Normal', px: 18 },
    { key: 'grand', label: 'Grand', px: 22 },
    { key: 'xgrand', label: 'Plus grand', px: 27 }
  ];

  // ---------- stockage ----------
  function load(key, def) {
    try { var v = localStorage.getItem('cc.' + key); return v ? JSON.parse(v) : def; } catch (e) { return def; }
  }
  function save(key, val) {
    try { localStorage.setItem('cc.' + key, JSON.stringify(val)); } catch (e) {}
    if (['favs', 'notes', 'settings', 'profile', 'lastRead'].indexOf(key) >= 0 && window.MonEccSync) window.MonEccSync.changed();
  }
  var settings = Object.assign({ size: 'normal', lang: 'ewe', theme: 'auto', font: 'andika' }, load('settings', {}));
  if (LANGS.indexOf(settings.lang) < 0) settings.lang = 'ewe';
  var favs = load('favs', []).filter(function (id) { return BY_ID[id]; });
  var recent = load('recent', []);
  var notes = load('notes', []);
  var lastRead = load('lastRead', null);
  var profile = load('profile', null);
  if (profile && profile.grade === 'Membre') { profile.grade = 'Fidèle'; save('profile', profile); } // v0.0.56
  var PAYS = window.PAYS || [];
  function flag(cc) { return String.fromCodePoint.apply(null, cc.toUpperCase().split('').map(function (c) { return 127397 + c.charCodeAt(0); })); }
  function paysOf(cc) { return PAYS.filter(function (p) { return p[0] === cc; })[0]; }

  function applySettings() {
    var s = SIZES.filter(function (x) { return x.key === settings.size; })[0] || SIZES[1];
    document.documentElement.style.setProperty('--lyrics', s.px + 'px');
    var f = FONTS.filter(function (x) { return x.key === settings.font && (x.stack || x.content); })[0] || FONTS[0];
    document.documentElement.style.setProperty('--font', f.content || f.stack);
    if (f.stack) document.documentElement.style.setProperty('--font-ui', f.stack);
    else document.documentElement.style.removeProperty('--font-ui');
    var dark = settings.theme === 'dark' || (settings.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  }
  applySettings();

  // ---------- outils ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var FOLD = { 'ɖ': 'd', 'ƒ': 'f', 'ɣ': 'g', 'ŋ': 'n', 'ɔ': 'o', 'ɛ': 'e', 'ʋ': 'v', 'œ': 'oe', 'æ': 'ae', '’': "'", '‘': "'" };
  function fold(s) {
    s = String(s).toLowerCase().replace(/[ɖƒɣŋɔɛʋœæ’‘]/g, function (c) { return FOLD[c]; });
    return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
  }
  D.hymns.forEach(function (h) { h._t = fold(h.title); h._x = fold(h.text.replace(/\n/g, ' ')); });
  // Goun Tome 2 (Ohanwe Awetọ 2) : cantiques saisis en texte
  var T2D = window.T2DATA || { hymns: [], sections: [], skips: [], max: 430 };
  // v0.0.56 : cantiques goun ajoutés en ligne (goun.json), gardés sur le téléphone
  (function () {
    var extra = load('gounExtra', null), have = {};
    T2D.hymns.forEach(function (x) { have[String(x.label)] = 1; });
    if (extra && extra.hymns) extra.hymns.forEach(function (x) { if (x && x.label && x.text && !have[String(x.label)]) { T2D.hymns.push(x); have[String(x.label)] = 1; } });
  })();
  var T2LIST = T2D.hymns.map(function (x) {
    var t1 = BY_ID['goun-' + x.n], ew = BY_ID['ewe-' + x.n], src = t1 || ew;
    var eq = Object.assign({}, src && src.eq ? src.eq : {});
    if (ew) eq.ewe = ew.id;
    delete eq.goun;
    var h = { id: 'goun2-' + String(x.label).replace(' bis', 'b'), lang: 'goun', n: x.n, label: String(x.label), title: x.title, sub: x.sub, note: x.note, text: x.text, tome2: true, eq: eq };
    h._t = fold(h.title); h._x = fold(h.text.replace(/\n/g, ' '));
    BY_ID[h.id] = h;
    return h;
  });
  // v0.0.32 : un seul recueil Goun — Tome 1 et Tome 2 fusionnés.
  // Même numérotation : le texte du Tome 2 (nouvelle édition) passe devant, sauf s'il est incomplet ou difficile à lire.
  (function () {
    var byLabel = {};
    BOOK.goun.forEach(function (h) { if (!h.univ) byLabel[h.label] = h; });
    T2LIST.forEach(function (t) {
      var h1 = byLabel[t.label];
      t.tome2 = false;
      if (h1) {
        t.merged = h1.id;
        if (!t.note) { h1.text1 = h1.text; h1.title = t.title; h1.text = t.text; if (t.sub) h1.sub = t.sub; h1._t = fold(h1.title); h1._x = fold(h1.text.replace(/\n/g, ' ')); }
      } else { BOOK.goun.push(t); byLabel[t.label] = t; }
    });
    // v0.0.56 : numérotation complète 1 à 430 ; les numéros sans texte ont une page vide
    var seen = {};
    BOOK.goun.forEach(function (h) { if (!h.univ) seen[parseInt(h.label, 10)] = 1; });
    for (var n = 1; n <= (T2D.max || 430); n++) if (!seen[n]) {
      var v = { id: 'gounv-' + n, lang: 'goun', n: n, label: String(n), title: '', text: '', empty: true, eq: {}, _t: '', _x: '' };
      BY_ID[v.id] = v; BOOK.goun.push(v);
    }
    // le n°5 universel garde sa place, juste après le n°5
    function key(h) { return h.univ ? 10.5 : parseInt(h.label, 10) * 2 + (/bis/.test(h.label) ? 1 : 0); }
    BOOK.goun.sort(function (a, b) { return key(a) - key(b); });
  })();
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.hidden = true; }, 2000);
  }
  favs = load('favs', []).filter(function (id) { return BY_ID[id]; });
  function isFav(id) { return favs.indexOf(id) >= 0; }
  function toggleFav(id) {
    if (isFav(id)) { favs = favs.filter(function (x) { return x !== id; }); toast('Retiré des favoris'); }
    else { favs.unshift(id); toast('Ajouté à tes favoris ♥'); }
    save('favs', favs);
    return isFav(id);
  }
  function addRecent(id) {
    recent = [id].concat(recent.filter(function (x) { return x !== id; })).slice(0, 30);
    save('recent', recent);
  }
  function shareText(txt, title) {
    if (NATIVE && NATIVE.share) { NATIVE.share(txt); return; }
    if (navigator.share) { navigator.share({ title: title || 'Mon ECC', text: txt }).catch(function () {}); return; }
    try { navigator.clipboard.writeText(txt).then(function () { toast('Texte copié'); }, function () { toast('Partage indisponible ici'); }); } catch (e) { toast('Partage indisponible ici'); }
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

  var I = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    text: '<svg viewBox="0 0 24 24"><path d="M4 18L9 6l5 12M5.8 14h6.4M15 18l3-7 3 7M15.9 16h4.2"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    bell: '<svg viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19M12 6.5v6M9.5 8.8h5"/></svg>',
    music: '<svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    church: '<svg viewBox="0 0 24 24"><path d="M12 2.5v4M10 4.5h4M6 21V11l6-4.5 6 4.5v10M3 21h18M10 21v-4a2 2 0 0 1 4 0v4"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
    burger: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>'
  };
  var THEME_ICONS = { star: '⭐', ring: '💍', baby: '👶', people: '👥', fire: '🔥', flame: '🕯', church: '⛪', hands: '🙌', heart: '🤲', dove: '🕊', cross: '✝', shield: '🛡', leaf: '🌿', book: '📖', cup: '🍷', palm: '🌴', sun: '🌅', clock: '⏳', moon: '🌙', globe: '🌍', music: '🎵', pray: '🙏' };

  function row(h, extra) {
    if (h.empty) return '<a class="row empty" href="#h-' + h.id + '"><span class="num ' + h.lang + '">' + esc(h.label) + '</span><span class="t"><b>Pas encore disponible</b><small>' + LANG[h.lang].name + '</small></span>' + I.chev + '</a>';
    return '<a class="row' + (h.univ ? ' univ' : '') + '" href="#h-' + h.id + '"><span class="num ' + (h.univ ? 'univ' : h.lang) + '">' + esc(h.label) + '</span>' +
      '<span class="t"><b>' + esc(h.title) + (h.univ ? ' <span class="ubadge">Universel</span>' : '') + '</b><small>' + (extra || (h.univ ? 'Spécial universel · même texte dans tous les recueils' : LANG[h.lang].name + (h.tome2 ? ' · Tome 2' : ''))) + '</small></span>' +
      (isFav(h.id) ? I.heart.replace('<svg ', '<svg class="fav" ') : '') + I.chev + '</a>';
  }

  // ---------- barre du haut ----------
  function setTop(title, sub, opts) {
    opts = opts || {};
    if (title === 'Mon ECC') $('#topTitle').innerHTML = '<img class="wmk" src="img/monecc-nom-blanc.png" alt="Mon ECC">'; else $('#topTitle').textContent = title;
    $('#topSub').textContent = sub || '';
    $('#topSub').hidden = !sub;
    $('#topSub').classList.toggle('homesub', !!opts.isHome);
    $('#backBtn').hidden = !opts.back;
    $('#homeBtn').hidden = !!opts.isHome;
    var cb = $('#comBtn'); if (cb) cb.hidden = !opts.isHome;
    $('#topActions').innerHTML = opts.actions || '';
  }
  $('#backBtn').addEventListener('click', function () {
    if (history.length > 1) history.back(); else location.hash = '#accueil';
  });
  function setTab(name) {
    $$('#tabbar a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-tab') === name); });
  }

  // ---------- feuille du bas ----------
  function openSheet(html) { $('#sheetBody').innerHTML = html; $('#sheet').hidden = false; }
  function closeSheet() { $('#sheet').hidden = true; }
  $('#sheet').addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeSheet(); });
  function sizeSheet() {
    openSheet('<b style="font-size:17px">Taille du texte</b><div class="seg" style="margin-top:14px">' +
      SIZES.map(function (s) { return '<button data-size="' + s.key + '" class="' + (settings.size === s.key ? 'on' : '') + '">' + s.label + '</button>'; }).join('') +
      '</div><button class="btn ghost" data-close>Fermer</button>');
    $$('#sheetBody [data-size]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.size = b.getAttribute('data-size'); save('settings', settings); applySettings();
        $$('#sheetBody [data-size]').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
  }

  // ================= ACCUEIL =================
  var lastQuery = '';
  function viewHome() {
    setTab('home');
    setTop(greeting(), 'Mon ECC · ' + JOURS[new Date().getDay()].replace('.', '') + ' ' + new Date().getDate() + ' ' + MOIS[new Date().getMonth()], { isHome: true });
    view.innerHTML = bannerHtml() + '<div id="liveBox">' + liveCardHtml() + '</div>' +
      '<div id="homeTop">' + updateCardHtml() + iosHintHtml() + waHelloHtml() + profilCardHtml() + '</div><div id="homeExtra">' + homeExtra() + '</div>';
    startBanner(); startShopBanner(); startMusBanner();
    var ib = $('#inviteBtn'); if (ib) ib.addEventListener('click', inviteFrere);
    clearInterval(liveTimer); liveTimer = setInterval(refreshLiveCard, 30000);
    bindHomeTop();
    var wh = $('#whcard');
    if (wh) {
      $('#whGo').addEventListener('click', function () { save('waHello', Date.now()); setTimeout(function () { var c = $('#whcard'); if (c) c.remove(); }, 600); });
      $('#whX').addEventListener('click', function () { save('waHelloLater', Date.now()); wh.remove(); });
    }
    var pc = $('#pcard');
    if (pc) {
      $('#pcGo').addEventListener('click', function () { location.hash = '#profil'; });
      $('#pcX').addEventListener('click', function () { save('profilCardOff', Date.now()); pc.remove(); });
    }
  }
  // v0.0.55 : après l'inscription, proposer (une fois, sans obligation) d'écrire à Mon ECC sur WhatsApp
  function waHelloHtml() {
    if (!profile || profileIncomplete() || load('waHello', 0)) return '';
    var later = load('waHelloLater', 0); if (later && Date.now() - later < 7 * 864e5) return '';
    var p = profile, lieu = [p.paroisse, p.quartier, p.ville].filter(function (x) { return x && x !== 'Pas encore de paroisse'; }).join(', ');
    var txt = 'ALLÉLUIA ! Je viens de m\'inscrire sur Mon ECC 🙏\n' + p.nom + (lieu ? ', ' + lieu : '') + '.';
    return '<div class="card pcard" id="whcard"><button class="pcx" id="whX" aria-label="Plus tard">' + I.x + '</button><b>Reste en contact avec Mon ECC</b>' +
      '<p>Envoie-nous un petit message : tu recevras les nouveautés et les informations de l’Église sur WhatsApp.</p>' +
      '<a class="btn wa big" id="whGo" href="' + WA + '?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">Écrire à Mon ECC sur WhatsApp</a></div>';
  }
  function profileIncomplete() {
    var p = profile || {};
    return !(p.nom && p.tel && p.sexe && p.paroisse && (p.quartier || p.paroisse === 'Pas encore de paroisse') && p.ville && p.pays && p.grade && p.naissance);
  }
  function profilCardHtml() {
    if (!profile || (profile.sexe && profile.grade && profile.naissance)) return '';
    var off = load('profilCardOff', 0); if (off && Date.now() - off < 14 * 864e5) return '';
    return '<div class="card pcard" id="pcard"><button class="pcx" id="pcX" aria-label="Fermer">' + I.x + '</button><b>Complète ton profil</b><p>Ajoute ton sexe, ton âge et ton grade dans l’Église : 30 secondes, et Mon ECC s’adapte mieux à toi.</p><button class="btn primary" id="pcGo" type="button">Compléter mon profil</button></div>';
  }
  // barre de recherche des cantiques (page Cantiques)
  function searchHtml() {
    return '<section class="hero slim"><h1>Quel cantique ? <small>5 langues</small></h1>' +
      '<label class="searchbox">' + I.search +
      '<input id="q" type="search" inputmode="search" autocomplete="off" placeholder="Numéro ou mots du cantique" value="' + esc(lastQuery) + '">' +
      '<button class="clear" id="qclear" aria-label="Effacer"' + (lastQuery ? '' : ' hidden') + '>' + I.x + '</button><button class="mic" id="qmic" type="button" aria-label="Recherche vocale">' + I.mic + '</button></label></section>';
  }
  function bindSearch() {
    var q = $('#q');
    q.addEventListener('input', function () { lastQuery = q.value; $('#qclear').hidden = !q.value; renderResults(); });
    $('#qclear').addEventListener('click', function (e) { e.preventDefault(); q.value = ''; lastQuery = ''; $('#qclear').hidden = true; renderResults(); q.focus(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') q.blur(); });
    $('#qmic').addEventListener('click', function (e) {
      e.preventDefault();
      voiceSearch(function (alts) { var v = null; alts.forEach(function (t) { var q = spokenToQuery(t); if (v == null && /^\d+$/.test(q)) v = q; }); if (v == null) v = spokenToQuery(alts[0]); var qq = $('#q'); if (!qq) return; qq.value = v; lastQuery = v; $('#qclear').hidden = !v; renderResults(); qq.blur(); });
    });
    renderResults();
  }

  function espaceHtml() {
    var PIN = '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';
    var LIVE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4M8.8 8.8a4.5 4.5 0 0 0 0 6.4M15.2 8.8a4.5 4.5 0 0 1 0 6.4"/></svg>';
    return '<h2 class="section">Mon espace</h2><div class="icongrid ig5 ig4">' +
      iconTile('#programme', '#E5A800', I.church, 'Programme') +
      iconTile('#culte', '#16A34A', LIVE, 'Culte en direct', liveNow() && liveNow().st.phase === 'live') +
      iconTile('#communaute', '#0EA5A0', I.chat, 'Communauté') +
      iconTile('#paroisses', '#E11D48', PIN, 'Paroisses') +
      '</div>' +
      '<h2 class="section">Découvrir</h2>' + discRowHtml();
  }
  // écran d'ouverture : le logo de l'Église n'apparaît qu'ici
  function hideSplash() {
    var sp = document.getElementById('splash'); if (!sp) return;
    var t0 = window.__splashT0 || Date.now(), wait = Math.max(300, 3000 - (Date.now() - t0)); // au moins 3 secondes, avant le code
    setTimeout(function () { sp.classList.add('out'); setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 550); }, wait);
  }
  function cantTileHtml() {
    return '<a class="card canttile" href="#recueils"><span class="cti"><svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></span>' +
      '<span class="ctb"><b>Cantiques</b><small>Rechercher un cantique · 5 recueils</small></span><span class="ctsearch">' + I.search + '</span></a>';
  }
  function recBodyHtml() {
    var n = function (lg) { return BOOK[lg].filter(function (h) { return !h.univ && !h.empty; }).length; };
    return '<h2 class="section">Recueils</h2><div class="reclist">' + LANGS.map(function (lg) {
      return '<a class="card recbig" href="' + (lg === 'goun' ? '#goun' : '#livre-' + lg) + '"><span class="pill ' + lg + '">' + LANG[lg].short + '</span><span class="rb"><b>' + LANG[lg].name + '</b><small>' + n(lg) + ' cantiques' + (lg === 'goun' ? ' · Tomes 1 et 2 réunis' : '') + '</small></span>' + I.chev + '</a>';
    }).join('') + '</div>' +
      '<div class="two-btn" style="margin-top:14px"><a class="btn primary" href="#themes">Cantiques par thème</a><a class="btn ghost" href="#favoris">Mes favoris</a></div>' +
      '<a class="progline" href="#cantiques-jour" style="margin-top:12px">' + I.music + '<span>Cantiques du jour</span>' + I.chev + '</a>' +
      '<a class="progline" href="#recents" style="margin-top:8px">' + I.music + '<span>Consultés récemment</span>' + I.chev + '</a>';
  }
  function viewRecueils() {
    setTab('themes');
    setTop('Cantiques', 'Recherche et recueils en 5 langues', { back: true });
    view.innerHTML = searchHtml() + '<div id="results"></div><div id="recExtra"></div>';
    bindSearch();
  }
  function langBtn(lang, h) {
    if (!h) return '<button class="lang-btn ' + lang + '" disabled><span class="code">' + LANG[lang].short + '</span><span class="t">Pas de cantique à ce numéro</span></button>';
    return '<button class="lang-btn ' + lang + '" data-go="' + h.id + '"><span class="code">' + LANG[lang].short + '</span><span class="t">' + esc(h.title) + '</span></button>';
  }

  function renderResults() {
    var raw = lastQuery.trim();
    var res = $('#results'), extra = $('#recExtra');
    if (!res || !extra) return;
    if (!raw) { res.innerHTML = ''; extra.innerHTML = recBodyHtml(); return; }
    extra.innerHTML = '';
    var m = raw.match(/^(\d{1,3})\s*(bis)?$/i);
    if (m) {
      var label = String(parseInt(m[1], 10)) + (m[2] ? ' bis' : '');
      var found = {};
      LANGS.forEach(function (lg) { found[lg] = BOOK[lg].filter(function (h) { return h.label === label && !h.univ && !h.empty; })[0]; });
      var uni = BOOK[settings.lang].filter(function (h) { return h.label === label && h.univ; })[0];
      var html = '<div class="card choice"><div class="choice-title">Cantique<b>n° ' + esc(label) + '</b>Choisis la langue :</div><div class="lang-buttons">' +
        LANGS.map(function (lg) { return langBtn(lg, found[lg]); }).join('') + '</div>';
      var n0 = parseInt(m[1], 10);
      if (false) html += '<a class="lang-btn goun t2btn" href="#h-goun2-' + n0 + '"><span class="code">GOUN T2</span><span class="t">' + esc(BY_ID['goun2-' + n0].title) + '</span></a>';
      var notes = [];
      LANGS.forEach(function (lg) {
        var h = found[lg]; if (!h || !h.eq) return;
        var other = Object.keys(h.eq).filter(function (k) { return BY_ID[h.eq[k]] && BY_ID[h.eq[k]].label !== label; });
        if (!other.length) return;
        notes.push(LANG[lg].name + ' n°' + esc(h.label) + ' = ' + other.map(function (k) {
          return '<a href="#h-' + h.eq[k] + '">' + LANG[k].name + ' n°' + esc(BY_ID[h.eq[k]].label) + '</a>';
        }).join(', '));
      });
      if (notes.length) html += '<div class="eq-note"><b>Même cantique dans les autres recueils :</b><br>' + notes.join('<br>') + '</div>';
      if (uni) html = '<a class="card unicard" href="#h-' + uni.id + '"><span class="ubadge big">Universel</span><b>N° ' + esc(uni.label) + ' — ' + esc(uni.title) + '</b><small>' + esc(uni.sub) + ' · même texte dans les 5 recueils</small></a>' + html;
      res.innerHTML = html + '</div>';
      $$('.lang-btn[data-go]', res).forEach(function (b) {
        b.addEventListener('click', function () { location.hash = '#h-' + b.getAttribute('data-go'); });
      });
      return;
    }
    var f = fold(raw);
    if (f.length < 2) { res.innerHTML = ''; return; }
    var words = f.split(/\s+/).filter(Boolean);
    var order = [settings.lang].concat(LANGS.filter(function (l) { return l !== settings.lang; }));
    var hits = [];
    order.forEach(function (lg) {
      BOOK[lg].forEach(function (h) {
        var inTitle = words.every(function (w) { return h._t.indexOf(w) >= 0; });
        if (inTitle || words.every(function (w) { return h._x.indexOf(w) >= 0; })) hits.push({ h: h, score: inTitle ? 0 : 1 });
      });
    });
    hits.sort(function (a, b) { return a.score - b.score; });
    if (!hits.length) { res.innerHTML = '<div class="empty"><div class="ico">🔎</div><b>Aucun cantique trouvé</b>Essaie un autre mot ou un numéro.</div>'; return; }
    res.innerHTML = '<h2 class="section">' + hits.length + ' résultat' + (hits.length > 1 ? 's' : '') + '</h2><div class="card list">' +
      hits.slice(0, 80).map(function (x) {
        var h = x.h, snippet = '';
        if (x.score) {
          var lines = h.text.split('\n');
          for (var i = 0; i < lines.length; i++) { if (fold(lines[i]).indexOf(words[0]) >= 0) { snippet = lines[i]; break; } }
        }
        return row(h, '<span class="pill ' + h.lang + '">' + LANG[h.lang].short + '</span> ' + esc(snippet || LANG[h.lang].name));
      }).join('') + '</div>';
  }

  function recueilsHtml() {
    var html = '';
    html += '<h2 class="section">Recueils de cantiques</h2><div class="books5">' + LANGS.map(function (lg) {
      return '<a class="card bk" href="' + (lg === 'goun' ? '#goun' : '#livre-' + lg) + '"><span class="pill ' + lg + '">' + LANG[lg].short + '</span><b>' + LANG[lg].name + '</b><small data-count="' + BOOK[lg].filter(function (h) { return !h.univ && !h.empty; }).length + '">' + BOOK[lg].filter(function (h) { return !h.univ && !h.empty; }).length + '</small></a>';
    }).join('') + '</div>';
    return html;
  }
  function iconTile(href, color, icon, label, live) {
    return '<a class="card itile" href="' + href + '"><span class="ti" style="background:' + color + '">' + icon + (live ? '<i class="ilive"></i>' : '') + '</span><b>' + label + '</b></a>';
  }
  function newsBarHtml() {
    var t = isoToday();
    var items = allActus().filter(function (x) { return !x.date || x.date >= t; }).sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); }).slice(0, 6);
    var imgs = allAnnonces().filter(function (a) { return a.img; }).slice(0, 2);
    if (!items.length && !imgs.length) return '';
    var txt = items.map(function (x) { return '<span>' + (x.date ? '<i>' + esc(fmtIso(x.date)) + '</i> ' : '') + esc(x.t) + '</span>'; }).join('<span class="nsep">•</span>');
    return '<a class="newsbar" href="#flash"><span class="nlab">⚡ Flash info</span><span class="ntrack"><span class="nmove">' + txt + '<span class="nsep">•</span>' + txt + '</span></span>' +
      imgs.map(function (a) { return '<img src="' + esc(remoteUrl(a.img)) + '" alt="" onerror="this.remove()">'; }).join('') + '</a>';
  }
  // v0.0.56 : inviter un frère à installer Mon ECC
  function inviteFrere() {
    var nom = profile && profile.nom ? profile.nom.trim().split(/\s+/)[0] : '';
    shareText('ALLÉLUIA ! 🙏 ' + (nom ? nom + ' t’invite' : 'Je t’invite') + ' à installer Mon ECC : les cantiques (Eʋe, Français, Goun, Yoruba, English), la Bible, le programme de l’ECC et la vie de ta paroisse, dans ton téléphone.\n\nC’est gratuit : https://monecc.github.io/telecharger.html', 'Mon ECC');
  }
  function tile(href, color, icon, title, sub) {
    return '<a class="card tile" href="' + href + '"><span class="ti" style="background:' + color + '">' + icon + '</span><span><b>' + title + '</b><small>' + sub + '</small></span></a>';
  }

  var VERSETS = [[43,3,16],[19,23,1],[50,4,13],[20,3,5],[23,41,10],[45,8,28],[24,29,11],[40,11,28],[6,1,9],[19,46,2],[40,6,33],[58,11,1],[45,12,12],[19,121,1],[62,4,8],[43,14,6],[19,27,1],[47,5,17],[49,2,8],[40,5,14],[19,91,1],[33,6,8],[19,37,5],[50,4,6],[45,5,8],[23,40,31],[43,15,13],[19,119,105],[60,5,7],[20,16,3],[66,21,4],[44,1,8],[40,28,20],[19,34,8],[54,4,12],[46,13,4],[51,3,23],[19,100,4],[59,1,5],[43,8,32]];
  function dayIndex() { var d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000) + d.getFullYear() * 400; }
  function verseOfDay() { return VERSETS[dayIndex() % VERSETS.length]; }
  function hymnOfDay() { var b = (BOOK[settings.lang] || BOOK.fr).filter(function (h) { return !h.empty && !h.univ; }); return b[(dayIndex() * 7) % b.length]; }
  function greeting() {
    var h = new Date().getHours();
    var w = h < 12 ? 'Bonjour' : (h < 18 ? 'Bon après-midi' : 'Bonsoir');
    var first = profile && profile.nom ? profile.nom.trim().split(/\s+/)[0] : '';
    return w + (first ? ', ' + first : '');
  }
  function homeExtra() {
    var v = verseOfDay(), hod = hymnOfDay();
    var lj = lectureDuJour(), wh = weekHymns();
    var B = {}, html = '';
    B.cantiques = cantTileHtml();
    if (lj) {
      var s0 = lj.x.d.s[0];
      html += '<div class="daycards"><a class="card daycard" href="#bible-' + s0.r1.b + '-' + s0.r1.c + '-' + s0.r1.v + '"><span class="dk">' + (lj.today ? 'Lecture du jour' : (lj.diff === 1 ? 'Lecture de demain' : 'Prochaine lecture')) + '</span><span class="dv">' + esc(lj.x.d.s.map(function (s) { return s.h + ' · ' + s.r1.label + (s.r2 ? ' + ' + s.r2.label : ''); }).join('\n')) + '</span><span class="dr">' + esc(lj.x.d.fr + ' ' + isoDate(lj.x.d.date).getDate() + ' ' + MOIS[isoDate(lj.x.d.date).getMonth()]) + ' · ' + esc(lj.x.w.theme) + '</span></a>';
    } else {
      html += '<div class="daycards"><a class="card daycard" href="#bible-' + v[0] + '-' + v[1] + '-' + v[2] + '"><span class="dk">Verset du jour</span><span class="dv" id="vod">…</span><span class="dr">' + esc(bookName(v[0])) + ' ' + v[1] + ':' + v[2] + '</span></a>';
    }
    if (wh) {
      html += '<a class="card daycard alt" href="#cantiques-jour"><span class="dk">Cantiques du jour</span><span class="dv cjnums">' + wh.items.map(function (x) { return '<i>' + esc(x.num) + '</i>'; }).join('') + '</span><span class="dr">' + wh.items.length + ' cantiques · ' + LANG[wh.lang].name + ' · tout voir ›</span></a></div>';
    } else {
      html += '<a class="card daycard alt" href="#h-' + hod.id + '"><span class="dk">Cantique du jour</span><span class="dv">' + esc(hod.title) + '</span><span class="dr">' + LANG[hod.lang].name + ' n°' + esc(hod.label) + '</span></a></div>';
    }
    B.jour = html; html = '';
    if (!lj) loadBook(v[0], function (ch) { var el = $('#vod'); if (el) { var t = (ch[v[1] - 1] || [])[v[2] - 1] || ''; el.textContent = t.length > 150 ? t.slice(0, 147) + '…' : t; } });
    // v0.0.60.1 : plus de ligne « Ma paroisse · Consultés récemment · Inviter » ; flash info, boutique et chants remontent
    var nb = newsBarHtml();
    var stH = statutsHtml(); B.flash = stH || nb || '';
    B.boutique = shopHomeHtml();
    B.chants = musicBandHtml();
    var up = upcoming().slice(0, 3);
    B.rappels = up.length ? '<h2 class="section">Prochains rappels</h2>' + up.map(noteCard).join('') : '';
    // v0.0.60.1 : l'ordre et les blocs de l'accueil se règlent depuis le site (contenu.json « accueil »), sans mise à jour
    var A = (REMOTE && REMOTE.accueil) || {}, hide = Array.isArray(A.masquer) ? A.masquer : [];
    var order = (Array.isArray(A.ordre) && A.ordre.length ? A.ordre : []).concat(HOME_ORDER).filter(function (k, i, a) { return B.hasOwnProperty(k) && a.indexOf(k) === i; });
    // v0.0.60.2 : tout l'accueil tient sur un écran ; boutique et chants côte à côte
    var keys = order.filter(function (k) { return hide.indexOf(k) < 0 && B[k]; }), out = '';
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], n = keys[i + 1];
      if ((k === 'boutique' && n === 'chants') || (k === 'chants' && n === 'boutique')) { out += '<div class="hduo">' + B[k] + B[n] + '</div>'; i++; }
      else out += B[k];
    }
    return out;
  }
  var HOME_ORDER = ['cantiques', 'jour', 'flash', 'boutique', 'chants', 'rappels'];
  // v0.0.60.2 : petits réglages d'affichage envoyés depuis le site (contenu.json « css »), sans mise à jour
  // v0.0.60.5 : petites améliorations envoyées à distance (contenu.json « js »), sans réinstaller l'appli
  var remoteJsDone = '';
  function applyRemoteJs() {
    var js = REMOTE && typeof REMOTE.js === 'string' ? REMOTE.js.slice(0, 60000) : '';
    if (!js || js === remoteJsDone) return; remoteJsDone = js;
    try { new Function('MonECC', js)(window.MonECC); } catch (e) {}
  }
  function applyRemoteCss() {
    setTimeout(applyRemoteJs, 0);
    var css = REMOTE && typeof REMOTE.css === 'string' ? REMOTE.css.slice(0, 20000) : '';
    var el = document.getElementById('remoteCss');
    if (!el) { el = document.createElement('style'); el.id = 'remoteCss'; document.head.appendChild(el); }
    if (el.textContent !== css) el.textContent = css;
  }
  // tous les cantiques programmés de la semaine (un par jour, du mercredi au mardi)
  function weekHymns() {
    var t = isoToday(), wk = weekOf(t), country, list, w, idx = 0;
    var lang = (profile && LANGS.indexOf(profile.langue) >= 0) ? profile.langue : settings.lang;
    if (wk) { country = (lang === 'yo' || lang === 'en') ? 'nigeria' : 'benin'; w = wk.w; list = w.hymns && w.hymns[country]; idx = wk.idx; }
    else {
      var pn = (E.tb2027 && E.tb2027.pn) || [], tt = isoDate(t);
      for (var i = 0; i < pn.length; i++) {
        var st = isoDate(pn[i].days[0].date); st.setDate(st.getDate() - ((st.getDay() + 4) % 7));
        var en = new Date(st); en.setDate(en.getDate() + 6);
        if (tt >= st && tt <= en) { w = pn[i]; idx = Math.round((tt - st) / 86400000); break; }
      }
      country = 'benin'; list = w && w.hymns;
    }
    if (!list || !list.length) return null;
    var items = list.map(function (num) {
      var href = progTarget(country, num, lang) || progTarget(country, num, country === 'nigeria' ? 'yo' : 'goun') || progTarget(country, num, 'ewe');
      var h = href && href.indexOf('#h-') === 0 ? BY_ID[href.slice(3)] : null;
      return { num: num, href: href || '', title: h ? h.title : (href ? 'Goun Tome 2 n°' + num : 'Cantique n°' + num), sub: h ? LANG[h.lang].name + (h.tome2 ? ' T2' : '') + ' n°' + h.label : '' };
    });
    return { w: w, country: country, lang: lang, items: items, today: idx % items.length };
  }
  function viewCantiquesJour() {
    setTab('themes');
    var wh = weekHymns();
    setTop('Cantiques du jour', wh && wh.w.theme ? wh.w.theme : 'Programme de la semaine', { back: true });
    if (!wh) { view.innerHTML = '<div class="empty"><div class="ico">🎵</div><b>Pas de programme cette semaine</b>Les cantiques programmés apparaîtront ici.</div>'; return; }
    view.innerHTML = '<div class="banner">Les cantiques programmés pour le culte, dans ta langue (' + LANG[wh.lang].name + '). Touche un cantique pour l’ouvrir.</div>' +
      '<div class="cjlist">' + wh.items.map(function (x) {
        return '<a class="card cjrow" href="' + esc(x.href || '#recueils') + '"><span class="cjn">' + esc(x.num) + '</span><span class="cjb"><b>' + esc(x.title) + '</b>' + (x.sub ? '<em>' + esc(x.sub) + '</em>' : '') + '</span>' + I.chev + '</a>';
      }).join('') + '</div>' +
      '<a class="progline" href="#tb-pn" style="margin-top:12px">' + I.church + '<span>Textes bibliques et programme complet</span>' + I.chev + '</a>';
  }

  function viewBook(lang) {
    setTab('themes');
    setTop('Recueil ' + LANG[lang].name, BOOK[lang].filter(function (h) { return !h.univ && !h.empty; }).length + ' cantiques + le n°5 universel', { back: true });
    var all = BOOK[lang];
    view.innerHTML = '<label class="searchbox card booksearch">' + I.search + '<input id="bkq" type="search" autocomplete="off" placeholder="Chercher en ' + esc(LANG[lang].name) + ' : numéro ou mots"></label>' +
      '<div class="card list" id="bklist"></div>';
    var box = $('#bklist'), inp = $('#bkq'), CH = 120, t = null;
    function draw(q) {
      q = fold(q || '').trim();
      var list = !q ? all : all.filter(function (h) {
        if (/^\d+$/.test(q)) return String(parseInt(h.label, 10)) === q || h.label === q;
        return !h.empty && (h._t.indexOf(q) >= 0 || h._x.indexOf(q) >= 0);
      });
      if (!list.length) { box.innerHTML = '<p class="muted" style="padding:16px">Aucun cantique trouvé dans ce recueil.</p>'; return; }
      // affichage par morceaux : la liste goun compte plus de 430 lignes
      box.innerHTML = list.slice(0, CH).map(function (h) { return row(h); }).join('');
      var i = CH;
      (function more() { if (i >= list.length || inp.value !== cur) return; box.insertAdjacentHTML('beforeend', list.slice(i, i + CH).map(function (h) { return row(h); }).join('')); i += CH; setTimeout(more, 30); })();
    }
    var cur = '';
    inp.oninput = function () { clearTimeout(t); t = setTimeout(function () { cur = inp.value; draw(cur); }, 160); };
    draw('');
  }

  // ================= CANTIQUE =================
  function renderLyrics(text) {
    var TAG = /^(refrain|gbugbɔgadzi|gbugbɔ gadzi|chœur|choeur|bẹji|solo|chorus)\s*:?/i;
    return text.split(/\n\s*\n/).map(function (st) {
      var lines = st.split('\n');
      var isRef = TAG.test(lines[0].trim());
      var out = lines.map(function (l) {
        var t = l.trim();
        if (!t) return '';
        if (/^(refrain|gbugbɔgadzi|gbugbɔ gadzi|chœur|choeur|bẹji|solo|chorus)\s*:?\s*$/i.test(t)) return '<span class="line tag">' + esc(t.replace(/:$/, '')) + '</span>';
        var tm = t.match(/^(bẹji|refrain|gbugbɔgadzi|chœur|choeur|chorus)\s*:\s*(.+)$/i);
        if (tm) return '<span class="line tag">' + esc(tm[1]) + '</span><span class="line">' + esc(tm[2]) + '</span>';
        if (/^(amen|amin|niṣẹ)\b/i.test(t)) return '<span class="line amen">' + esc(t) + '</span>';
        if (/^(bis|ter|\/\/:?|:\/\/)$/i.test(t)) return '<span class="line rep">' + esc(t) + '</span>';
        var vm = t.match(/^(\d{1,2})\s*[.\-–]\s*(.*)$/);
        var body = esc(vm ? vm[2] : t).replace(/\((bis|ter|x\s?\d|\d\s?x|\d+ fois)\)/gi, '<span class="rep">($1)</span>');
        return '<span class="line">' + (vm ? '<span class="vn">' + vm[1] + '</span>' : '') + body + '</span>';
      }).join('');
      return '<div class="stanza' + (isRef ? ' refrain' : '') + '">' + out + '</div>';
    }).join('');
  }

  function viewHymn(id) {
    var h = BY_ID[id];
    if (h && h.merged && BY_ID[h.merged]) { id = h.merged; h = BY_ID[id]; }
    if (!h) { location.replace('#accueil'); return; }
    if (!h.empty) addRecent(id);
    setTab('themes');
    var list = h.tome2 ? T2LIST : BOOK[h.lang], idx = list.indexOf(h);
    var prev = list[idx - 1], next = list[idx + 1];
    if (h.empty) {
      setTop(LANG[h.lang].name + ' n°' + h.label, 'Recueil ' + LANG[h.lang].name, { back: true });
      view.innerHTML = '<div class="card hymn-head emptyhymn"><div class="meta"><span class="pill ' + h.lang + '">' + LANG[h.lang].short + '</span></div><h1>N° ' + esc(h.label) + '</h1>' +
        '<p class="muted">Ce cantique n’est pas encore disponible en goun. Il apparaîtra ici dès qu’il sera ajouté.</p></div>' +
        '<div class="hymn-nav"><button id="prevBtn"' + (prev ? '' : ' disabled') + '><small>‹ Précédent</small><b>' + (prev ? 'N° ' + esc(prev.label) : '—') + '</b></button>' +
        '<button id="nextBtn"' + (next ? '' : ' disabled') + '><small>Suivant ›</small><b>' + (next ? 'N° ' + esc(next.label) : '—') + '</b></button></div>';
      var go = function (x) { if (x) location.replace('#h-' + x.id); };
      $('#prevBtn').onclick = function () { go(prev); }; $('#nextBtn').onclick = function () { go(next); };
      swipe(function (dir) { go(dir > 0 ? prev : next); });
      return;
    }
    setTop((h.univ ? 'Universel' : LANG[h.lang].name + (h.tome2 ? ' T2' : '')) + ' n°' + h.label, h.univ ? 'Spécial universel' : (h.tome2 ? 'Goun · Tome 2 (Ohanwe Awetọ 2)' : 'Recueil ' + LANG[h.lang].name + (h.lang === 'goun' ? ' · Tome 1' : '')), {
      back: true,
      actions: '<button class="icon-btn" id="sizeBtn" aria-label="Taille du texte">' + I.text + '</button>' +
        '<button class="icon-btn' + (isFav(id) ? ' on' : '') + '" id="favTop" aria-label="Favori">' + I.heart + '</button>'
    });
    var seg = '<div class="seg">' + LANGS.map(function (lg) {
      var target = lg === h.lang ? h.id : (h.eq && h.eq[lg]);
      return '<button class="' + (lg === h.lang ? 'on' : '') + '" data-go="' + (target || '') + '"' + (target ? '' : ' disabled') + '>' + LANG[lg].short + '</button>';
    }).join('') + '</div>';
    if (h.univ) seg = '<div class="unibanner"><span class="ubadge big">Universel</span>Ce cantique se chante de la même façon dans les 5 recueils (Eʋe, Français, Goun, Yoruba, English).</div>';
    var missing = h.univ ? [] : LANGS.filter(function (lg) { return lg !== h.lang && !(h.eq && h.eq[lg]); });
    var noeq = missing.length ? '<div class="noeq">Pas encore lié en : ' + missing.map(function (l) { return LANG[l].short; }).join(', ') + '</div>' : '';
    view.innerHTML = seg + noeq +
      '<div class="card hymn-head"><div class="meta">' + (h.univ ? '<span class="ubadge">Universel</span>' : '<span class="pill ' + h.lang + '">' + LANG[h.lang].short + '</span>') + '<span class="bignum">N° ' + esc(h.label) + '</span></div>' +
      '<h1>' + esc(h.title) + '</h1>' + (h.sub ? '<div class="sub">' + esc(h.sub) + '</div>' : '') + (h.ref ? '<div class="ref">' + (h.univ ? '' : 'Référence : ') + esc(h.ref) + '</div>' : '') +
      '<div class="likebar"><button class="like' + (isFav(id) ? ' on' : '') + '" id="likeBtn">' + I.heart + '<span>' + (isFav(id) ? 'Dans mes favoris' : 'J\'aime') + '</span></button>' +
      '<button class="like ghost" id="shareHymn">' + I.share + '<span>Partager</span></button><button class="like ghost" id="cultBtn">⛪<span>Mode culte</span></button></div></div>' +

      (h.note ? '<div class="banner warn">⚠ ' + esc(h.note) + '</div>' : '') +
      '<article class="card lyrics">' + renderLyrics(h.text) + '</article>' +
      '<div class="hymn-nav"><button id="prevBtn"' + (prev ? '' : ' disabled') + '><small>‹ Précédent</small><b>' + (prev ? 'N° ' + esc(prev.label) + (prev.univ ? ' · Universel' : '') : '—') + '</b></button>' +
      '<button id="nextBtn"' + (next ? '' : ' disabled') + '><small>Suivant ›</small><b>' + (next ? 'N° ' + esc(next.label) + (next.univ ? ' · Universel' : '') : '—') + '</b></button></div>';
    $$('.seg button', view).forEach(function (b) {
      b.addEventListener('click', function () { var g = b.getAttribute('data-go'); if (g && g !== h.id) location.replace('#h-' + g); });
    });
    function refreshFav() {
      var on = isFav(id);
      $('#favTop').classList.toggle('on', on);
      $('#likeBtn').classList.toggle('on', on);
      $('#likeBtn span').textContent = on ? 'Dans mes favoris' : 'J\'aime';
    }
    function popEl(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    $('#favTop').addEventListener('click', function () { toggleFav(id); refreshFav(); popEl($('#favTop')); popEl($('#likeBtn')); });
    $('#likeBtn').addEventListener('click', function () { toggleFav(id); refreshFav(); popEl($('#likeBtn')); popEl($('#favTop')); });
    $('#sizeBtn').addEventListener('click', sizeSheet);
    $('#shareHymn').addEventListener('click', function () {
      var full = h.title + ' — ' + LANG[h.lang].name + ' n°' + h.label + '\n\n' + h.text + '\n\n— Mon ECC';
      openSheet('<b style="font-size:17px">Partager le cantique</b><p class="muted" style="margin:4px 0 12px">' + esc(LANG[h.lang].name) + ' n°' + esc(h.label) + ' · ' + esc(h.title) + '</p>' +
        '<div class="share-row"><button class="shbtn img" id="hImg"><span>🖼</span>En image</button><button class="shbtn wa" id="hWa"><span>🟢</span>WhatsApp</button><button class="shbtn" id="hAll"><span>📤</span>Partager</button><button class="shbtn" id="hCp"><span>📋</span>Copier</button></div><button class="btn ghost" data-close style="margin-top:8px">Fermer</button>');
      $('#hImg').addEventListener('click', function () { closeSheet(); shareHymnImage(h); });
      $('#hWa').addEventListener('click', function () { openExt('https://wa.me/?text=' + encodeURIComponent(full)); closeSheet(); });
      $('#hAll').addEventListener('click', function () { shareText(full, h.title); closeSheet(); });
      $('#hCp').addEventListener('click', function () { copyText(full); closeSheet(); });
    });
    $('#cultBtn').addEventListener('click', function () { modeCulte(h); });
    if (prev) $('#prevBtn').addEventListener('click', function () { location.replace('#h-' + prev.id); });
    if (next) $('#nextBtn').addEventListener('click', function () { location.replace('#h-' + next.id); });
    swipe(function (dir) { var t = dir > 0 ? prev : next; if (t) location.replace('#h-' + t.id); });
  }

  // ---------- v0.0.56 : cantique en image, signé Mon ECC ----------
  function wrapLines(ctx, text, maxW) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      if (!para.trim()) { out.push(''); return; }
      var words = para.split(/\s+/), line = '';
      words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; });
      out.push(line);
    });
    return out;
  }
  function shareCanvas(cv, text, fname) {
    var url;
    try { url = cv.toDataURL('image/png'); } catch (e) { shareText(text); return; }
    if (NATIVE && NATIVE.shareImage) { var ok = false; try { ok = NATIVE.shareImage(url.split(',')[1], text); } catch (e) {} if (ok) return; toast('Image non disponible sur ce téléphone : partage du texte'); shareText(text); return; }
    cv.toBlob(function (blob) {
      try {
        var file = new File([blob], fname, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: text }).catch(function () {}); return; }
      } catch (e) {}
      var a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); toast('Image enregistrée');
    }, 'image/png');
  }
  function shareHymnImage(h) {
    var W = 1080, H = 1350, P = 84, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'), ff = getComputedStyle(document.body).fontFamily || 'sans-serif';
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2A1470'); g.addColorStop(1, '#6A2FD8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.arc(W - 120, 160, 260, 0, 7); c.fill(); c.beginPath(); c.arc(90, H - 90, 200, 0, 7); c.fill();
    c.fillStyle = '#FDE68A'; c.font = '800 34px ' + ff; c.fillText((LANG[h.lang] ? LANG[h.lang].name.toUpperCase() : '') + ' · N° ' + h.label, P, P + 34);
    c.fillStyle = '#fff'; c.font = '800 60px ' + ff;
    var tl = wrapLines(c, h.title, W - 2 * P).slice(0, 3), y = P + 120;
    tl.forEach(function (l) { c.fillText(l, P, y); y += 72; });
    y += 18; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(P, y, 120, 6); y += 50;
    var lines = String(h.text).split('\n').map(function (l) { return l.trim(); });
    var size = 40, wrapped;
    for (; size >= 26; size -= 2) { c.font = '500 ' + size + 'px ' + ff; wrapped = wrapLines(c, lines.join('\n'), W - 2 * P); if (y + wrapped.length * size * 1.35 < H - 150) break; }
    var lh = size * 1.35, maxL = Math.floor((H - 150 - y) / lh);
    if (wrapped.length > maxL) { wrapped = wrapped.slice(0, maxL - 1); wrapped.push('…'); }
    c.fillStyle = '#fff'; c.font = '500 ' + size + 'px ' + ff;
    wrapped.forEach(function (l) { c.fillText(l, P, y); y += lh; });
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, H - 110, W, 110);
    c.fillStyle = '#fff'; c.font = '800 38px ' + ff; c.fillText('Mon ECC', P, H - 44);
    c.font = '500 28px ' + ff; c.fillStyle = 'rgba(255,255,255,.85)'; c.textAlign = 'right'; c.fillText('monecc.github.io', W - P, H - 46); c.textAlign = 'left';
    shareCanvas(cv, h.title + ' — ' + (LANG[h.lang] ? LANG[h.lang].name : '') + ' n°' + h.label + '\n\nPartagé avec Mon ECC : https://monecc.github.io/', 'MonECC-cantique-' + h.label + '.png');
  }

  // ---------- v0.0.56 : mode culte (paroles en très grand, écran allumé) ----------
  var wakeLk = null;
  function keepOn(on) {
    try { if (NATIVE && NATIVE.keepScreenOn) { NATIVE.keepScreenOn(!!on); return; } } catch (e) {}
    try {
      if (on && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { wakeLk = l; }).catch(function () {});
      if (!on && wakeLk) { wakeLk.release(); wakeLk = null; }
    } catch (e) {}
  }
  function modeCulte(h) {
    var sz = load('culteSize', 30), box = document.createElement('div');
    box.id = 'culte';
    box.innerHTML = '<div class="cbar"><b>' + esc((LANG[h.lang] ? LANG[h.lang].name : '') + ' n°' + h.label) + '</b><span><button data-z="-1" aria-label="Plus petit">A−</button><button data-z="1" aria-label="Plus grand">A+</button><button data-x aria-label="Fermer">✕</button></span></div>' +
      '<div class="cbody"><h1>' + esc(h.title) + '</h1><div class="lyrics">' + renderLyrics(h.text) + '</div></div>';
    document.body.appendChild(box);
    function apply() { box.style.setProperty('--cz', sz + 'px'); }
    apply(); keepOn(true);
    function close() { keepOn(false); window.removeEventListener('hashchange', close); if (box.parentNode) box.remove(); }
    box.querySelector('[data-x]').onclick = close;
    $$('[data-z]', box).forEach(function (b) { b.onclick = function () { sz = Math.max(20, Math.min(56, sz + 4 * +b.getAttribute('data-z'))); save('culteSize', sz); apply(); }; });
    window.addEventListener('hashchange', close);
  }

  var swipeHandler = null;
  function swipe(fn) { swipeHandler = fn; }
  (function () {
    var x0 = null, y0, t0;
    view.addEventListener('touchstart', function (e) { if (!swipeHandler) return; var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, { passive: true });
    view.addEventListener('touchend', function (e) {
      if (!swipeHandler || x0 == null) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) > 80 && Math.abs(dy) < 50 && Date.now() - t0 < 600) swipeHandler(dx > 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  })();

  // ================= THÈMES & FAVORIS =================
  var themeLang = settings.lang;
  function viewThemes() {
    setTab('themes');
    setTop('Cantiques', 'Classés par thème', { back: true });
    var th = D.themes[themeLang];
    view.innerHTML =
      '<a class="card tile" href="#favoris" style="margin-bottom:14px"><span class="ti" style="background:#E11D48">' + I.heart + '</span><span><b>Mes favoris</b><small>' + (favs.length ? favs.length + ' cantique' + (favs.length > 1 ? 's' : '') + ' aimé' + (favs.length > 1 ? 's' : '') : 'Touche ♥ sur un cantique pour l\'ajouter') + '</small></span></a>' +
      '<div class="seg small">' + LANGS.map(function (lg) { return '<button data-l="' + lg + '" class="' + (themeLang === lg ? 'on' : '') + '">' + LANG[lg].short + '</button>'; }).join('') + '</div>' +
      '<div class="card list">' + th.map(function (t) {
        return '<a class="row theme-row" href="#theme-' + t.id + '"><span class="ico">' + (THEME_ICONS[t.icon] || '🎵') + '</span><span class="t"><b>' + esc(t.name) + '</b><small>' + t.ids.length + ' cantiques' + (themeLang !== 'fr' ? ' · ' + esc(t.book) : '') + '</small></span>' + I.chev + '</a>';
      }).join('') + '</div>' +
      '<a class="btn ghost" style="margin-top:14px" href="#livre-' + themeLang + '">Voir tout le recueil ' + LANG[themeLang].name + '</a>';
    $$('.seg button', view).forEach(function (b) {
      b.addEventListener('click', function () { themeLang = b.getAttribute('data-l'); viewThemes(); });
    });
  }
  function viewTheme(tid) {
    var all = [].concat.apply([], LANGS.map(function (l) { return D.themes[l]; }));
    var t = all.filter(function (x) { return x.id === tid; })[0];
    if (!t) { location.replace('#themes'); return; }
    setTab('themes');
    setTop(t.name, t.ids.length + ' cantiques', { back: true });
    view.innerHTML = '<div class="card list">' + t.ids.map(function (id) { return row(BY_ID[id]); }).join('') + '</div>';
  }
  function viewFavs() {
    setTab('themes');
    setTop('Favoris', favs.length ? favs.length + ' cantique' + (favs.length > 1 ? 's' : '') : 'Tes cantiques aimés', { back: true });
    var items = favs.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    if (!items.length) {
      view.innerHTML = '<div class="empty"><div class="ico" style="color:#E11D48">♥</div><b>Aucun favori pour l\'instant</b>Ouvre un cantique et touche « J\'aime » ou le cœur en haut : il apparaîtra ici automatiquement.</div>';
      return;
    }
    var html = '';
    LANGS.forEach(function (lg) {
      var g = items.filter(function (h) { return h.lang === lg; });
      if (g.length) html += '<h2 class="section">' + LANG[lg].name + '</h2><div class="card list">' + g.map(function (h) { return row(h); }).join('') + '</div>';
    });
    view.innerHTML = html;
  }

  // ================= BIBLE (plusieurs langues) =================
  var BV = {}; (window.BIBLES || []).forEach(function (x) { BV[x.id] = x; });
  var bibleV = load('bibleV', 'fr'); if (!BV[bibleV] || BV[bibleV].off) bibleV = 'fr';
  var BCACHE = {}, BWAIT = {};
  function bdone(key, chapters) {
    BCACHE[key] = chapters;
    (BWAIT[key] || []).forEach(function (fn) { fn(chapters); });
    delete BWAIT[key];
  }
  window.BIBLE_BOOK = function (n, chapters) { bdone('fr:' + n, chapters); };
  window.BIBLE_BOOK2 = function (v, n, chapters) { bdone(v + ':' + n, chapters); };
  function loadBook(n, cb, v) {
    v = v || 'fr';
    var key = v + ':' + n;
    if (BCACHE[key]) { cb(BCACHE[key]); return; }
    if (BWAIT[key]) { BWAIT[key].push(cb); return; }
    BWAIT[key] = [cb];
    var s = document.createElement('script');
    s.src = BV[v].dir + '/b' + pad(n) + '.js';
    s.onerror = function () { delete BWAIT[key]; view.innerHTML = '<div class="empty"><b>Livre introuvable</b>Le fichier de ce livre n\'a pas pu être chargé.</div>'; };
    document.head.appendChild(s);
  }
  function bookName(n, v) { var x = BV[v || 'fr']; return x && x.names ? x.names[n - 1] : ''; }
  var bibleTab = 'at';
  var BOOK_ALIAS = {};
  (window.BIBLES || []).forEach(function (x) {
    (x.names || []).forEach(function (nm, i) { var k = fold(nm).replace(/[^a-z0-9]/g, ''); if (!BOOK_ALIAS[k]) BOOK_ALIAS[k] = i + 1; });
  });
  Object.assign(BOOK_ALIAS, { gen: 1, ex: 2, lev: 3, nb: 4, deut: 5, dt: 5, jos: 6, jg: 7, ps: 19, psaume: 19, psalm: 19, prov: 20, pr: 20, ecc: 21, ecclesiaste: 21, cantique: 22, esaie: 23, isaie: 23, es: 23, jer: 24, ez: 26, dan: 27, mt: 40, matt: 40, mc: 41, lc: 42, jn: 43, act: 44, ac: 44, rom: 45, rm: 45, '1co': 46, '2co': 47, gal: 48, eph: 49, phil: 50, col: 51, heb: 58, jac: 59, apo: 66, ap: 66, rev: 66 });
  function parseRef(s) {
    var m = fold(s).replace(/\s+/g, ' ').trim().match(/^([1-3]?\s?[a-z]+(?:\s[a-z]+)*)\.?\s*(\d+)?(?:\s*[:,. ]\s*(\d+))?$/);
    if (!m) return null;
    var key = m[1].replace(/\s/g, '');
    var n = BOOK_ALIAS[key];
    if (!n) {
      var ks = Object.keys(BOOK_ALIAS).filter(function (k) { return k.indexOf(key) === 0; });
      if (ks.length) n = BOOK_ALIAS[ks[0]];
    }
    if (!n) return null;
    return { b: n, c: m[2] ? parseInt(m[2], 10) : null, v: m[3] ? parseInt(m[3], 10) : null };
  }
  function bibleSearchBox() {
    return '<label class="searchbox card" style="margin-bottom:14px;box-shadow:none">' + I.search + '<input id="bq" type="search" autocomplete="off" placeholder="Ex. Jean 3:16, John 3:16, Psaumes 23"><button class="mic" id="bmic" type="button" aria-label="Recherche vocale">' + I.mic + '</button></label>';
  }
  function bindBibleSearch() {
    var bq = $('#bq'); if (!bq) return;
    var bm = $('#bmic');
    if (bm) bm.addEventListener('click', function (e) {
      e.preventDefault();
      voiceSearch(function (alts) { var t = alts[0];
        var v = t.replace(/\bchapitre\b|\bchapter\b/gi, ' ').replace(/\bverset\b|\bverse\b/gi, ':').replace(/\s+:\s+/g, ':').trim();
        bq.value = v; bq.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      });
    });
    bq.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var r = parseRef(bq.value);
      if (!r) { toast('Référence non reconnue. Ex. : Jean 3:16'); return; }
      var maxc = BIDX.books[r.b - 1].ch;
      if (r.c && r.c > maxc) { toast(bookName(r.b, bibleV) + ' : ' + maxc + ' chapitres'); return; }
      location.hash = '#bible-' + r.b + (r.c ? '-' + r.c + (r.v ? '-' + r.v : '') : '');
    });
  }
  function viewBible() {
    setTab('bible');
    setTop('La Sainte Bible', 'Choisis ta langue', { back: true });
    view.innerHTML = bibleSearchBox() +
      '<a class="card tile marklink" href="#versets"><span class="ti" style="background:linear-gradient(140deg,#F59E0B,#EC4899)">🖍</span><span><b>Mes versets marqués</b><small>' + Object.keys(marks).length + ' verset' + (Object.keys(marks).length > 1 ? 's' : '') + ' · touche un verset pour le marquer ou le partager</small></span></a>' +
      (lastRead ? '<a class="card tile" style="margin-bottom:14px" href="#bible-' + lastRead.b + '-' + lastRead.c + '"><span class="ti" style="background:#2F55E0">' + I.book + '</span><span><b>Reprendre la lecture</b><small>' + esc(BV[bibleV].name) + ' · ' + esc(bookName(lastRead.b, bibleV)) + ' ' + lastRead.c + '</small></span></a>' : '') +
      '<div class="bibgrid">' + (window.BIBLES || []).map(function (x) {
        return '<a class="bigcard bib' + (x.off ? ' off' : '') + (x.id === bibleV ? ' cur' : '') + '" ' + (x.off ? 'href="#" data-off="' + x.id + '"' : 'href="#bv-' + x.id + '"') + ' style="background:linear-gradient(140deg,' + x.color + 'E6,' + x.color + '99)"><span class="bl">' + esc(x.name) + '</span><b class="notr">' + esc(x.title) + '</b><small>' + (x.off ? 'Bientôt' : esc(x.ed)) + '</small></a>';
      }).join('') + '</div>' +
      '<p class="muted" style="font-size:12.5px;margin-top:12px">Dans un chapitre, tu peux passer d’une langue à l’autre avec les boutons du haut, sans perdre ta page.</p>';
    $$('[data-off]', view).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); var x = BV[a.getAttribute('data-off')];
        openSheet('<b style="font-size:17px">Bible en ' + esc(x.name) + ' : bientôt</b><p style="margin:10px 0">' + esc(x.why) + '</p><p class="muted" style="font-size:13.5px">Dès que l’autorisation est obtenue, elle sera ajoutée ici.</p><button class="btn ghost" data-close>Fermer</button>');
      });
    });
    bindBibleSearch();
  }
  function viewBibleVersion(id) {
    if (!BV[id] || BV[id].off) { location.replace('#bible'); return; }
    bibleV = id; save('bibleV', id);
    var x = BV[id];
    setTab('bible');
    setTop(x.title, x.name + ' · ' + x.ed, { back: true });
    var books = BIDX.books.filter(function (b) { return bibleTab === 'nt' ? b.nt : !b.nt; });
    view.innerHTML = bibleSearchBox() +
      '<div class="seg"><button data-t="at" class="' + (bibleTab === 'at' ? 'on' : '') + '">Ancien Testament</button><button data-t="nt" class="' + (bibleTab === 'nt' ? 'on' : '') + '">Nouveau Testament</button></div>' +
      '<div class="bookgrid">' + books.map(function (b) {
        return '<a class="card book" href="#bible-' + b.n + '"><b>' + esc(bookName(b.n, id)) + '</b><small>' + (id !== 'fr' ? esc(b.name) + ' · ' : '') + b.ch + ' ch.</small></a>';
      }).join('') + '</div>' +
      '<p class="muted" style="font-size:12px;margin-top:14px">' + esc(x.copy) + '</p>';
    $$('.seg button', view).forEach(function (b) { b.addEventListener('click', function () { bibleTab = b.getAttribute('data-t'); viewBibleVersion(id); }); });
    bindBibleSearch();
  }
  function verSeg() {
    return '<div class="seg verseg">' + (window.BIBLES || []).filter(function (x) { return !x.off; }).map(function (x) {
      return '<button data-v="' + x.id + '" class="' + (x.id === bibleV ? 'on' : '') + '">' + esc(x.name) + '</button>';
    }).join('') + '</div>';
  }
  function bindVerSeg(rerender) {
    $$('.verseg button', view).forEach(function (b) {
      b.addEventListener('click', function () { bibleV = b.getAttribute('data-v'); save('bibleV', bibleV); rerender(); });
    });
  }
  function viewBibleBook(n) {
    var b = BIDX.books[n - 1];
    if (!b) { location.replace('#bible'); return; }
    setTab('bible');
    setTop(bookName(n, bibleV), b.ch + ' chapitres · ' + BV[bibleV].name, { back: true });
    var html = verSeg() + '<div class="chapgrid">';
    for (var c = 1; c <= b.ch; c++) html += '<a href="#bible-' + n + '-' + c + '">' + c + '</a>';
    view.innerHTML = html + '</div>';
    bindVerSeg(function () { viewBibleBook(n); });
  }
  function viewChapter(n, c, v) {
    var b = BIDX.books[n - 1];
    if (!b || c < 1 || c > b.ch) { location.replace('#bible'); return; }
    var ver = bibleV, X = BV[ver];
    setTab('bible');
    setTop(bookName(n, ver) + ' ' + c, X.name + ' · ' + X.ed, { back: true, actions: '<button class="icon-btn" id="sizeBtn" aria-label="Taille du texte">' + I.text + '</button>' });
    $('#sizeBtn').addEventListener('click', sizeSheet);
    view.innerHTML = '<div class="loading">Chargement…</div>';
    var token = location.hash;
    loadBook(n, function (chapters) {
      if (location.hash !== token || ver !== bibleV) return;
      lastRead = { b: n, c: c }; save('lastRead', lastRead);
      var verses = chapters[c - 1] || [];
      var prevC = c > 1 ? [n, c - 1] : (n > 1 ? [n - 1, BIDX.books[n - 2].ch] : null);
      var nextC = c < b.ch ? [n, c + 1] : (n < 66 ? [n + 1, 1] : null);
      view.innerHTML = verSeg() + '<article class="card scripture" lang="' + ver + '">' + verses.map(function (t, i) {
        var mk = marks[markKey(n, c, i + 1)], cls = (v === i + 1 ? 'hl' : '') + (mk ? ' mk-' + mk.c : '');
        return t ? '<p id="v' + (i + 1) + '"' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') + '><sup>' + (i + 1) + '</sup>' + esc(t) + '</p>' : '';
      }).join('') + '</article>' +
        '<div class="hymn-nav"><button id="prevBtn"' + (prevC ? '' : ' disabled') + '><small>‹ Précédent</small><b>' + (prevC ? esc(bookName(prevC[0], ver)) + ' ' + prevC[1] : '—') + '</b></button>' +
        '<button id="nextBtn"' + (nextC ? '' : ' disabled') + '><small>Suivant ›</small><b>' + (nextC ? esc(bookName(nextC[0], ver)) + ' ' + nextC[1] : '—') + '</b></button></div>' +
        '<p class="muted" style="font-size:11.5px;margin-top:10px">' + esc(X.copy) + '</p>';
      bindVerSeg(function () { viewChapter(n, c, v); });
      if (prevC) $('#prevBtn').addEventListener('click', function () { location.replace('#bible-' + prevC[0] + '-' + prevC[1]); });
      if (nextC) $('#nextBtn').addEventListener('click', function () { location.replace('#bible-' + nextC[0] + '-' + nextC[1]); });
      swipe(function (dir) { var t = dir > 0 ? prevC : nextC; if (t) location.replace('#bible-' + t[0] + '-' + t[1]); });
      $$('.scripture p', view).forEach(function (p) {
        var i = parseInt(p.id.slice(1), 10) - 1;
        p.addEventListener('click', function () { verseSheet(n, c, i, verses, ver, X); });
      });
      if (v) { var el = $('#v' + v); if (el) el.scrollIntoView({ block: 'center' }); }
    }, ver);
  }

  // ================= PROGRAMME =================
  var FETES = [
    { m: 'Février 2027', ev: [['10', 'Mer.', 'Mercredi des Cendres', 'Début du carême']] },
    { m: 'Mars 2027', ev: [['21', 'Dim.', 'Fête des Rameaux', 'Thème « Fête des Rameaux »'], ['26', 'Ven.', 'Vendredi saint', ''], ['28', 'Dim.', 'Pâques — Résurrection', 'Thème « Pâques, résurrection et ascension »']] },
    { m: 'Mai 2027', ev: [['6', 'Jeu.', 'Ascension', ''], ['16', 'Dim.', 'Pentecôte', 'Thème « Force du Saint-Esprit »']] },
    { m: 'Septembre 2027', ev: [['29', 'Mer.', 'Anniversaire de l\'Église', 'Fondée le 29 septembre 1947']] },
    { m: 'Décembre 2027', ev: [['25', 'Sam.', 'Noël', '']] }
  ];
  function viewProgramme() {
    setTab('menu');
    setTop('Programme', 'Fêtes et activités de l\'année', { back: true });
    view.innerHTML = '<div class="bigcards">' +
      '<a class="bigcard" href="#programme-ecc" style="background:linear-gradient(130deg,#6A2FD8D9,#2F55E0D9)"><span class="bi">' + I.church + '</span><span><b>Programme ECC 2027</b><small>Fêtes et programmes spéciaux de l\'année, avec leurs lectures</small></span></a>' +
      '<a class="bigcard" href="#recap" style="background:linear-gradient(130deg,#0EA5A0D9,#2F55E0D9)"><span class="bi">' + I.cal + '</span><span><b>Jours de culte et fêtes</b><small>Récapitulatif de l\'année · Noël, 24 et 25 décembre</small></span></a>' +
      '<a class="bigcard" href="#fetes" style="background:linear-gradient(130deg,#E5A800D9,#F97316D9)"><span class="bi">' + I.star + '</span><span><b>Fêtes chrétiennes</b><small>Rameaux, Pâques, Pentecôte, Noël… en 2027</small></span></a>' +
      '</div>';
  }
  function viewFetes() {
    setTab('menu');
    setTop('Fêtes chrétiennes', '2027', { back: true });
    view.innerHTML = FETES.map(function (mo) {
      return '<div class="card month"><h2 class="section" style="margin:4px 0 6px">' + mo.m + '</h2>' + mo.ev.map(function (e) {
        return '<div class="ev"><div class="d"><b>' + e[0] + '</b><small>' + e[1] + '</small></div><div><b>' + esc(e[2]) + '</b>' + (e[3] ? '<div class="muted" style="font-size:13.5px">' + esc(e[3]) + '</div>' : '') + '</div></div>';
      }).join('') + '</div>';
    }).join('');
  }
  // ================= AGENDA / BLOC-NOTES =================
  var CATS = ['Église', 'Prière', 'Personnel', 'Autre'];
  var RAPPELS = [['none', 'Pas de rappel'], ['0', 'À l\'heure prévue'], ['15', '15 minutes avant'], ['60', '1 heure avant'], ['1440', '1 jour avant']];
  function noteWhen(n) {
    if (!n.date) return null;
    var p = n.date.split('-'), t = (n.time || '08:00').split(':');
    return new Date(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]).getTime();
  }
  function remindAt(n) {
    var w = noteWhen(n);
    if (w == null || n.remind === 'none' || n.remind == null) return null;
    return w - parseInt(n.remind, 10) * 60000;
  }
  function fmtDate(n) {
    var w = noteWhen(n); if (w == null) return '';
    var d = new Date(w);
    return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + (n.time ? ' à ' + n.time.replace(':', 'h') : '');
  }
  function upcoming() {
    var now = Date.now();
    return notes.filter(function (n) { var w = noteWhen(n); return w != null && w >= now - 3600000; })
      .sort(function (a, b) { return noteWhen(a) - noteWhen(b); });
  }
  function noteCard(n) {
    var w = noteWhen(n), past = w != null && w < Date.now();
    var r = remindAt(n);
    return '<a class="card note" href="#note-' + n.id + '"><div class="top"><span class="chip">' + esc(n.cat || 'Autre') + '</span>' +
      (w != null ? '<span class="chip' + (past ? ' past' : '') + '">' + I.cal.replace('<svg ', '<svg style="width:14px;height:14px" ') + ' ' + esc(fmtDate(n)) + '</span>' : '') +
      (r != null && r > Date.now() ? '<span class="chip bell">' + I.bell + ' Rappel</span>' : '') + '</div>' +
      '<b>' + esc(n.title || 'Sans titre') + '</b>' + (n.body ? '<p>' + esc(n.body) + '</p>' : '') + '</a>';
  }
  function scheduleNative(n) {
    if (!NATIVE || !NATIVE.schedule) return false;
    try {
      NATIVE.cancel(n.nid);
      var r = remindAt(n);
      if (r != null && r > Date.now()) {
        var fn = (n.ring !== 'notif' && NATIVE.scheduleAlarm) ? 'scheduleAlarm' : 'schedule';
        NATIVE[fn](n.nid, String(r), (n.ring !== 'notif' ? '⏰ ' : '') + (n.title || 'Rappel'), (fmtDate(n) + (n.body ? ' — ' + n.body : '')).slice(0, 180));
        return true;
      }
    } catch (e) {}
    return false;
  }
  function resyncReminders() { notes.forEach(scheduleNative); scheduleMorning(); }
  // v0.0.56 : chaque matin à 7 h, le cantique et le verset du jour (7 jours programmés d'avance)
  function scheduleMorning() {
    if (!NATIVE || !NATIVE.schedule) return;
    try {
      for (var d = 0; d < 7; d++) {
        var id = 950000 + d; NATIVE.cancel(id);
        if (settings.morning === 'off') continue;
        var at = new Date(); at.setDate(at.getDate() + d); at.setHours(7, 0, 0, 0);
        if (at.getTime() <= Date.now()) continue;
        var di = Math.floor((at - new Date(at.getFullYear(), 0, 0)) / 86400000) + at.getFullYear() * 400;
        var v = VERSETS[di % VERSETS.length], b = (BOOK[settings.lang] || BOOK.fr).filter(function (h) { return !h.empty && !h.univ; }), hh = b[(di * 7) % b.length];
        NATIVE.schedule(id, String(at.getTime()), '🙏 Cantique et verset du jour', ('Verset : ' + bookName(v[0]) + ' ' + v[1] + ':' + v[2] + ' · Cantique : ' + (hh ? hh.title + ' (n°' + hh.label + ')' : '')).slice(0, 180));
      }
    } catch (e) {}
  }

  function viewAgenda() {
    setTab('agenda');
    setTop('Agenda', 'Bloc-notes et rappels', { back: true });
    var up = upcoming();
    var others = notes.filter(function (n) { return up.indexOf(n) < 0; }).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
    var html = '';
    if (!notes.length) {
      html = '<div class="empty"><div class="ico">📝</div><b>Ton agenda est vide</b>Note les activités de l\'église, tes sujets de prière ou tout ce que tu veux. Ajoute une date pour recevoir un rappel.</div>';
    } else {
      if (up.length) html += '<h2 class="section">À venir</h2>' + up.map(noteCard).join('');
      if (others.length) html += '<h2 class="section">Notes</h2>' + others.map(noteCard).join('');
    }
    view.innerHTML = html + '<div style="height:70px"></div><button class="fab" id="addNote">' + I.plus + 'Nouvelle note</button>';
    $('#addNote').addEventListener('click', function () { location.hash = '#note-new'; });
  }

  function viewNote(id) {
    var isNew = id === 'new';
    var n = isNew ? { id: 'n' + Date.now(), nid: (load('nidSeq', 100) + 1), title: '', body: '', date: '', time: '', remind: '60', cat: 'Église' } :
      notes.filter(function (x) { return x.id === id; })[0];
    if (!n) { location.replace('#agenda'); return; }
    setTab('agenda');
    setTop(isNew ? 'Nouvelle note' : 'Modifier la note', 'Agenda', { back: true });
    view.innerHTML = '<form class="card page form" id="nf" autocomplete="off">' +
      '<label for="nt" style="margin-top:0">Titre</label><input id="nt" maxlength="80" placeholder="Ex. Veillée de prière" value="' + esc(n.title) + '">' +
      '<label>Catégorie</label><div class="cats">' + CATS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (n.cat === c ? 'on' : '') + '">' + c + '</button>'; }).join('') + '</div>' +
      '<label for="nb">Note</label><textarea id="nb" placeholder="Écris ici…">' + esc(n.body) + '</textarea>' +
      '<div class="two"><div><label for="nd">Date</label><input id="nd" type="date" value="' + esc(n.date) + '"></div>' +
      '<div><label for="nh">Heure</label><input id="nh" type="time" value="' + esc(n.time) + '"></div></div>' +
      '<label for="nr">Rappel</label><select id="nr">' + RAPPELS.map(function (r) { return '<option value="' + r[0] + '"' + (String(n.remind) === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select>' +
      '<label>Sonnerie du rappel</label><div class="cats" id="ring"><button type="button" data-r="alarm" class="' + (n.ring !== 'notif' ? 'on' : '') + '">⏰ Sonner comme un réveil</button><button type="button" data-r="notif" class="' + (n.ring === 'notif' ? 'on' : '') + '">🔔 Notification simple</button></div>' +
      '<div class="hint">' + (NATIVE && NATIVE.scheduleAlarm ? 'Avec « Sonner comme un réveil », le téléphone sonne avec la sonnerie d\'alarme jusqu\'à ce que tu touches la notification.' : (NATIVE && NATIVE.schedule ? 'Une notification s\'affichera sur ton téléphone au moment du rappel.' : 'Les rappels qui sonnent fonctionnent dans l\'application Android.')) + '</div>' +
      '<div class="stack" style="margin-top:18px"><button class="btn primary" type="submit">Enregistrer</button>' +
      (isNew ? '' : '<button class="btn danger" type="button" id="delNote">Supprimer la note</button>') + '</div></form>';
    var cat = n.cat, ring = n.ring || 'alarm';
    $$('.cats button[data-c]', view).forEach(function (b) {
      b.addEventListener('click', function () { cat = b.getAttribute('data-c'); $$('.cats button[data-c]', view).forEach(function (x) { x.classList.toggle('on', x === b); }); });
    });
    $$('#ring button', view).forEach(function (b) {
      b.addEventListener('click', function () { ring = b.getAttribute('data-r'); $$('#ring button', view).forEach(function (x) { x.classList.toggle('on', x === b); }); });
    });
    $('#nf').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('#nt').value.trim(), body = $('#nb').value.trim();
      if (!title && !body) { toast('Écris au moins un titre ou une note'); return; }
      n.title = title; n.body = body; n.date = $('#nd').value; n.time = $('#nh').value; n.remind = $('#nr').value; n.cat = cat; n.ring = ring; n.updated = Date.now();
      if (isNew) { notes.push(n); save('nidSeq', n.nid); }
      save('notes', notes);
      var sched = scheduleNative(n);
      var r = remindAt(n);
      if (r != null && r > Date.now()) {
        if (NATIVE && NATIVE.notifStatus && NATIVE.notifStatus() === 'denied' && NATIVE.requestNotif) NATIVE.requestNotif();
        toast(sched ? 'Note enregistrée · rappel programmé' : 'Note enregistrée');
      } else if (n.date && n.remind !== 'none' && r != null) {
        toast('Note enregistrée (date passée : pas de rappel)');
      } else toast('Note enregistrée');
      history.length > 1 ? history.back() : (location.hash = '#agenda');
    });
    if (!isNew) $('#delNote').addEventListener('click', function () {
      openSheet('<b style="font-size:17px">Supprimer cette note ?</b><p class="muted">« ' + esc(n.title || 'Sans titre') + ' » sera supprimée de ton agenda.</p><div class="stack"><button class="btn primary" id="okDel">Oui, supprimer</button><button class="btn ghost" data-close>Annuler</button></div>');
      $('#okDel').addEventListener('click', function () {
        try { if (NATIVE && NATIVE.cancel) NATIVE.cancel(n.nid); } catch (e) {}
        notes = notes.filter(function (x) { return x.id !== n.id; }); save('notes', notes);
        closeSheet(); toast('Note supprimée'); location.replace('#agenda');
      });
    });
  }

  // ================= MENU & PAGES =================
  function viewMenu() {
    setTab('menu');
    setTop('Plus', 'Mon ECC v' + verLbl(D.version), { back: true });
    var items = [
      ['#themes', 'Cantiques par thème', 'Classés par occasion', 'c-teal', I.music],
      ['#recap', 'Jours de culte', 'Cultes et fêtes de l’année', 'c-blue', I.cal],
      ['#fetes', 'Fêtes chrétiennes', 'Calendrier 2027', 'c-gold', I.star]
    ];
    view.innerHTML = espaceHtml() + '<div style="margin:6px 0 14px">' + socialHtml() + '</div><h2 class="section">Autres</h2><div class="menu-grid">' + items.map(function (i) {
      return '<a class="card menu-item" href="' + i[0] + '"><span class="mi ' + i[3] + '">' + i[4] + '</span><b>' + i[1] + '</b><small>' + i[2] + '</small></a>';
    }).join('') + '</div>' +
      '<button class="card tile" id="openDrawer2" style="width:100%;margin-top:12px;text-align:left"><span class="ti c-violet">' + I.burger + '</span><span><b>Profil, thème, paramètres…</b><small>Aussi avec le bouton ☰ en haut à droite</small></span></button>';
    $('#openDrawer2').addEventListener('click', openDrawer);
  }

  var WA = 'https://wa.me/22899847382'; // WhatsApp officiel Mon ECC
  var WA_TXT = '+228 99 84 73 82', MAIL_ECC = 'monecctogo@gmail.com';
  var WA_DEO = 'https://wa.me/22898956954';
  // Numéros qui recevront les dons : à renseigner (vides = « bientôt »)
  var DONS = { mixx: '', flooz: '', mtn: '' };
  var MOMO = [
    { k: 'mixx', name: 'Mixx by Yas', pays: 'Togo', sub: 'ex T-Money · réseau Yas', cls: 'c-gold', menu: '*145#',
      steps: ['Compose *145*1# (transfert d’argent)', 'Saisis le numéro du bénéficiaire', 'Saisis le montant', 'Valide avec ton code secret Mixx'],
      dial: '*145*1#', note: 'Vérifie le nom affiché avant de valider. En cas d’erreur : *145*8*4# (annulation).' },
    { k: 'flooz', name: 'Moov Money (Flooz)', pays: 'Togo', sub: 'réseau Moov Africa', cls: 'c-blue', menu: '*155#',
      fast: '*155*1*1*NUMÉRO*MONTANT*CODE#', steps: ['Compose *155#', 'Choisis 1 (transfert), puis 1 (vers un numéro)', 'Saisis le numéro, le montant et ton code secret'],
      dial: '*155*1*1#', note: 'Syntaxe rapide : *155*1*1*numéro*montant*code secret#' },
    { k: 'mtn', name: 'MTN Mobile Money', pays: 'Bénin', sub: 'MoMo · réseau MTN', cls: 'c-yellow', menu: '*880#',
      steps: ['Compose *880#', 'Choisis « Transfert d’argent »', 'Saisis le numéro du bénéficiaire et le montant', 'Valide avec ton code PIN MoMo'],
      dial: '*880#', note: 'Vers un autre réseau ou une banque (interopérabilité PI-SPI) : *880# puis 8.' }
  ];
  function viewSoutenir() {
    setTab('menu');
    setTop('Soutenir', 'Faire un don à Mon ECC', { back: true });
    var dn = Object.assign({}, DONS, (REMOTE && REMOTE.dons) || {});
    var OPS = [['mixx', 'Mixx by Yas', 'Togo', 'c-gold'], ['flooz', 'Flooz (Moov)', 'Togo', 'c-blue'], ['mtn', 'MTN Mobile Money', 'Bénin', 'c-yellow'], ['alias', 'Alias PI-SPI', 'Tous les pays UEMOA', 'c-violet']];
    view.innerHTML = '<div class="card page don-intro"><p>Mon ECC est gratuite. Ton don aide l’équipe à la faire grandir. Merci !</p></div>' +
      '<div class="card list donlist">' + OPS.map(function (o) {
        var v = dn[o[0]];
        return '<div class="row donrow"><span class="mi ' + o[3] + '">💸</span><span class="t"><b>' + o[1] + '</b><small>' + o[2] + ' · ' + (v ? '<b class="dnum">' + esc(v) + '</b>' : 'bientôt disponible') + '</small></span>' +
          (v ? '<button class="btn ghost sm" data-copy="' + esc(v) + '">Copier</button>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="stack" style="margin-top:12px"><a class="btn primary" href="' + WA + '?text=' + encodeURIComponent('Bonjour, je souhaite faire un don à Mon ECC.') + '" target="_blank" rel="noopener">💬 Contacter pour un don</a>' +
      '<button class="btn ghost" id="donAnon">🤍 Don anonyme</button></div>' +
      '<p class="muted" style="font-size:12.5px;margin-top:10px">Ne communique jamais ton code secret Mobile Money à personne.</p>';
    $$('[data-copy]', view).forEach(function (b) { b.addEventListener('click', function () { copyText(b.getAttribute('data-copy')); }); });
    $('#donAnon').addEventListener('click', function () {
      openSheet('<b style="font-size:17px">Don anonyme</b><p style="margin:8px 0 14px">Envoie ton don au numéro ou à l’alias de ton choix, sans écrire ton nom. Tu n’as rien d’autre à faire : Dieu te le rende !</p><button class="btn primary" data-close>D’accord</button>');
    });
  }

  // v0.0.57 : candidature pour rejoindre l'équipe Mon ECC
  var EQ_ROLES = ['Graphisme', 'Vidéo et montage', 'Réseaux sociaux', 'Saisie des cantiques', 'Traduction', 'Chant et musique', 'Informatique', 'Prière', 'Autre'];
  function viewEquipe() {
    setTab('menu');
    setTop('Rejoindre l’équipe', 'Mon ECC a besoin de toi', { back: true });
    view.innerHTML = '<div class="card page"><p>Merci de vouloir servir avec nous ! Réponds à ces quelques questions : l’équipe te contactera sur WhatsApp.</p></div>' +
      '<form class="card page form" id="eqf"><label>Que veux-tu faire dans l’équipe ? <span class="req">*</span></label><div class="eqroles">' +
      EQ_ROLES.map(function (r) { return '<label class="eqr"><input type="checkbox" value="' + esc(r) + '"><span>' + esc(r) + '</span></label>'; }).join('') + '</div>' +
      '<label for="eqc">Que sais-tu déjà faire ? Tes compétences <span class="req">*</span></label><textarea id="eqc" rows="3" maxlength="800" placeholder="Ex. je fais des affiches sur Canva, je joue du piano…"></textarea>' +
      '<label for="eqa">Qu’est-ce que tu peux apporter au groupe ? <span class="req">*</span></label><textarea id="eqa" rows="3" maxlength="800"></textarea>' +
      '<label for="eqt">Combien de temps peux-tu donner par semaine ?</label><select id="eqt"><option value="">Choisir</option><option>1 à 2 heures</option><option>3 à 5 heures</option><option>Plus de 5 heures</option><option>Selon mes disponibilités</option></select>' +
      '<label for="eqp">Un mot pour te présenter (facultatif)</label><textarea id="eqp" rows="2" maxlength="800"></textarea>' +
      '<button class="btn primary" type="submit" style="margin-top:14px">Envoyer ma candidature</button></form>';
    $('#eqf').addEventListener('submit', function (e) {
      e.preventDefault();
      var roles = $$('.eqr input:checked', view).map(function (x) { return x.value; });
      var c = $('#eqc').value.trim(), a = $('#eqa').value.trim();
      if (!roles.length) { toast('Coche au moins une chose que tu veux faire'); return; }
      if (!c || !a) { toast('Réponds aux questions marquées *'); return; }
      if (!SYNC_URL || !myPhone()) { toast('Termine ton inscription d’abord'); return; }
      var btn = $('#eqf button[type=submit]'); btn.disabled = true; btn.textContent = 'Envoi…';
      fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ action: 'equipe', phone: myPhone(), nom: profile.nom || '', paroisse: profile.paroisse || '', ville: profile.ville || '', roles: roles, competences: c, apport: a, temps: $('#eqt').value, presentation: $('#eqp').value.trim() }), redirect: 'follow' })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok) { view.innerHTML = '<div class="card quizstart"><div class="qi">🙏</div><b>Merci ' + esc((profile.nom || '').split(/\s+/)[0]) + ' !</b><p>Ta candidature est bien reçue. L’équipe Mon ECC te contactera bientôt sur WhatsApp.</p><a class="btn primary" href="#accueil">Retour à l’accueil</a></div>'; }
          else { btn.disabled = false; btn.textContent = 'Envoyer ma candidature'; toast(j && j.error === 'limite' ? 'Candidature déjà envoyée' : 'Envoi impossible pour le moment'); }
        }).catch(function () { btn.disabled = false; btn.textContent = 'Envoyer ma candidature'; toast('Pas de connexion Internet'); });
    });
  }

  var TIKTOK = 'https://www.tiktok.com/@monecc.tg';
  var YOUTUBE = 'https://www.youtube.com/@MoneccOfficiel';
  var FACEBOOK = 'https://www.facebook.com/@moneccworld';
  function socialHtml() {
    var TT = '<svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.2 4.4 5 4.6"/></svg>';
    var FB = '<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>';
    var YT = '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="M10.5 9.5v5l4-2.5z"/></svg>';
    return '<div class="card follow"><b>Suivez-nous sur</b><div class="fwrap">' +
      '<a class="fbtn tt" href="' + TIKTOK + '" target="_blank" rel="noopener"><span>' + TT + '</span>TikTok<small>@monecc.tg</small></a>' +
      '<a class="fbtn fb" href="' + FACEBOOK + '" target="_blank" rel="noopener"><span>' + FB + '</span>Facebook<small>@moneccworld</small></a>' +
      '<a class="fbtn yt" href="' + YOUTUBE + '" target="_blank" rel="noopener"><span>' + YT + '</span>YouTube<small>@MoneccOfficiel</small></a>' +
      '<a class="fbtn team" href="#equipe"><span><img src="logo.png" alt=""></span>Rejoindre l’équipe<small>Mon ECC</small></a></div></div>';
  }
  function viewApropos() {
    setTab('menu');
    setTop('À propos', 'Mon ECC', { back: true });
    view.innerHTML = '<div class="card about-head"><img src="logo.png" alt=""><h1><img class="wmk wmk-n" src="img/monecc-nom-nuit.png" alt="Mon ECC"><img class="wmk wmk-b" src="img/monecc-nom-blanc.png" alt=""></h1><div class="muted">Version ' + verLbl(D.version) + '</div></div>' +
      '<div class="card page" style="margin-top:12px"><h3>L\'application</h3><p>Les cantiques de l\'Église du Christianisme Céleste, la Bible et ton agenda d\'église réunis dans ton téléphone, utilisables sans connexion Internet.</p>' +
      '<h3>Contenu</h3><ul><li><b>Eʋe</b> — Gbɔgbɔ Kɔkɔe ƒe Hawo, Diocèse du Togo (2004) : ' + BOOK.ewe.length + ' cantiques.</li>' +
      '<li><b>Français</b> — 279 cantiques chrétiens célestes : ' + BOOK.fr.length + ' cantiques.</li>' +
      '<li><b>Goun</b> — Tomes 1 et 2 réunis (Ota ohan lẹ tọn et Ohanwe Awetọ 2, BNSC) : ' + BOOK.goun.filter(function (h) { return !h.univ && !h.empty; }).length + ' cantiques en texte (saisie du Tome 2 en cours).</li>' +
      '<li><b>Ordres du culte</b> — Saint-Siège de Porto-Novo ; Saint-Siège d’Imeko (Nigeria, édition de 1991).</li>' +
      '<li><b>Texte biblique et cantiques 2027</b> — livret du Saint-Siège de Porto-Novo ; « 2027 Bible Lessons » du Saint-Siège d’Imeko, cantiques du HTRC.</li>' +
      '<li><b>Bible</b> — Louis Segond 1910, Ancien et Nouveau Testament (domaine public).</li>' +
      '<li><b>Yoruba</b> et <b>English</b> — CCC Hymn : ' + BOOK.yo.length + ' et ' + BOOK.en.length + ' cantiques.</li></ul>' +
      '<p class="muted" style="font-size:13.5px">Eʋe et Goun suivent la numérotation Goun ; Yoruba et English suivent la numérotation Yoruba. Quand un cantique français indique sa référence Goun ou Yoruba, l\'application relie les versions.</p>' +
      '</div>' +
      '<div class="card page contactecc" style="margin-top:12px"><h3>Nous contacter</h3><p>Une question, une faute dans un cantique, une idée pour l\'application ? Écris à l\'équipe Mon ECC.</p>' +
      '<p class="muted" style="font-size:14px;margin:4px 0 10px">WhatsApp : <b>' + WA_TXT + '</b><br>E-mail : <b>' + MAIL_ECC + '</b></p>' +
      '<div class="two-btn"><a class="btn primary" href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="mailto:' + MAIL_ECC + '">E-mail</a></div></div>' +
      '<div class="card page designer" style="margin-top:12px"><h3>Conception et réalisation</h3>' +
      '<div class="dhead"><span class="dphoto"><img src="logo.png" alt="Mon ECC"></span><div><b>Équipe Mon ECC</b><small>Des fidèles au service des fidèles</small><small>Togo · Bénin</small></div></div>' +
      '<p>Mon ECC est réalisée par l\'équipe Mon ECC, pour que chaque fidèle de l\'Église du Christianisme Céleste ait les cantiques, la Bible et la vie de l\'Église dans sa poche, dans sa langue.</p>' +
      '<div class="two-btn"><a class="btn primary" href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="mailto:' + MAIL_ECC + '">E-mail</a></div>' +
      '<h3>Collaborateurs</h3><p class="muted">Les noms des personnes qui participent au projet (saisie des cantiques, relecture, traduction) seront ajoutés ici.</p>' +
      '<h3>Merci</h3><p class="muted">À l\'Église du Christianisme Céleste, au Siège de Porto-Novo et à tous les chorales et fidèles qui font vivre ces cantiques.</p>' +
      '<p style="margin-top:10px"><a href="#conditions">Conditions d\'utilisation et confidentialité ›</a></p></div>' +
      '<div style="margin-top:12px">' + socialHtml() + '</div>' +
      '<button class="btn ghost" id="seeIntro" style="margin-top:12px">Revoir la présentation</button>';
    $('#seeIntro').addEventListener('click', showIntro);
  }

  function viewAide() {
    setTab('menu');
    setTop('Aide', 'Comment utiliser l\'application', { back: true });
    var faq = [
      ['Comment revenir à l\'accueil ?', 'Touche le logo en haut à gauche ou la petite maison en haut à droite. La flèche ‹ te ramène à l\'écran précédent.'],
      ['Comment trouver un cantique par son numéro ?', 'Dans Accueil, tape le numéro (par exemple 12). Cinq boutons apparaissent : EƲE, FR, GOUN, YO et EN.'],
      ['Pourquoi dois-je m\'inscrire ?', 'Ton inscription permet à l\'équipe Mon ECC de te saluer et de t\'envoyer les informations de ta paroisse et les nouveautés de Mon ECC. Tes informations ne sont jamais vendues ni partagées.'],
      ['Pourquoi le n°12 Eʋe et le n°12 Français ne sont pas le même chant ?', 'Le recueil français a sa propre numérotation. Les recueils Eʋe et Goun suivent la même. Sous les boutons, l\'application indique la version correspondante.'],
      ['Comment passer d\'une langue à l\'autre ?', 'Sur la page d\'un cantique, touche EƲE, FR ou GOUN en haut. Un bouton grisé veut dire que la traduction n\'est pas encore liée.'],
      ['Comment ajouter un cantique à mes favoris ?', 'Touche « J\'aime » (le cœur) sur la page du cantique. Il apparaît aussitôt dans Favoris.'],
      ['Comment lire la Bible ?', 'Onglet Bible : choisis Ancien ou Nouveau Testament, puis le livre et le chapitre. Tu peux aussi taper une référence comme « Jean 3:16 ».'],
      ['Comment créer un rappel ?', 'Onglet Agenda › Nouvelle note : ajoute une date, une heure et choisis le rappel. Le téléphone affichera une notification. Autorise les notifications si Android le demande.'],
      ['Comment agrandir le texte ?', 'Touche « Aa » en haut d\'un cantique ou d\'un chapitre, ou va dans Plus › Paramètres.'],
      ['Faut-il Internet ?', 'Non. Les cantiques, la Bible et l\'agenda sont dans l\'application.']
    ];
    view.innerHTML = '<div class="card page faq">' + faq.map(function (f, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>';
    }).join('') + '</div>' +
      '<div class="stack" style="margin-top:14px"><a class="btn primary" href="' + WA + '" target="_blank" rel="noopener">Signaler un problème</a></div>';
  }

  function viewParametres() {
    setTab('menu');
    setTop('Paramètres', '', { back: true });
    function seg(name, opts, cur) {
      return '<div class="seg" data-set="' + name + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" class="' + (cur === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>';
    }
    var nstat = NATIVE && NATIVE.notifStatus ? NATIVE.notifStatus() : null;
    view.innerHTML =
      '<div class="card setting"><b>Langue de l\'application</b><small>Langue des menus, boutons et titres.</small>' +
      '<div class="seg" id="uilang">' + UILANGS.map(function (l) { return '<button data-ui="' + l[0] + '" class="' + (uiLang === l[0] ? 'on' : '') + '">' + l[1] + '</button>'; }).join('') + '</div></div>' +
      (NATIVE && NATIVE.schedule ? '<div class="card setting"><b>Cantique et verset du jour</b><small>Un petit rappel chaque matin à 7 h.</small>' + seg('morning', [['on', 'Activé'], ['off', 'Désactivé']], settings.morning === 'off' ? 'off' : 'on') + '</div>' : '') +
      '<div class="card setting"><b>Taille du texte</b><small>Taille des paroles et des versets.</small>' +
      seg('size', SIZES.map(function (s) { return [s.key, s.label]; }), settings.size) +
      '<div class="size-preview" style="font-size:var(--lyrics)">Mikafu Mawu mi ame kɔkɔewo<br>Mi pa ‘klunọ ‘mẹwiwe lẹ<br>Louez le Seigneur, vous les saints</div></div>' +
      '<a class="card tile setrow" href="#polices"><span class="ti c-violet"><b style="font-family:' + esc((FONTS.filter(function (f) { return f.key === settings.font; })[0] || FONTS[0]).content || (FONTS.filter(function (f) { return f.key === settings.font; })[0] || FONTS[0]).stack) + ';font-size:19px">Aa</b></span><span><b>Police d\'écriture</b><small>' + esc((FONTS.filter(function (f) { return f.key === settings.font; })[0] || FONTS[0]).label) + ' · ' + FONTS.length + ' polices au choix</small></span>' + I.chev + '</a>' +
      '<div class="card setting"><b>Langue principale</b><small>Ordre des résultats de recherche et langue des thèmes.</small>' +
      seg('lang', LANGS.map(function (l) { return [l, LANG[l].short]; }), settings.lang) + '</div>' +
      '<div class="card setting"><b>Fuseau horaire</b><small>Les heures des cultes s’affichent à l’heure de ton pays. « Selon mon pays » : le pays choisi dans ton profil' + (profile && tzOfPays(profile.pays || profile.cc) != null ? ' (' + esc(((paysOf(profile.pays || profile.cc) || [])[1]) || '') + ', ' + tzLabel(tzOfPays(profile.pays || profile.cc)) + ')' : ', sinon l’heure du téléphone (' + tzLabel(-new Date().getTimezoneOffset()) + ')') + '.</small>' +
      seg('tz', TZ_OPTS, settings.tz || 'auto') + '</div>' +
      '<div class="card setting"><b>Apparence</b><small>Le mode sombre repose les yeux la nuit.</small>' +
      seg('theme', [['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']], settings.theme) + '</div>' +
      (nstat ? '<div class="card setting"><b>Notifications</b><small>' + (nstat === 'granted' ? 'Autorisées : tes rappels s\'afficheront.' : 'Pas encore autorisées : les rappels ne pourront pas s\'afficher.') + '</small>' +
        (nstat === 'granted' ? '' : '<button class="btn primary" id="askNotif">Autoriser les notifications</button>') + '</div>' : '') +
      '<div class="card setting"><b>Code de verrouillage</b><small>' + (lockOn() ? 'Activé : l\'application demande ton code à l\'ouverture.' : 'Facultatif : protège l\'ouverture de l\'application par un code à 4 chiffres.') + '</small>' +
      (lockOn() ? '<div class="two-btn"><button class="btn ghost" id="pinChange">Changer le code</button><button class="btn ghost" id="pinOff">Désactiver</button></div>' : '<button class="btn primary" id="pinSet">Activer un code</button>') + '</div>' +
      '<div style="margin:2px 0 10px">' + socialHtml() + '</div>' +
      '<a class="card tile setrow" href="#sauvegarde"><span class="ti c-teal"><svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5A3.8 3.8 0 0 1 17.5 18z"/><path d="M12 11v6M9.5 13.5 12 11l2.5 2.5"/></svg></span><span><b>Sauvegarde et restauration</b><small>Retrouver tes données sur un autre téléphone</small></span>' + I.chev + '</a>' +
      '<div class="card setting"><b>Données</b><small>' + favs.length + ' favori(s) et ' + notes.length + ' note(s) enregistrés sur ce téléphone.</small>' +
      '<button class="btn ghost" id="clearFav">Effacer les favoris</button></div>';
    $$('[data-set] button', view).forEach(function (b) {
      var key = b.parentNode.getAttribute('data-set'), v = b.getAttribute('data-v');
      b.addEventListener('click', function () {
        settings[key] = v; save('settings', settings); applySettings();
        if (key === 'lang') themeLang = v;
        if (key === 'tz') { applyTz(); resyncReminders(); toast('Heures affichées : ' + tzLabel()); }
        if (key === 'morning') { scheduleMorning(); toast(v === 'off' ? 'Rappel du matin désactivé' : 'Rappel chaque matin à 7 h'); }
        $$('button', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    $$('#uilang button', view).forEach(function (b) {
      b.addEventListener('click', function () { setUiLang(b.getAttribute('data-ui')); viewParametres(); });
    });
    var ps = $('#pinSet'); if (ps) ps.addEventListener('click', pinSheet);
    var pc = $('#pinChange'); if (pc) pc.addEventListener('click', pinSheet);
    var po = $('#pinOff'); if (po) po.addEventListener('click', function () { save('pin', null); toast('Code désactivé'); viewParametres(); });
    var an = $('#askNotif');
    if (an) an.addEventListener('click', function () { try { NATIVE.requestNotif(); } catch (e) {} setTimeout(viewParametres, 1500); });
    $('#clearFav').addEventListener('click', function () {
      if (!favs.length) { toast('Aucun favori'); return; }
      openSheet('<b style="font-size:17px">Effacer tous les favoris ?</b><p class="muted">' + favs.length + ' cantique(s) seront retirés.</p><div class="stack"><button class="btn primary" id="okClear">Oui, effacer</button><button class="btn ghost" data-close>Annuler</button></div>');
      $('#okClear').addEventListener('click', function () { favs = []; save('favs', favs); closeSheet(); viewParametres(); toast('Favoris effacés'); });
    });
  }

  function viewPolices() {
    setTab('menu');
    setTop('Police d\'écriture', FONTS.length + ' polices', { back: true });
    view.innerHTML = '<p class="muted" style="font-size:13.5px;margin:0 0 12px">S\'applique aux cantiques, à la Bible et à l\'application.</p><div class="fontlist" id="fontlist">' +
      FONTS.map(function (f) {
        var fam = f.content || f.stack;
        return '<button data-f="' + f.key + '" class="' + (settings.font === f.key ? 'on' : '') + '"' + (fam ? '' : ' disabled') + '>' +
          '<span class="fn" style="font-family:' + esc(fam || 'inherit') + '">' + esc(f.label) + (settings.font === f.key ? ' <span class="ck">Choisie</span>' : '') + '</span>' +
          '<span class="fs" style="font-family:' + esc(fam || 'inherit') + '">Mikafu Mawu · Mi pa ‘klunọ · Louez le Seigneur</span>' +
          '<span class="fnote">' + esc(f.note) + '</span></button>';
      }).join('') + '</div>';
    $$('#fontlist button', view).forEach(function (b) {
      b.addEventListener('click', function () {
        settings.font = b.getAttribute('data-f'); save('settings', settings); applySettings();
        $$('#fontlist button', view).forEach(function (x) {
          x.classList.toggle('on', x === b);
          var ck = $('.ck', x); if (ck) ck.remove();
        });
        $('.fn', b).insertAdjacentHTML('beforeend', ' <span class="ck">Choisie</span>');
        toast('Police : ' + b.querySelector('.fn').firstChild.textContent.trim());
      });
    });
  }

  // ================= SYNCHRONISATION (script Google de l'administrateur) =================
  var SYNC_URL = ((window.MONECC_CONFIG || {}).syncUrl || '').trim();
  var syncTimer = null;
  // le 0 de tête fait partie du numéro au Bénin (01…) et en Côte d'Ivoire : on ne l'enlève pas
  function normTel(v, ind) {
    var t = String(v || '').replace(/[^\d]/g, ''); ind = String(ind || '');
    if (ind && t.indexOf(ind) === 0 && t.length > ind.length + 7) t = t.slice(ind.length);
    if (ind === '229') { if (/^\d{8}$/.test(t)) t = '01' + t; else if (/^1\d{8}$/.test(t)) t = '0' + t; return t; }
    if (ind === '225') return t;
    return t.replace(/^0+/, '');
  }
  // v0.0.56 : le pays se reconnaît au numéro (ex. un numéro du Bénin tapé avec le drapeau du Togo)
  function guessCc(v, cc) {
    var raw = String(v || '').trim(), t = raw.replace(/[^\d]/g, '');
    if (/^(\+|00)/.test(raw)) {
      if (raw.indexOf('00') === 0) t = t.slice(2);
      var best = null;
      PAYS.forEach(function (x) { var ind = String(x[2]); if (ind && t.indexOf(ind) === 0 && (!best || ind.length > String(best[2]).length)) best = x; });
      return best ? best[0] : cc;
    }
    if (cc === 'TG') {
      if (/^01\d{8}$/.test(t)) return 'BJ';            // nouveau format du Bénin (01 + 8 chiffres)
      if (/^[4-6]\d{7}$/.test(t)) return 'BJ';         // ancien format du Bénin (les numéros du Togo commencent par 2, 7 ou 9)
      if (/^0[789]\d{9}$/.test(t)) return 'NG';
      if (/^0[2-5]\d{8}$/.test(t)) return 'GH';
    }
    if (cc === 'BJ' && /^[79]\d{7}$/.test(t)) return 'TG';
    return cc;
  }
  function fullPhone(p) { var ind = p.indicatif || (paysOf(p.cc) || [0, 0, ''])[2]; return '+' + ind + normTel(p.tel, ind); }
  function device() {
    var ua = navigator.userAgent || '';
    return (NATIVE ? 'Application Android' : (/iPhone|iPad/.test(ua) ? 'Web iPhone' : (/Android/.test(ua) ? 'Web Android' : 'Web ordinateur')));
  }
  function api(payload) {
    // corps en texte simple : requête « simple » acceptée par Google Apps Script
    return fetch(SYNC_URL, { method: 'POST', body: JSON.stringify(payload), redirect: 'follow' })
      .then(function (r) { return r.json(); });
  }
  function publicProfile(p) {
    var o = {};
    ['nom', 'cc', 'indicatif', 'tel', 'email', 'sexe', 'grade', 'paroisse', 'quartier', 'ville', 'pays', 'naissance', 'langue', 'inscrit'].forEach(function (k) { o[k] = p[k] || ''; });
    o.paysNom = p.pays ? ((paysOf(p.pays) || [])[1] || p.pays) : '';
    return o;
  }
  function snapshot() { return { favs: favs, notes: notes, settings: settings, lastRead: lastRead }; }
  function restoreData(d) {
    if (!d) return;
    if (Array.isArray(d.favs)) { favs = d.favs.filter(function (id) { return BY_ID[id]; }); try { localStorage.setItem('cc.favs', JSON.stringify(favs)); } catch (e) {} }
    if (Array.isArray(d.notes)) { notes = d.notes; try { localStorage.setItem('cc.notes', JSON.stringify(notes)); } catch (e) {} }
    if (d.settings) { settings = Object.assign(settings, d.settings); try { localStorage.setItem('cc.settings', JSON.stringify(settings)); } catch (e) {} applySettings(); }
    if (d.lastRead) { lastRead = d.lastRead; try { localStorage.setItem('cc.lastRead', JSON.stringify(lastRead)); } catch (e) {} }
    resyncReminders();
  }
  function setSyncState(st) { try { localStorage.setItem('cc.syncState', JSON.stringify({ st: st, at: Date.now() })); } catch (e) {} }
  function pushData() {
    if (!SYNC_URL || !profile || !profile.code) return;
    api({ action: 'save', phone: fullPhone(profile), code: profile.code, data: snapshot() })
      .then(function (r) { setSyncState(r && r.ok ? 'ok' : 'err'); if (r && r.ok) save('syncPending', false); })
      .catch(function () { setSyncState('wait'); try { localStorage.setItem('cc.syncPending', 'true'); } catch (e) {} });
  }
  function registerRemote(code) {
    return api({ action: 'register', phone: fullPhone(profile), code: code || '', profile: publicProfile(profile), device: device(), version: D.version });
  }
  window.MonEccSync = {
    changed: function () {
      if (!SYNC_URL || !profile || !profile.code) return;
      clearTimeout(syncTimer); syncTimer = setTimeout(pushData, 2500);
    }
  };
  function retryPending() {
    if (!SYNC_URL || !profile) return;
    if (load('pendingReg', false)) {
      registerRemote(profile.code).then(function (r) {
        if (r && r.ok && r.status !== 'exists') { try { localStorage.setItem('cc.pendingReg', 'false'); } catch (e) {} setSyncState('ok'); }
      }).catch(function () {});
    } else if (load('syncPending', false)) pushData();
    // v0.0.52 : signe de vie à l'ouverture (colonne « Dernière activité » de la feuille)
    try { api({ action: 'ping', phone: fullPhone(profile), version: D.version, device: device() }).catch(function () {}); } catch (e) {}
  }
  function askCodeSheet(onDone) {
    openSheet('<b style="font-size:17px">Ce numéro est déjà inscrit</b><p class="muted" style="margin:8px 0 12px">Entre ton code secret pour retrouver tes favoris, tes notes et tes réglages.</p>' +
      '<div class="form"><input id="cx" type="password" inputmode="numeric" maxlength="6" placeholder="Code secret"></div><div class="err" id="cxErr" hidden></div>' +
      '<div class="stack" style="margin-top:12px"><button class="btn primary" id="cxOk">Récupérer mes données</button><button class="btn ghost" id="cxSkip">Continuer sans récupérer</button></div>');
    $('#cxOk').addEventListener('click', function () {
      var c = $('#cx').value.trim();
      if (!/^\d{4,6}$/.test(c)) { $('#cxErr').textContent = 'Le code compte 4 à 6 chiffres.'; $('#cxErr').hidden = false; return; }
      $('#cxOk').textContent = 'Vérification…';
      registerRemote(c).then(function (r) {
        if (r && r.status === 'restored') { profile.code = c; save('profile', profile); restoreData(r.data); closeSheet(); toast('Tes données ont été récupérées'); onDone(); }
        else { $('#cxOk').textContent = 'Récupérer mes données'; $('#cxErr').textContent = 'Code incorrect.'; $('#cxErr').hidden = false; }
      }).catch(function () { $('#cxOk').textContent = 'Récupérer mes données'; $('#cxErr').textContent = 'Pas de connexion Internet. Réessaie plus tard.'; $('#cxErr').hidden = false; });
    });
    $('#cxSkip').addEventListener('click', function () { closeSheet(); onDone(); });
  }

  // ================= INSCRIPTION / PROFIL =================
  // v0.0.48 : étape 1 = numéro WhatsApp + code à 4 chiffres (donné sur la page de téléchargement),
  // étape 2 = paroisse, ville, pays, grade et âge. Sans code : nom, numéro et sexe en plus.
  var GRADES = ['Fidèle', 'Choriste', 'Visionnaire', 'Prophète', 'Prophétesse', 'Leader', 'Senior Leader', 'Évangéliste', 'Senior Évangéliste', 'Wolijah', 'Pasteur', 'Mère / Maman'];
  var GRADE_VISIT = 'Visiteur / pas encore membre';
  function ccPicker(cur, onPick) {
    openSheet('<b style="font-size:17px">Choisis ton pays</b><label class="searchbox card" style="margin:12px 0;box-shadow:none">' + I.search + '<input id="ccq" type="search" placeholder="Rechercher un pays ou un indicatif"></label><div class="cclist" id="ccl"></div>');
    function draw(q) {
      var f = fold(q || '').replace(/^\+/, '');
      var list = PAYS.filter(function (c) { return !f || fold(c[1]).indexOf(f) >= 0 || c[2].indexOf(f) === 0 || c[0].toLowerCase() === f; });
      if (f) list.sort(function (x, y) { var sx = (fold(x[1]).indexOf(f) === 0 || x[2] === f) ? 0 : 1, sy = (fold(y[1]).indexOf(f) === 0 || y[2] === f) ? 0 : 1; return sx - sy; });
      else list = ['TG', 'BJ', 'GH', 'NG', 'CI', 'BF', 'ML', 'FR'].map(paysOf).filter(Boolean).concat([null], list);
      $('#ccl').innerHTML = list.map(function (c) {
        if (!c) return '<div class="ccsep">Tous les pays</div>';
        return '<button type="button" data-c="' + c[0] + '"' + (c[0] === cur ? ' class="on"' : '') + '><span class="fl">' + flag(c[0]) + '</span><span class="nm">' + esc(c[1]) + '</span><span class="dc">+' + c[2] + '</span></button>';
      }).join('') || '<div class="hint">Aucun pays trouvé.</div>';
      $$('#ccl button').forEach(function (b) { b.addEventListener('click', function () { closeSheet(); onPick(b.getAttribute('data-c')); }); });
    }
    draw(''); $('#ccq').addEventListener('input', function () { draw(this.value); });
  }
  function ccBtnHtml(cc) { var c = paysOf(cc) || ['TG', 'Togo', '228']; return '<span class="fl">' + flag(c[0]) + '</span>+' + c[2] + '<svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>'; }
  function paysByName(n) { n = fold(n || ''); if (!n) return ''; var c = PAYS.filter(function (x) { return fold(x[1]) === n || x[0].toLowerCase() === n; })[0]; return c ? c[0] : ''; }
  function regErr(msg) { var el = $('#regErr'); if (!el) return; el.textContent = msg; el.hidden = !msg; if (msg) el.scrollIntoView({ block: 'center' }); }
  function welcomeHtml(txt) { return '<div class="welcome"><h1 class="wlogo"><img class="wmk-n" src="img/monecc-logo-clair.png" alt="Mon ECC"><img class="wmk-b" src="img/monecc-logo-sombre.png" alt=""></h1><p>' + txt + '</p></div>'; }

  function viewInscription(editing, st) {
    st = st || {};
    var p = Object.assign({ nom: '', cc: 'TG', tel: '', email: '', sexe: '', grade: '', paroisse: '', ville: '', pays: '', langue: settings.lang, naissance: '', code: '' }, profile || {}, st.p || {});
    var viaCode = !editing && !!st.viaCode;
    var cc = p.cc || 'TG';
    setTab(editing ? 'menu' : null);
    setTop(editing ? 'Mon profil' : 'Bienvenue', editing ? 'Modifier mes informations' : 'Inscription', { back: !!editing, isHome: !editing });
    var req = ' <span class="req">*</span>', opt = '<span class="opt">facultatif</span>';
    var age = String(p.naissance || '').replace(/^\d{4}-\d\d-\d\d$/, function (d) { var a = new Date().getFullYear() - +d.slice(0, 4); return a > 0 && a < 120 ? String(a) : ''; });
    var grades = GRADES.concat([GRADE_VISIT]);
    view.innerHTML = (editing ? '' : welcomeHtml(st.complete ? 'Bienvenue, ' + esc(String(p.nom || '').split(/\s+/)[0]) + ' ! Complète tes informations pour continuer.' : viaCode ? 'Bienvenue, ' + esc(p.nom.split(/\s+/)[0]) + ' ! Encore quelques informations pour commencer.' : 'Cantiques en 5 langues, Bible, agenda… Inscris-toi pour commencer.')) +
      '<form class="card page form" id="reg" autocomplete="on" novalidate>' +
      (viaCode
        ? '<div class="idsum"><b>' + esc(p.nom) + '</b><span>' + flag(cc) + ' +' + (paysOf(cc) || [0, 0, ''])[2] + ' ' + esc(p.tel) + (p.sexe ? ' · ' + esc(p.sexe) : '') + '</span><button type="button" class="linkbtn" id="notMe">Ce n’est pas moi</button></div>'
        : '<label for="rn" style="margin-top:0">Nom et prénoms' + req + '</label><input id="rn" autocomplete="name" placeholder="Ex. Kodjo Mensah" value="' + esc(p.nom) + '">' +
          '<label for="rt">Numéro WhatsApp' + req + '</label><div class="phone"><button type="button" class="cc" id="ccBtn">' + ccBtnHtml(cc) + '</button><input id="rt" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="90 00 00 00" value="' + esc(p.tel) + '"></div>' +
          '<label>Sexe' + req + '</label><div class="cats" id="sx">' + ['Homme', 'Femme'].map(function (x) { return '<button type="button" data-v="' + x + '" class="' + (p.sexe === x ? 'on' : '') + '">' + x + '</button>'; }).join('') + '</div>') +
      '<label for="rp"' + (viaCode ? ' style="margin-top:0"' : '') + '>Paroisse' + req + '</label><input id="rp" list="parlist" autocomplete="off" placeholder="Choisis ou écris ta paroisse" value="' + esc(p.paroisse) + '"><datalist id="parlist"><option value="Pas encore de paroisse">' + allParoisses().map(function (x) { return '<option value="' + esc(x.nom) + '">' + esc(x.ville) + '</option>'; }).join('') + '</datalist>' +
      '<label for="rq">Quartier de la paroisse' + req + '</label><input id="rq" autocomplete="off" placeholder="Ex. Bè Kpota" value="' + esc(p.quartier || '') + '">' +
      '<div class="two"><div><label for="rv">Ville' + req + '</label><input id="rv" autocomplete="address-level2" placeholder="Ex. Lomé" value="' + esc(p.ville) + '"></div>' +
      '<div><label for="rpy">Pays' + req + '</label><select id="rpy"><option value="">—</option>' + PAYS.map(function (c) { return '<option value="' + c[0] + '"' + ((p.pays || cc) === c[0] ? ' selected' : '') + '>' + flag(c[0]) + ' ' + esc(c[1]) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="two"><div><label for="rg">Grade' + req + '</label><select id="rg"><option value="">Choisir…</option>' + grades.map(function (g) { return '<option' + (p.grade === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + (p.grade && grades.indexOf(p.grade) < 0 ? '<option selected>' + esc(p.grade) + '</option>' : '') + '</select></div>' +
      '<div><label for="rb">Âge' + req + '</label><input id="rb" type="number" inputmode="numeric" min="5" max="110" placeholder="Ex. 28" value="' + esc(age) + '"></div></div>' +
      '<label for="re">E-mail ' + opt + '</label><input id="re" type="email" inputmode="email" autocomplete="email" placeholder="nom@exemple.com" value="' + esc(p.email) + '">' +
      (editing
        ? '<h3 class="opt-title">Préférences</h3>' +
          '<label>Langue de cantiques préférée ' + opt + '</label><div class="cats" id="lgs">' + LANGS.map(function (l) { return '<button type="button" data-v="' + l + '" class="' + (p.langue === l ? 'on' : '') + '">' + LANG[l].name + '</button>'; }).join('') + '</div>' +
          ''
        : '') +
      '<div class="err" id="regErr" hidden></div>' +
      (SYNC_URL ? '<p class="consent">🔒 En t\'inscrivant, ton nom, ton numéro et les informations remplies sont transmis à l\'équipe Mon ECC pour gérer ton compte.</p>'
        : '<p class="consent">🔒 Tes informations restent sur ton téléphone.</p>') +
      (editing && SYNC_URL ? '<div class="syncbox" id="syncbox"></div>' : '') +
      '<div class="stack" style="margin-top:14px"><button class="btn primary" type="submit">' + (editing ? 'Enregistrer' : 'Commencer') + '</button></div></form>';

    function pickOne(sel, key) {
      $$(sel + ' button', view).forEach(function (b) {
        b.addEventListener('click', function () {
          var on = !b.classList.contains('on');
          $$(sel + ' button', view).forEach(function (x) { x.classList.remove('on'); });
          if (on) b.classList.add('on');
          p[key] = on ? b.getAttribute('data-v') : '';
        });
      });
    }
    pickOne('#sx', 'sexe'); pickOne('#lgs', 'langue');
    if ($('#notMe')) $('#notMe').addEventListener('click', function () { viewConnexion(); });
    var ccManual = false;
    if ($('#rt')) $('#rt').addEventListener('blur', function () {
      var g = guessCc($('#rt').value, cc);
      if (g && g !== cc && !(ccManual && !/^(\+|00)/.test($('#rt').value.trim()))) {
        var px = paysOf(g); if (!px) return;
        cc = g; $('#ccBtn').innerHTML = ccBtnHtml(cc); if (!editing) $('#rpy').value = cc;
        toast('Numéro ' + (px[1] === 'Bénin' ? 'du Bénin' : 'de ' + px[1]) + ' reconnu ' + flag(g) + ' : touche le drapeau pour changer');
      }
    });
    if ($('#ccBtn')) $('#ccBtn').addEventListener('click', function () {
      ccPicker(cc, function (c) { cc = c; ccManual = true; $('#ccBtn').innerHTML = ccBtnHtml(cc); if (!$('#rpy').value || !editing) $('#rpy').value = cc; $('#rt').focus(); });
    });
    function parMatch(v) { v = fold(v || ''); if (!v) return null; var L = allParoisses().filter(function (x) { return fold(x.nom) === v; }); if (!L.length) return null; return L.filter(function (x) { return (x.pays || '').toUpperCase() === cc; })[0] || L[0]; }
    $('#rp').addEventListener('change', function () { var m = parMatch(this.value); if (m && m.ville && !$('#rv').value.trim()) $('#rv').value = m.ville; if (m && m.lieu && !$('#rq').value.trim()) $('#rq').value = String(m.lieu).split(',').pop().trim(); if (m && m.pays && /^[A-Z]{2}$/.test(m.pays) && paysOf(m.pays)) $('#rpy').value = m.pays; });
    var sb = $('#syncbox');
    if (sb) {
      var ss = load('syncState', null);
      var msg = !profile.code ? ['ok', 'Tes informations sont enregistrées auprès de l’équipe Mon ECC'] :
        (ss && ss.st === 'ok' ? ['ok', 'Données sauvegardées en ligne'] : (ss && ss.st === 'wait' ? ['wait', 'En attente de connexion Internet'] : ['', 'Sauvegarde en ligne active']));
      sb.innerHTML = '<span class="dotst ' + msg[0] + '"></span><span>' + msg[1] + (ss && ss.at ? ' · ' + new Date(ss.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '') + '</span>';
    }
    $('#reg').addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = viaCode ? p.nom : $('#rn').value.trim().replace(/\s+/g, ' ');
      if (!viaCode && !ccManual) { var g2 = guessCc($('#rt').value, cc); if (g2 && paysOf(g2) && g2 !== cc) { cc = g2; $('#ccBtn').innerHTML = ccBtnHtml(cc); if (!editing) $('#rpy').value = cc; } }
      var tel = viaCode ? String(p.tel) : normTel($('#rt').value, (paysOf(cc) || [0, 0, ''])[2]);
      var par = $('#rp').value.trim(), qua = $('#rq').value.trim().replace(/\s+/g, ' '), ville = $('#rv').value.trim(), pays = $('#rpy').value, grade = $('#rg').value, ag = $('#rb').value.trim();
      var mail = $('#re').value.trim(), code = $('#rc') ? $('#rc').value.trim() : (p.code || '');
      var err = '';
      if (nom.length < 2) err = 'Écris ton nom et tes prénoms.';
      else if (tel.length < 6 || tel.length > 15) err = 'Écris un numéro WhatsApp valide.';
      else if (!p.sexe) err = 'Choisis Homme ou Femme.';
      else if (par.length < 2) err = 'Choisis ta paroisse (ou « Pas encore de paroisse »).';
      else if (qua.length < 2 && par !== 'Pas encore de paroisse') err = 'Écris le quartier de ta paroisse.';
      else if (ville.length < 2) err = 'Écris ta ville.';
      else if (!pays) err = 'Choisis ton pays.';
      else if (!grade) err = 'Choisis ton grade dans l’Église (ou « Visiteur »).';
      else if (!/^\d{1,3}$/.test(ag) || +ag < 5 || +ag > 110) err = 'Écris ton âge (en années).';
      else if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) err = 'L\'e-mail ne semble pas valide (ou laisse-le vide).';
      else if (code && !/^\d{4,6}$/.test(code)) err = 'Le code secret doit compter 4 à 6 chiffres (ou laisse-le vide).';
      if (err) { regErr(err); return; }
      regErr('');
      var isNew = !profile;
      profile = { nom: nom, cc: cc, indicatif: (paysOf(cc) || [0, 0, '228'])[2], tel: tel, email: mail, sexe: p.sexe, grade: grade, paroisse: par, quartier: qua,
        ville: ville, pays: pays, naissance: ag, langue: p.langue || settings.lang || '', inscrit: (profile && profile.inscrit) || Date.now(), code: code };
      if (tzOfPays(pays || cc) != null && settings.tz !== 'auto') { settings.tz = 'auto'; save('settings', settings); }
      save('profile', profile); applyTz(); if (typeof resyncReminders === 'function') resyncReminders();
      var go = function () {
        if (isNew || st.complete) { if (location.hash === '#accueil') route(); else location.hash = '#accueil'; }
        else { if (history.length > 1) history.back(); else location.hash = '#accueil'; }
      };
      if (SYNC_URL) {
        var btn = $('#reg button[type=submit]'); btn.textContent = 'Connexion…'; btn.disabled = true;
        var rq = isNew ? registerRemote(code) : api({ action: 'update', phone: fullPhone(profile), code: code, profile: publicProfile(profile), device: device(), version: D.version });
        rq.then(function (r) {
          btn.disabled = false;
          if (r && r.status === 'restored') { if (r.data) restoreData(r.data); setSyncState('ok'); toast('Bienvenue, ' + nom.split(/\s+/)[0] + ' !'); go(); return; }
          // v0.0.52 : plus jamais de code demandé ; la fiche sera complétée dès que le serveur l'accepte
          if (r && r.status === 'exists') { try { localStorage.setItem('cc.pendingReg', 'true'); } catch (e3) {} setSyncState('wait'); toast('Bienvenue, ' + nom.split(/\s+/)[0] + ' !'); go(); return; }
          setSyncState(r && r.ok ? 'ok' : 'err');
          if (r && r.ok && code) pushData();
          toast(isNew ? 'Bienvenue, ' + nom.split(/\s+/)[0] + ' !' : 'Profil enregistré'); go();
        }).catch(function () {
          try { localStorage.setItem('cc.pendingReg', 'true'); } catch (e2) {}
          setSyncState('wait'); btn.disabled = false;
          toast(isNew ? 'Bienvenue, ' + nom.split(/\s+/)[0] + ' ! (envoi dès qu\'Internet revient)' : 'Profil enregistré'); go();
        });
        return;
      }
      toast(isNew ? 'Bienvenue, ' + nom.split(/\s+/)[0] + ' !' : 'Profil enregistré');
      go();
    });
  }

  // étape 1 : numéro WhatsApp + code à 4 chiffres
  function viewConnexion() {
    var cc = 'TG';
    setTab(null);
    setTop('Bienvenue', 'Inscription', { isHome: true });
    view.innerHTML = welcomeHtml('Cantiques en 5 langues, Bible, agenda… Connecte-toi avec ton numéro WhatsApp et ton code.') +
      '<form class="card page form" id="lg" novalidate>' +
      '<label for="lt" style="margin-top:0">Numéro WhatsApp <span class="req">*</span></label><div class="phone"><button type="button" class="cc" id="ccBtn">' + ccBtnHtml(cc) + '</button><input id="lt" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="90 00 00 00"></div>' +
      '<label for="lk">Code à 4 chiffres <span class="req">*</span></label><input id="lk" class="codein" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="• • • •">' +
      '<p class="hint" style="margin-top:6px">C’est le code affiché sur la page de téléchargement, celui que tu as envoyé sur WhatsApp.</p>' +
      '<div class="err" id="regErr" hidden></div>' +
      '<div class="stack" style="margin-top:14px"><button class="btn primary" type="submit">Continuer</button><button class="btn" type="button" id="noCode">Je n’ai pas de code</button></div></form>';
    $('#ccBtn').addEventListener('click', function () { ccPicker(cc, function (c) { cc = c; $('#ccBtn').innerHTML = ccBtnHtml(cc); $('#lt').focus(); }); });
    $('#noCode').addEventListener('click', function () { viewInscription(false, { viaCode: false, p: { cc: cc, tel: $('#lt').value.replace(/[^\d]/g, '').replace(/^0+/, '') } }); window.scrollTo(0, 0); });
    $('#lg').addEventListener('submit', function (e) {
      e.preventDefault();
      var tel = $('#lt').value.replace(/[^\d]/g, '').replace(/^0+/, ''), code = $('#lk').value.replace(/\D/g, '');
      if (tel.length < 6 || tel.length > 15) { regErr('Écris ton numéro WhatsApp.'); return; }
      if (!/^\d{4,6}$/.test(code)) { regErr('Écris ton code à 4 chiffres.'); return; }
      regErr('');
      var btn = $('#lg button[type=submit]'); btn.disabled = true; btn.textContent = 'Vérification…';
      var c = paysOf(cc) || ['TG', 'Togo', '228'];
      api({ action: 'login', phone: '+' + c[2] + tel, code: code }).then(function (r) {
        btn.disabled = false; btn.textContent = 'Continuer';
        if (r && r.ok && r.profile) {
          var pr = r.profile, pp = { nom: pr.nom || '', sexe: pr.sexe || '', cc: c[0], tel: tel, code: code, email: pr.email || '', grade: pr.grade || '', paroisse: pr.paroisse || '', quartier: pr.quartier || '', ville: pr.ville || '', pays: paysByName(pr.paysNom) || c[0], naissance: pr.naissance || '' };
          if (r.data) restoreData(r.data);
          if (!pp.nom || !pp.sexe) { viewInscription(false, { viaCode: false, p: pp }); return; }
          viewInscription(false, { viaCode: true, p: pp }); window.scrollTo(0, 0); return;
        }
        if (r && r.error === 'code') regErr('Ce code ne correspond pas à ce numéro. Vérifie-le, ou touche « Je n’ai pas de code ».');
        else if (r && r.error === 'inconnu') regErr('Ce numéro n’est pas encore inscrit. Vérifie l’indicatif et le numéro, ou touche « Je n’ai pas de code ».');
        else regErr('Le serveur n’a pas répondu. Réessaie, ou touche « Je n’ai pas de code ».');
      }).catch(function () {
        btn.disabled = false; btn.textContent = 'Continuer';
        regErr('Pas de connexion Internet. Réessaie, ou touche « Je n’ai pas de code ».');
      });
    });
  }

  // ================= v0.0.6 : PROGRAMME ECC, TOME 2, LIVRETS, DÉCOUVRIR =================
  var E = window.ECC || { weeks: [], recap: [], annonces: [], actus: [], hist: [], bio: [], grades: { groups: [] }, quiz: [], gal: [], tome2: { index: {}, skips: [] }, livrets: [], prieres: [] };

  // ---------- heures : le programme officiel est écrit à l'heure du Bénin (GMT+1) ----------
  var SRC_TZ = 60;
  var TZ_OPTS = [['auto', 'Selon mon pays'], ['gmt', 'Togo (GMT)'], ['gmt1', 'Bénin · Nigeria (GMT+1)']];
  // pays à l'heure GMT et à GMT+1 : en mode « Selon mon pays », l'heure suit le pays choisi dans le profil
  var TZ_GMT0 = ['TG', 'GH', 'CI', 'BF', 'ML', 'SN', 'GN', 'GM', 'SL', 'LR', 'GW', 'MR'];
  var TZ_GMT1 = ['BJ', 'NG', 'CM', 'NE', 'TD', 'GA', 'CG', 'CF', 'GQ', 'AO'];
  function tzOfPays(cc) { cc = String(cc || '').toUpperCase(); return TZ_GMT0.indexOf(cc) >= 0 ? 0 : TZ_GMT1.indexOf(cc) >= 0 ? 60 : null; }
  function tzMinutes() {
    if (settings.tz === 'gmt') return 0; if (settings.tz === 'gmt1') return 60;
    var p = profile ? tzOfPays(profile.pays || profile.cc) : null;
    return p != null ? p : -new Date().getTimezoneOffset();
  }
  function tzLabel(m) { if (m == null) m = tzMinutes(); var h = m / 60; return 'GMT' + (h ? (h > 0 ? '+' : '−') + Math.abs(h) : ''); }
  function hShift(str, src) {
    if (typeof str !== 'string' || !str) return str;
    var d = tzMinutes() - (src == null ? SRC_TZ : src);
    if (!d) return str;
    function f(tot, two) { tot = ((tot % 1440) + 1440) % 1440; var H = Math.floor(tot / 60), M = tot % 60; return (two && H < 10 ? '0' : '') + H + 'h' + (M ? (M < 10 ? '0' : '') + M : ''); }
    return str.replace(/[Mm]inuit \(00h\)/g, '00h').replace(/(^|[^\w:])(\d{1,2})h(\d{2})?(?![\w])/g, function (m, pre, H, M) {
      var h = +H; if (h > 24) return m;
      return pre + f(h * 60 + (+M || 0) + d, H.length === 2);
    }).replace(/\b([Mm])inuit\b/g, function () { return f(d, false); });
  }
  function hDeep(o, src) {
    if (typeof o === 'string') return hShift(o, src);
    if (Array.isArray(o)) return o.map(function (x) { return hDeep(x, src); });
    if (o && typeof o === 'object') { var r = {}; for (var k in o) r[k] = (k === 'r1' || k === 'r2' || k === 'label') ? o[k] : hDeep(o[k], src); return r; }
    return o;
  }
  var E_SRC = JSON.parse(JSON.stringify({ weeks: E.weeks, recap: E.recap, annonces: E.annonces, actus: E.actus, quiz: E.quiz, tb2027: E.tb2027 || null }));
  function tzNote() {
    var m = tzMinutes();
    return '<a class="tznote" href="#parametres">🕑 Heures affichées à l’heure de ton pays (' + tzLabel(m) + ')' + (m !== SRC_TZ ? ' · le livret officiel est à l’heure du Bénin (GMT+1)' : '') + ' ›</a>';
  }
  function applyTz() {
    ['weeks', 'recap', 'annonces', 'actus', 'quiz', 'tb2027'].forEach(function (k) { if (E_SRC[k]) E[k] = hDeep(E_SRC[k]); });
    ALLDAYS = []; E.weeks.forEach(function (w) { w.days.forEach(function (d) { ALLDAYS.push({ d: d, w: w }); }); });
    var lastD = ALLDAYS.length ? ALLDAYS[ALLDAYS.length - 1].d.date : '';
    ((E.tb2027 && E.tb2027.pn) || []).forEach(function (w) { w.days.forEach(function (d) { if (d.date > lastD) ALLDAYS.push({ d: d, w: { theme: w.theme, n: w.n, y2027: true } }); }); });
  }
  applyTz();
    function isoToday() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function isoDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dateLabel(s) { var d = isoDate(s); return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]; }
  var ALLDAYS = [];
  E.weeks.forEach(function (w) { w.days.forEach(function (d) { ALLDAYS.push({ d: d, w: w }); }); });
  (function () { var lastD = ALLDAYS.length ? ALLDAYS[ALLDAYS.length - 1].d.date : ''; ((E.tb2027 && E.tb2027.pn) || []).forEach(function (w) { w.days.forEach(function (d) { if (d.date > lastD) ALLDAYS.push({ d: d, w: { theme: w.theme, n: w.n, y2027: true } }); }); }); })();
  function weekOf(iso) {
    for (var i = 0; i < E.weeks.length; i++) {
      var w = E.weeks[i], a = w.days[0].date, z = w.days[w.days.length - 1].date;
      var start = isoDate(a); start.setDate(start.getDate() - ((start.getDay() + 4) % 7)); // semaine du mercredi au mardi
      var end = new Date(start); end.setDate(end.getDate() + 6);
      var t = isoDate(iso);
      if (t >= start && t <= end) return { w: w, idx: Math.round((t - start) / 86400000) };
    }
    return null;
  }
  function lectureDuJour() {
    var t = isoToday();
    for (var i = 0; i < ALLDAYS.length; i++) {
      if (ALLDAYS[i].d.date === t) return { x: ALLDAYS[i], today: true };
      if (ALLDAYS[i].d.date > t) {
        var diff = Math.round((isoDate(ALLDAYS[i].d.date) - isoDate(t)) / 86400000);
        return diff <= 3 ? { x: ALLDAYS[i], today: false, diff: diff } : null;
      }
    }
    return null;
  }
  function t2Has(n) { return !!BY_ID['goun2-' + n]; }
  function t2Skip(n) { return (T2D.skips || []).filter(function (s) { return n >= s[0] && n <= s[1]; })[0]; }
  // lien d'un numéro du programme vers le cantique dans une langue
  function progTarget(country, num, lang) {
    if (country === 'nigeria') {
      var base = BY_ID['yo-' + num];
      if (lang === 'yo' || lang === 'en') return BY_ID[lang + '-' + num] ? '#h-' + lang + '-' + num : null;
      if (base && base.eq && base.eq[lang]) return '#h-' + base.eq[lang];
      return null;
    }
    if (lang === 'goun') return BY_ID['goun-' + num] ? '#h-goun-' + num : (t2Has(num) ? '#h-goun2-' + num : null);
    if (lang === 'ewe') return BY_ID['ewe-' + num] ? '#h-ewe-' + num : null;
    var src = BY_ID['goun-' + num] || BY_ID['ewe-' + num];
    if (src && src.eq && src.eq[lang]) return '#h-' + src.eq[lang];
    return null;
  }
  function hymnPicker(country, num) {
    var langs = country === 'nigeria' ? ['yo', 'en', 'fr', 'goun', 'ewe'] : ['goun', 'ewe', 'fr', 'yo', 'en'];
    var btns = langs.map(function (lg) {
      var href = progTarget(country, num, lg);
      var h = href && href.indexOf('#h-') === 0 ? BY_ID[href.slice(3)] : null;
      var label = href ? (h ? esc(h.title) : '') : 'Pas encore disponible';
      return '<a class="lang-btn ' + lg + (href ? '' : ' off') + '"' + (href ? ' href="' + href + '"' : '') + '><span class="code">' + LANG[lg].short + '</span><span class="t">' + (h ? LANG[lg].name + (h.tome2 ? ' T2' : '') + ' n°' + esc(h.label) + ' · ' : '') + label + '</span></a>';
    }).join('');
    if (country === 'benin' && BY_ID['goun-' + num] && t2Has(num)) btns += '<a class="lang-btn goun" href="#h-goun2-' + num + '"><span class="code">T2</span><span class="t">Goun Tome 2 n°' + num + ' · ' + esc(BY_ID['goun2-' + num].title) + '</span></a>';
    openSheet('<b style="font-size:17px">Cantique n°' + num + ' · numérotation ' + (country === 'nigeria' ? 'Nigeria' : 'Bénin') + '</b><p class="muted" style="margin:4px 0 12px;font-size:13.5px">' + (country === 'nigeria' ? 'Numéros du recueil yoruba / anglais.' : 'Numéros des recueils goun / eʋe.') + ' Choisis la langue :</p><div class="lang-buttons">' + btns + '</div><button class="btn ghost" data-close style="margin-top:10px">Fermer</button>');
    $$('#sheetBody a[href]').forEach(function (a) { a.addEventListener('click', closeSheet); });
  }
  function bindPickers(root) {
    $$('[data-pick]', root || view).forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); var p = b.getAttribute('data-pick').split(':'); hymnPicker(p[0], /^\d+$/.test(p[1]) ? +p[1] : p[1]); });
    });
  }
  function chips(country, list, hiIdx) {
    return list.map(function (n, i) { return '<button class="hchip' + (i === hiIdx ? ' hi' : '') + '" data-pick="' + country + ':' + n + '">' + n + '</button>'; }).join('');
  }
  function refLink(r) { return '<a class="reflink" href="#bible-' + r.b + '-' + r.c + '-' + r.v + '">' + esc(r.label) + '</a>'; }
  function cantiqueDuJour() {
    var wk = weekOf(isoToday()); if (!wk) return null;
    var country = (settings.lang === 'yo' || settings.lang === 'en') ? 'nigeria' : 'benin';
    var list = wk.w.hymns[country], i = wk.idx % list.length, num = list[i];
    var href = progTarget(country, num, settings.lang) || progTarget(country, num, country === 'nigeria' ? 'yo' : 'goun') || progTarget(country, num, 'ewe');
    return { w: wk.w, country: country, num: num, href: href, idx: i };
  }

  // ---------- bannière d'annonces ----------
  function annoncesActives() {
    var t = isoToday();
    return E.annonces.filter(function (a) { return a.from <= t && t <= a.to; });
  }
  function bannerHtml() {
    var lim = new Date(); lim.setDate(lim.getDate() - 30); var limIso = lim.getFullYear() + '-' + pad(lim.getMonth() + 1) + '-' + pad(lim.getDate());
    var today = isoToday();
    var arts = (typeof allArticles === 'function' ? allArticles() : []).filter(function (a) { return a.une ? a.une >= today : (!a.date || a.date >= limIso); }).slice(0, 5)
      .map(function (a) { return { art: 1, vis: a.vis, t: a.titre, d: a.resume || artExcerpt(a, 90), go: '#article-' + a.id, cov: a.vis ? '' : artCover(a), cat: a.cat }; });
    // v0.0.37 : la bande du haut sert uniquement aux actualités ; les annonces sont dans Notifications
    var list = arts.length ? arts : [{ art: 1, t: 'Les actualités de l’Église', d: 'Communiqués, nouvelles des diocèses et des paroisses, documents à télécharger : tout sera publié ici.', go: '#actualites', cov: '', cat: '' }];
    if (!list.length) list = [{ t: 'Programme de l’année ECC', d: 'Lectures bibliques et cantiques de chaque culte.', go: '#programme-ecc' }];
    return '<div class="annonces" id="annonces">' + list.map(function (a, i) {
      if (a.img) return '<a class="annonce poster' + (i === 0 ? ' on' : '') + '" href="' + esc(a.go || '#notifications') + '"' + (/^https?:/.test(a.go || '') ? ' target="_blank" rel="noopener"' : '') + '><img src="' + esc(remoteUrl(a.img)) + '" alt="" onerror="var p=this.parentNode;p.classList.remove(\'poster\');this.outerHTML=\'<span class=ak>Annonce</span><b>' + esc(a.t).replace(/'/g, '&#39;') + '</b>\'"></a>';
      if (a.vis) return newsSlideHtml(a, i);
      if (a.art) return '<a class="annonce artslide' + (a.cov ? ' hasimg' : '') + (i === 0 ? ' on' : '') + '" href="' + esc(a.go) + '"' + (a.cov ? ' style="background-image:linear-gradient(100deg,rgba(28,14,78,.92) 0%,rgba(28,14,78,.62) 55%,rgba(28,14,78,.2) 100%),' + esc(cssUrl(a.cov)) + '"' : '') + '><span class="ak">📰 Actualité' + (a.cat ? ' · ' + esc(a.cat) : '') + '</span><b>' + esc(a.t) + '</b><small>' + esc(a.d) + '</small></a>';
      return '<a class="annonce' + (i === 0 ? ' on' : '') + '" href="' + a.go + '"><span class="ak">Annonce</span><b>' + esc(a.t) + '</b><small>' + esc(a.d) + '</small></a>';
    }).join('') + (list.length > 1 ? '<div class="adots nprog">' + list.map(function (a, i) { return '<i class="' + (i === 0 ? 'on' : '') + '"><b></b></i>'; }).join('') + '</div>' : '') + '</div>';
  }
  // v0.0.39 : visuels animés des actualités Mon ECC (dessinés en CSS, aucune image à charger)
  function newsVisHtml(v) {
    var phone = function (inner, cls) { return '<span class="nphone' + (cls ? ' ' + cls : '') + '"><span class="nscr">' + inner + '</span></span>'; };
    var app = '<img src="logo.png" alt=""><i></i><i></i><i class="s"></i>';
    if (v === 'stores') return '<span class="nvis v-stores">' + phone(app) +
      '<span class="nbadge b1"><svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 18.5h3"/></svg><span><small>Bientôt sur</small><b>App Store</b></span></span>' +
      '<span class="nbadge b2"><svg viewBox="0 0 24 24"><path d="M6 3.5v17l14-8.5z"/></svg><span><small>Bientôt sur</small><b>Google Play</b></span></span><span class="nspark">✦</span></span>';
    if (v === 'site') return '<span class="nvis v-site"><span class="nbrowser"><span class="nbar"><i></i><i></i><i></i><em>monecc.github.io</em></span><span class="nbody"><img src="logo.png" alt=""><span><i></i><i></i><i class="s"></i></span></span></span>' + phone(app, 'sm') + '</span>';
    if (v === 'tiktok') return '<span class="nvis v-tiktok">' + phone('<span class="nnote">♪</span><em>@monecc.tg</em>', 'dark') + '<span class="nfx h1">❤</span><span class="nfx h2">❤</span><span class="nfx n1">♪</span></span>';
    return '';
  }
  function newsSlideHtml(a, i) {
    return '<a class="annonce newsslide ns-' + esc(a.vis) + (i === 0 ? ' on' : '') + '" href="' + esc(a.go) + '"><span class="ntxt"><span class="ak">📰 Actualité' + (a.cat ? ' · ' + esc(a.cat) : '') + '</span><b>' + esc(a.t) + '</b><small>' + esc(a.d) + '</small><span class="ngo">Lire ›</span></span>' + newsVisHtml(a.vis) + '</a>';
  }
  var bannerTimer = null;
  function startBanner() {
    clearInterval(bannerTimer);
    var box = $('#annonces'); if (!box) return;
    var items = $$('.annonce', box), dots = $$('.adots i', box), k = 0;
    if (items.length < 2) return;
    box.classList.add('slider');
    function go(n, back) {
      if (n === k) return;
      var old = items[k];
      items.forEach(function (it) { it.classList.remove('out', 'back'); });
      old.classList.remove('on'); old.classList.add('out'); if (back) { old.classList.add('back'); items[n].classList.add('back'); }
      dots[k].classList.remove('on', 'done'); k = n;
      dots.forEach(function (d, j) { d.classList.toggle('done', j < k); });
      void items[k].offsetWidth; items[k].classList.add('on'); dots[k].classList.add('on');
      setTimeout(function () { old.classList.remove('out', 'back'); items[k].classList.remove('back'); }, 800);
    }
    function tick() { bannerTimer = setInterval(function () {
      if (!document.body.contains(box)) { clearInterval(bannerTimer); return; }
      if (document.hidden) return;
      go((k + 1) % items.length);
    }, 6000); }
    tick();
    var x0 = null, y0 = 0, moved = false;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; moved = false; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { moved = true; clearInterval(bannerTimer); go(dx < 0 ? (k + 1) % items.length : (k - 1 + items.length) % items.length, dx > 0); tick(); }
    }, { passive: true });
    box.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  }
  var MINI = [
    ['#livrets', '📜', 'Livrets', '#7C3AED'],
    ['#histoire', '🏛', 'Historique', '#0EA5A0'], ['#ppf', '✝', 'PPF & successeurs', '#4B2FD6'],
    ['#grades', '🎖', 'Grades', '#E5A800'], ['#galerie', '🖼', 'Galerie', '#E11D48'], ['#musique', '🎶', 'Musique', '#DB2777']
  ];
  function miniTiles() {
    return '<div class="minitiles">' + MINI.map(function (m) {
      return '<a class="mini" href="' + m[0] + '"><span style="background:' + m[3] + '1F;color:' + m[3] + '">' + m[1] + '</span><b>' + m[2] + '</b></a>';
    }).join('') + '</div>';
  }

  // ---------- Goun : tomes ----------
  function viewGounTomes() {
    return viewBook('goun');
    setTab('themes');
    setTop('Recueil Goun', 'Choisis le tome', { back: true });
    view.innerHTML = '<div class="bigcards">' +
      '<a class="bigcard g-green" href="#livre-goun"><span class="bi"><b style="font-size:20px">T1</b></span><span><b>Tome 1</b><small>Ancien recueil · ' + BOOK.goun.filter(function (h) { return !h.univ && !h.empty; }).length + ' cantiques</small></span></a>' +
      '<a class="bigcard g-violet" href="#tome2"><span class="bi"><b style="font-size:20px">T2</b></span><span><b>Tome 2 · Ohanwe Awetọ 2</b><small>Nouveau recueil · ' + T2LIST.length + ' cantiques saisis</small></span></a></div>';
  }
  function viewTome2() {
    setTab('themes');
    setTop('Goun · Tome 2', 'Ohanwe Awetọ 2 · ' + T2LIST.length + ' cantiques', { back: true });
    var secs = T2D.sections || [];
    var html = '<label class="searchbox card" style="margin-bottom:14px;box-shadow:none">' + I.search + '<input id="t2q" type="number" inputmode="numeric" min="1" max="430" placeholder="Numéro du cantique (ex. 17)"></label><div id="t2r"></div>';
    secs.forEach(function (s, i) {
      var end = secs[i + 1] ? secs[i + 1][0] - 1 : (T2D.max || 430);
      var hs = T2LIST.filter(function (h) { return h.n >= s[0] && h.n <= end; });
      if (!hs.length) return;
      html += '<h2 class="section">' + esc(s[1]) + '</h2><div class="card list">' + hs.map(function (h) { return row(h, 'Tome 2'); }).join('') + '</div>';
    });
    if (T2LIST.length < 370) html += '<div class="banner" style="margin-top:14px">Saisie du Tome 2 en cours : ' + T2LIST.length + ' cantiques saisis. Les suivants arrivent dans les prochaines versions.</div>';
    view.innerHTML = html;
    var q = $('#t2q');
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var n = parseInt(q.value, 10); if (n) location.hash = '#t2-' + n; } });
    q.addEventListener('input', function () {
      var n = parseInt(q.value, 10), r = $('#t2r');
      if (!n) { r.innerHTML = ''; return; }
      var h = BY_ID['goun2-' + n];
      r.innerHTML = h ? '<div class="card list" style="margin-bottom:14px">' + row(h, 'Tome 2') + '</div>' : '<div class="banner">' + t2Missing(n) + '</div>';
    });
  }
  function t2Missing(n) {
    var sk = t2Skip(n);
    if (sk) return 'Le n°' + n + ' n’est pas dans le Tome 2 : le livre renvoie au Tome 1 pour les n°' + sk[0] + ' à ' + sk[1] + '.' + (BY_ID['goun-' + n] ? ' <a href="#h-goun-' + n + '">Ouvrir le Tome 1</a>' : '');
    if (n > (T2D.max || 430)) return 'Le Tome 2 s’arrête au n°' + (T2D.max || 430) + '.';
    if ((T2D.missing || []).indexOf(n) >= 0) return 'Le n°' + n + ' est sur une page qui manque dans le document reçu (pages 24 et 25 du livre).' + (BY_ID['goun-' + n] ? ' <a href="#h-goun-' + n + '">Ouvrir le Tome 1</a>' : '');
    return 'Le n°' + n + ' n’est pas encore saisi.' + (BY_ID['goun-' + n] ? ' <a href="#h-goun-' + n + '">Ouvrir le Tome 1</a>' : '');
  }
  function viewT2Hymn(n) {
    if (t2Has(n)) { location.replace('#h-goun2-' + n); return; }
    setTab('themes');
    setTop('Goun Tome 2', 'Cantique n°' + n, { back: true });
    view.innerHTML = '<div class="empty"><div class="ico">📖</div><b>Cantique n°' + n + '</b>' + t2Missing(n) + '</div><a class="btn ghost" href="#tome2">Retour au Tome 2</a>';
  }

  // ---------- Programme ECC ----------
  function viewProgrammeEcc() {
    // v0.0.25 : programmes spéciaux et fêtes de l'année 2027 (tirés du livret « Textes bibliques & cantiques 2027 »)
    setTab('menu');
    setTop('Programme ECC 2027', 'Fêtes et programmes spéciaux de l’année', { back: true });
    var t = isoToday(), feasts = [], minuit = [];
    TB.pn.forEach(function (w) {
      w.days.forEach(function (d) {
        if (d.note) feasts.push({ w: w, d: d });
        else if ((d.hymns || []).some(function (h) { return /minuit/i.test(h.t); }) || (d.s.length === 1 && d.s[0].h === '00h')) minuit.push({ w: w, d: d });
      });
    });
    var next = feasts.filter(function (f) { return f.d.date >= t; })[0];
    function services(d) {
      return d.s.map(function (s) { return '<div class="tb-row"><span class="tb-h">' + esc(s.h) + '</span><span>' + tbRef(s.r1) + '</span><span>' + (s.r2 ? tbRef(s.r2) : '') + '</span></div>'; }).join('');
    }
    function dlab(d) { var x = isoDate(d.date); return d.fr + ' ' + x.getDate() + (x.getDate() === 1 ? 'er' : '') + ' ' + MOIS[x.getMonth()]; }
    var html = '<div class="tb-hero"><span class="tb-yr">2027</span><b>Fêtes &amp;<br>programmes spéciaux</b><small>Saint-Siège de Porto-Novo · Église du Christianisme Céleste</small></div>' +
      (next ? '<div class="card tb-next"><span class="dk">' + (next.d.date === t ? 'Aujourd’hui' : 'Prochaine fête') + '</span><b>' + esc(next.d.note) + '</b><small>' + esc(dlab(next.d)) + ' · semaine ' + pad(next.w.n) + '</small></div>' : '') +
      '<p class="tb-src">Source : livret « Textes bibliques &amp; cantiques 2027 », Saint-Siège de Porto-Novo · heures du livret (GMT+1). Touche une lecture pour l’ouvrir dans la Bible.</p>';
    var lastM = -1;
    feasts.forEach(function (f) {
      var m = +f.d.date.slice(5, 7) - 1, past = f.d.date < t;
      if (m !== lastM) { html += '<h2 class="tb-mh">' + MOIS_LONG[m] + ' 2027</h2>'; lastM = m; }
      html += '<div class="card tb-week fete' + (past ? ' past' : '') + (next === f ? ' current' : '') + '"><div class="tb-band"><span class="tb-n"><small>' + esc(MOIS[m].slice(0, 4)) + '</small>' + isoDate(f.d.date).getDate() + '</span><div><b>' + esc(f.d.note) + '</b><small>' + esc(dlab(f.d)) + ' · semaine ' + pad(f.w.n) + ' · ' + esc(f.w.theme) + '</small></div></div>' +
        '<div class="tb-table"><div class="tb-th"><span>Culte</span><span>Heure</span><span>1<sup>re</sup> lecture</span><span>2<sup>e</sup> lecture</span></div><div class="tb-day"><div class="tb-d"><b>' + esc(f.d.fr) + '</b><small>' + esc(f.d.en) + '</small></div><div class="tb-s">' + services(f.d) + '</div></div>' +
        (f.d.hymns || []).map(function (h) { return '<div class="tb-hy special"><span>Cantiques · ' + esc(h.t) + '</span><div class="hchips">' + tbChips('benin', h.n) + '</div></div>'; }).join('') +
        (!(f.d.hymns || []).length && f.w.hymns ? '<div class="tb-hy"><span>Cantiques de la semaine</span><div class="hchips">' + tbChips('benin', f.w.hymns) + '</div></div>' : '') + '</div></div>';
    });
    if (minuit.length) {
      html += '<h2 class="tb-mh">Cultes de minuit</h2><div class="card tb-week"><div class="tb-table"><div class="tb-th"><span>Date</span><span>Heure</span><span>Lecture</span><span></span></div>' +
        minuit.map(function (f) { return '<div class="tb-day' + (f.d.date < t ? ' past' : '') + '"><div class="tb-d"><b>' + esc(dlab(f.d)) + '</b><small>Sem. ' + pad(f.w.n) + '</small></div><div class="tb-s">' + services(f.d) + '</div></div>'; }).join('') + '</div></div>';
    }
    if (TB.im.harvest && TB.im.harvest.length) {
      html += '<h2 class="tb-mh">Fêtes des moissons · Saint-Siège Imeko</h2><div class="card tb-month im">' +
        TB.im.harvest.map(function (p, i) { return '<div class="tb-irow"><div class="tb-id"><b>' + (i + 1) + '</b></div><div class="tb-il"><span>' + tbRef(p[0]) + ' <i>·</i> ' + tbRef(p[1]) + '</span></div></div>'; }).join('') + '</div>';
    }
    html += '<div class="bigcards" style="margin-top:14px"><a class="bigcard" href="#tb-pn" style="background:linear-gradient(130deg,#1F6FD1,#2D8CE0)"><span class="bi">' + I.church + '</span><span><b>Toutes les semaines</b><small>Textes bibliques &amp; cantiques, Saint-Siège Porto-Novo</small></span></a>' +
      '<a class="bigcard" href="#fetes" style="background:linear-gradient(130deg,#E5A800D9,#F97316D9)"><span class="bi">' + I.star + '</span><span><b>Fêtes chrétiennes</b><small>Calendrier des grandes fêtes 2027</small></span></a></div>' +
      '<a class="btn ghost" href="#note-new">Noter une activité dans mon agenda</a>';
    view.innerHTML = html;
    bindPickers();
    if (next) setTimeout(function () { var el = $('.tb-week.current'); if (el && next !== feasts[0]) el.scrollIntoView({ block: 'center' }); }, 60);
  }
  // ================= v0.0.22 : TEXTE BIBLIQUE ET CANTIQUES 2027 (Saint-Siège Porto-Novo et Saint-Siège Imeko) =================
  var TB = E.tb2027 || { pn: [], im: { months: [], harvest: [] } };
  TB.fin2026 = TB.fin2026 || [];
  function tbPnAll() { return TB.fin2026.concat(TB.pn); }
  var MOIS_LONG = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  function tbRef(r) { var m = r.label.match(/^(.*) (\d+:[\d-]+)$/); return '<a class="reflink" href="#bible-' + r.b + '-' + r.c + '-' + r.v + '">' + (m ? esc(m[1]) + ' <span class="nw">' + esc(m[2]).replace('-', '\u2011') + '</span>' : esc(r.label)) + '</a>'; }
  function tbDayLabel(d) { var x = isoDate(d.date); return d.fr + ' ' + x.getDate() + (x.getDate() === 1 ? 'er' : '') + ' ' + MOIS[x.getMonth()]; }
  function tbChips(country, list) {
    return list.map(function (n) {
      var m = String(n).match(/^(\d+)\s*(.*)$/), num = m ? m[1] : n, key = m ? m[2] : '';
      var pick = /^\d+$/.test(String(n)) || country === 'nigeria' ? num : n;
      return '<button class="hchip" data-pick="' + country + ':' + pick + '">' + esc(num) + (key ? '<small>' + esc(key) + '</small>' : '') + (/bis$/.test(n) ? '' : '') + '</button>';
    }).join('');
  }
  function tbMonthBar(months, cur, prefix) {
    return '<div class="tb-months" id="tbMonths">' + months.map(function (m, i) {
      return '<button data-m="' + i + '"' + (i === cur ? ' class="on"' : '') + '>' + ['Janv.', 'Févr.', 'Mars', 'Avril', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'][i] + '</button>';
    }).join('') + '</div>';
  }
  function tbScrollMonth(i, idPrefix) {
    var el = $('#' + idPrefix + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $$('#tbMonths button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-m') === i); });
  }
  function tbNote(src) {
    return '<p class="tb-src">' + src + ' · heures du livret (GMT+1). Touche une lecture pour l’ouvrir dans la Bible, un numéro de cantique pour choisir la langue.</p>';
  }
  function viewTextes() {
    setTab('textes');
    setTop('Texte biblique et cantiques', 'Église du Christianisme Céleste · 2027', { back: true });
    var t = isoToday(), next = null;
    tbPnAll().some(function (w) { return w.days.some(function (d) { if (d.date >= t) { next = { w: w, d: d }; return true; } return false; }); });
    view.innerHTML = '<div class="tb-hero"><span class="tb-yr">2027</span><b>Textes bibliques<br>&amp; cantiques</b><small>Église du Christianisme Céleste · Celestial Church of Christ</small></div>' +
      '<div class="bigcards">' +
      '<a class="bigcard" href="#tb-pn" style="background:linear-gradient(130deg,#1F6FD1,#2D8CE0)"><span class="bi">' + I.church + '</span><span><b>Saint-Siège Porto-Novo</b><small>Fin d’année 2026 puis les 53 semaines de 2027 · français / anglais</small></span></a>' +
      '<a class="bigcard" href="#tb-im" style="background:linear-gradient(130deg,#3F3F46,#6B7280)"><span class="bi">' + I.book + '</span><span><b>Saint-Siège Imeko</b><small>Bible Lessons 2027 (Nigeria) · lectures et idées de chaque culte · cantiques HTRC</small></span></a>' +
      '</div>' +
      (next ? '<a class="card tb-next" href="#tb-pn"><span class="dk">' + (next.d.date === t ? 'Aujourd’hui' : 'Prochain culte') + ' · Porto-Novo</span><b>' + esc(tbDayLabel(next.d)) + '</b><small>' + esc(next.d.s.map(function (s) { return s.h + ' · ' + s.r1.label + (s.r2 ? ' + ' + s.r2.label : ''); }).join('  ·  ')) + '</small></a>' : '') ;
  }
  function tbPnDayRows(d, t) {
    var today = d.date === t;
    var html = '<div class="tb-day' + (today ? ' today' : '') + (d.s[0] && d.s[0].h === '00h' && d.s.length === 1 ? ' night' : '') + '"><div class="tb-d"><b>' + esc(d.fr) + ' ' + isoDate(d.date).getDate() + (isoDate(d.date).getFullYear() > 2027 ? ' janv. 2028' : (isoDate(d.date).getFullYear() < 2027 ? ' déc.' : '')) + '</b><small>' + esc(d.en) + '</small>' + (d.note ? '<em>' + esc(d.note) + '</em>' : '') + (today ? '<span class="chip">Aujourd’hui</span>' : '') + '</div><div class="tb-s">' +
      d.s.map(function (s) { return '<div class="tb-row"><span class="tb-h">' + esc(s.h) + '</span><span>' + tbRef(s.r1) + '</span><span>' + (s.r2 ? tbRef(s.r2) : '') + '</span></div>'; }).join('') + '</div></div>';
    (d.hymns || []).forEach(function (h) {
      html += '<div class="tb-hy special"><span>Cantiques · ' + esc(h.t) + '</span><div class="hchips">' + tbChips('benin', h.n) + '</div></div>';
    });
    return html;
  }
  function viewTbPn() {
    setTab('textes');
    setTop('Saint-Siège Porto-Novo', 'Textes bibliques & cantiques 2027', { back: true });
    var t = isoToday(), curM = 0, curW = null, html = '';
    tbPnAll().forEach(function (w) { var z = w.days[w.days.length - 1].date; if (!curW && z >= t) curW = w; });
    if (curW && curW.days[0].date.slice(0, 4) === '2027') curM = +curW.days[0].date.slice(5, 7) - 1;
    else if (curW && TB.fin2026.indexOf(curW) >= 0) curM = -1;
    html += tbMonthBar(MOIS_LONG, curM).replace('<div class="tb-months" id="tbMonths">', '<div class="tb-months" id="tbMonths">' + (TB.fin2026.length ? '<button data-m="-1"' + (curM === -1 ? ' class="on"' : '') + '>Déc. 26</button>' : '')) + tbNote('Source : livret « Textes bibliques &amp; cantiques 2027 », Saint-Siège de Porto-Novo');
    if (TB.fin2026.length) {
      html += '<h2 class="tb-mh" id="tbm-1">Décembre / December 2026</h2><p class="tb-src">Fin du programme 2026 (livret « Textes bibliques &amp; cantiques 2026 ») : dimanche 27, semaine 52, puis semaine 53. Le 1<sup>er</sup> et le 3 janvier sont dans la semaine 01 de 2027.</p>';
      TB.fin2026.forEach(function (w) {
        var cur = w === curW;
        html += '<div class="card tb-week' + (cur ? ' current' : '') + '" id="tbw26-' + w.n + '"><div class="tb-band"><span class="tb-n"><small>2026</small>' + pad(w.n) + '</span><div><b><u>Thème</u> : ' + esc(w.theme) + '</b><small><u>Topic</u>: ' + esc(w.themeEn) + '</small></div></div>' +
          '<div class="tb-table"><div class="tb-th"><span>Jour</span><span>Heure</span><span>1<sup>re</sup> lecture</span><span>2<sup>e</sup> lecture</span></div>' +
          w.days.map(function (d) { return tbPnDayRows(d, t); }).join('') +
          '<div class="tb-hy"><span>Cantiques · numérotation Bénin</span><div class="hchips">' + tbChips('benin', w.hymns) + '</div></div>' +
          (w.hymnsNg ? '<div class="tb-hy"><span>Cantiques · numérotation Nigeria</span><div class="hchips">' + tbChips('nigeria', w.hymnsNg) + '</div></div>' : '') + '</div></div>';
      });
    }
    var lastM = -1;
    TB.pn.forEach(function (w) {
      var m = +w.days[0].date.slice(5, 7) - 1;
      if (w.days[0].date.slice(0, 4) !== '2027') m = 11;
      if (m !== lastM) { html += '<h2 class="tb-mh" id="tbm' + m + '">' + MOIS_LONG[m] + ' / ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m] + ' 2027</h2>'; lastM = m; }
      var cur = w === curW && t >= '2027-01-01';
      html += '<div class="card tb-week' + (cur ? ' current' : '') + '" id="tbw' + w.n + '"><div class="tb-band"><span class="tb-n"><small>Sem.</small>' + pad(w.n) + '</span><div><b><u>Thème</u> : ' + esc(w.theme) + '</b><small><u>Topic</u>: ' + esc(w.themeEn) + '</small></div></div>' +
        '<div class="tb-table"><div class="tb-th"><span>Jour</span><span>Heure</span><span>1<sup>re</sup> lecture</span><span>2<sup>e</sup> lecture</span></div>' +
        w.days.map(function (d) { return tbPnDayRows(d, t); }).join('') +
        (w.hymns ? '<div class="tb-hy"><span>Cantiques / Hymns</span><div class="hchips">' + tbChips('benin', w.hymns) + '</div></div>' : '') + '</div></div>';
    });
    html += '<p class="muted" style="font-size:12.5px;text-align:center">Église du Christianisme Céleste · Saint-Siège de Porto-Novo · Liturgie</p>';
    view.innerHTML = html;
    bindPickers();
    $$('#tbMonths button').forEach(function (b) { b.addEventListener('click', function () { tbScrollMonth(+b.getAttribute('data-m'), 'tbm'); }); });
    if (curW && t >= '2027-01-01') setTimeout(function () { var el = $('#tbw' + curW.n); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
    else if (curW && TB.fin2026.indexOf(curW) >= 0) setTimeout(function () { var el = $('#tbw26-' + curW.n); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
  }
  function viewTbIm() {
    setTab('textes');
    setTop('Saint-Siège Imeko', 'Bible Lessons 2027 · Nigeria', { back: true });
    var t = isoToday(), curM = t >= '2027-01-01' && t <= '2027-12-31' ? +t.slice(5, 7) - 1 : 0, html = '';
    html += tbMonthBar(MOIS_LONG, curM) + tbNote('Source : « 2027 Bible Lessons &amp; Parishes », Celestial Church of Christ Worldwide (Imeko) ; cantiques : Hymn Technical Review Council (HTRC)');
    TB.im.months.forEach(function (mo, i) {
      var hasHy = mo.weeks.some(function (w) { return w.days.some(function (d) { return d.s.some(function (s) { return s.hy; }); }); });
      html += '<div class="card tb-month im" id="tbi' + i + '"><div class="tb-mt"><b>' + MOIS_LONG[i].toUpperCase() + ' 2027 : ' + esc(mo.theme.toUpperCase()) + '</b><small>' + esc(mo.themeEn) + '</small></div>';
      mo.weeks.forEach(function (w) {
        if (w.theme) html += '<div class="tb-sub"><span>Thème</span><b>' + esc(w.theme) + '</b><small>' + esc(w.themeEn) + '</small></div>';
        w.days.forEach(function (d) {
          var sun = d.fr === 'Dimanche' || d.fr === 'Samedi', night = d.s[0].h === '00h';
          d.s.forEach(function (s, k) {
            var today = d.date === t;
            html += '<div class="tb-irow' + (sun ? ' sun' : '') + (night ? ' night' : '') + (today ? ' today' : '') + '"><div class="tb-id">' + (k === 0 ? '<b>' + esc(d.fr.slice(0, 3)) + ' ' + isoDate(d.date).getDate() + '</b>' : '') + '<span class="tb-h">' + esc(s.h) + '</span></div>' +
              '<div class="tb-il"><span>' + tbRef(s.r1) + (s.r2 ? ' <i>·</i> ' + tbRef(s.r2) : '') + '</span><small>' + esc(s.idea) + (s.ideaEn && s.ideaEn !== s.idea ? ' / ' + esc(s.ideaEn) : '') + '</small>' +
              (s.hy ? '<div class="hchips im"><span class="hylab">Cantiques</span>' + tbChips('nigeria', s.hy) + '</div>' : '') + '</div></div>';
          });
        });
      });
      if (!hasHy) html += '<div class="tb-pending">Cantiques de ' + MOIS_LONG[i].toLowerCase() + ' : ils seront ajoutés dès que le HTRC les publiera.</div>';
      else html += '<div class="tb-pending ok">Cantiques publiés par le Hymn Technical Review Council (HTRC) · numéros du recueil yoruba / anglais, avec la tonalité.</div>';
      html += '</div>';
    });
    if (TB.im.harvest && TB.im.harvest.length) html += '<div class="card tb-month im"><div class="tb-mt"><b>TEXTES POUR LES FÊTES DES MOISSONS</b><small>Biblical texts for harvest festivals</small></div>' +
      TB.im.harvest.map(function (p, i) { return '<div class="tb-irow"><div class="tb-id"><b>' + (i + 1) + '</b></div><div class="tb-il"><span>' + tbRef(p[0]) + ' <i>·</i> ' + tbRef(p[1]) + '</span></div></div>'; }).join('') + '</div>';
    view.innerHTML = html;
    bindPickers();
    $$('#tbMonths button').forEach(function (b) { b.addEventListener('click', function () { tbScrollMonth(+b.getAttribute('data-m'), 'tbi'); }); });
    if (curM) setTimeout(function () { var el = $('#tbi' + curM); if (el) el.scrollIntoView({ block: 'start' }); }, 60);
  }
  function viewRecap() {
    setTab('menu');
    setTop('Jours de culte et fêtes', 'Récapitulatif de l’année', { back: true });
    view.innerHTML = '<div class="noel card"><span>🎄</span><div><b>24 et 25 décembre · Pèlerinage</b><small>' + esc(hShift('Plage de Sèmè / Imeko : culte de la nuit du 24 au 25 à 00h, puis Noël à la plage le 25 à 9h.')) + '</small></div></div>' + tzNote() +
      '<div class="card recap">' + E.recap.map(function (r, i) {
        var hot = /décembre/.test(r[0]);
        return '<div class="rc' + (hot ? ' hot' : '') + '"><span class="rn">' + pad(i + 1) + '</span><div><b>' + esc(r[0]) + '</b><small>' + esc(r[1]) + '</small></div><span class="rh">' + esc(r[2]) + '</span></div>';
      }).join('') + '</div><p class="muted" style="font-size:12.5px;text-align:center;margin-top:10px">Summary of worship days, dates and important feasts · livret 2026</p>';
  }

  // ---------- Livrets & liturgie ----------
  function viewLivrets() {
    setTab('menu');
    setTop('Livrets & liturgie', 'Ordres du culte et Constitution', { back: true });
    view.innerHTML = '<div class="bigcards">' + E.livrets.map(function (l) {
      return '<a class="bigcard" href="#livret-' + l.id + '" style="background:linear-gradient(130deg,' + (l.id === 'constitution' ? '#1E3A8AD9,#2563EBD9' : '#4B2FD6D9,#2F55E0D9') + ')"><span class="bi">' + (l.id === 'constitution' ? '📘' : '📜') + '</span><span><b>' + esc(l.title) + '</b><small>' + esc(l.sub) + ' · ' + l.chapters.length + ' chapitres</small></span></a>';
    }).join('') +
      '</div>' +
      '';
  }
  function viewLivret(id) {
    var l = E.livrets.filter(function (x) { return x.id === id; })[0];
    if (!l) { location.replace('#livrets'); return; }
    setTab('menu');
    setTop(l.title, l.sub, { back: true });
    view.innerHTML = '<div class="card list">' + l.chapters.map(function (c, i) {
      return '<a class="row theme-row" href="#oc-' + c.id + '"><span class="ico">' + (THEME_ICONS[c.icon] || '📜') + '</span><span class="t"><b>' + esc(c.title) + '</b><small>Chapitre ' + (i + 1) + '</small></span>' + I.chev + '</a>';
    }).join('') + '</div>';
  }
  function proseHtml(text) {
    return text.split(/\n\s*\n/).map(function (para) {
      return para.split('\n').map(function (l) {
        var t = l.trim(); if (!t) return '';
        if (t.length < 100 && t === t.toUpperCase() && /[A-ZÉÈ]{3}/.test(t)) return '<h3>' + esc(t) + '</h3>';
        return '<p>' + esc(t) + '</p>';
      }).join('');
    }).join('');
  }
  function viewOrdreChap(cid) {
    var l = E.livrets[0], c = null, idx = -1;
    E.livrets.forEach(function (lv) { lv.chapters.forEach(function (x, i) { if (x.id === cid) { c = x; l = lv; idx = i; } }); });
    if (!c) { location.replace('#livrets'); return; }
    setTab('menu');
    setTop(c.title, l.title, { back: true, actions: '<button class="icon-btn" id="sizeBtn" aria-label="Taille du texte">' + I.text + '</button>' });
    $('#sizeBtn').addEventListener('click', sizeSheet);
    var prev = l.chapters[idx - 1], next = l.chapters[idx + 1];
    var liveC = (typeof CULTES !== 'undefined') ? CULTES.filter(function (x) { return x.oc === c.id; })[0] : null;
    view.innerHTML = (liveC ? '<a class="card livecta" href="#culte-' + liveC.id + '"><span class="lk"><i></i>Direct</span><b>Suivre ce culte en direct</b><small>L’étape en cours selon l’heure</small></a>' : '') + '<article class="card page prose">' + proseHtml(c.text) + '</article>' +
      '<div class="hymn-nav"><button id="prevBtn"' + (prev ? '' : ' disabled') + '><small>‹ Précédent</small><b>' + (prev ? esc(prev.title) : '—') + '</b></button>' +
      '<button id="nextBtn"' + (next ? '' : ' disabled') + '><small>Suivant ›</small><b>' + (next ? esc(next.title) : '—') + '</b></button></div>';
    if (prev) $('#prevBtn').addEventListener('click', function () { location.replace('#oc-' + prev.id); });
    if (next) $('#nextBtn').addEventListener('click', function () { location.replace('#oc-' + next.id); });
    swipe(function (dir) { var t = dir > 0 ? prev : next; if (t) location.replace('#oc-' + t.id); });
  }
  function viewPrieres() {
    setTab('menu');
    setTop('Prières & Psaumes', 'Tirés de l’Ordre du culte', { back: true });
    var ico = { credo: '✝', gloria: '✨', pater: '🙏', ps51: '📖', ps24: '📖' };
    view.innerHTML = '<div class="card list">' + E.prieres.map(function (p) {
      return '<a class="row theme-row" href="#priere-' + p.id + '"><span class="ico">' + (ico[p.id] || '🙏') + '</span><span class="t"><b>' + esc(p.title) + '</b><small>' + esc(p.sub || '') + '</small></span>' + I.chev + '</a>';
    }).join('') + '</div>';
  }
  function viewPriere(id) {
    var p = E.prieres.filter(function (x) { return x.id === id; })[0];
    if (!p) { location.replace('#prieres'); return; }
    setTab('menu');
    setTop(p.title, p.sub || 'Prière', { back: true, actions: '<button class="icon-btn" id="sizeBtn" aria-label="Taille du texte">' + I.text + '</button><button class="icon-btn" id="shP" aria-label="Partager">' + I.share + '</button>' });
    $('#sizeBtn').addEventListener('click', sizeSheet);
    $('#shP').addEventListener('click', function () { shareText(p.title + '\n\n' + p.text + '\n\n— Mon ECC', p.title); });
    view.innerHTML = '<article class="card lyrics prayer">' + p.text.split(/\n\s*\n/).map(function (st) {
      return '<div class="stanza">' + st.split('\n').map(function (l) { return l.trim() ? '<span class="line">' + esc(l.trim()) + '</span>' : ''; }).join('') + '</div>';
    }).join('') + '</article>';
  }

  // ---------- Découvrir ----------
  function viewDecouvrir() {
    setTab('menu');
    setTop('Découvrir l’ECC', 'Histoire, PPF, grades, quiz…', { back: true });
    view.innerHTML = decouvrirHtml();
  }
  function storyHtml(blocks) { return blocks.map(function (b) { return '<h3>' + esc(b[0]) + '</h3><p>' + esc(b[1]) + '</p>'; }).join(''); }
  function viewHistoire() {
    setTab('menu');
    setTop('Historique de l’ECC', 'Depuis 1947', { back: true });
    var S = window.SUCCESSEURS || { ordre: [], actuel: null }, ALL = S.ordre.concat(S.actuel ? [S.actuel] : []);
    view.innerHTML = '<div class="ppf-hero big"><img src="img/ppf.webp" alt="SBJ Oschoffa"><div><span class="chip">Prophète Pasteur Fondateur</span><b>Samuel Biléou Joseph Oschoffa</b><small>1909 – 1985 · Porto-Novo</small></div></div>' +
      '<a class="card tile" href="#histoire-eglise" style="margin-bottom:12px"><span class="ti" style="background:#0EA5A0">🏛</span><span><b>Historique de l’Église</b><small>29 septembre 1947, Porto-Novo · touche pour lire la suite</small></span>' + I.chev + '</a>' +
      '<a class="card tile" href="#ppf" style="margin-bottom:12px"><span class="ti" style="background:#2F55E0">✝</span><span><b>La vie du Prophète Fondateur</b><small>Samuel Biléou Joseph Oschoffa</small></span>' + I.chev + '</a>' +
      '<h2 class="section">Les successeurs du PPF</h2><div class="succgrid">' + ALL.map(function (p, k) {
        var cur = p === S.actuel;
        return '<button class="succav' + (cur ? ' cur' : '') + '" data-sv="' + k + '" style="--i:' + k + '"><span class="savimg" style="background-image:url(\'' + p.photo + '\'),linear-gradient(160deg,#EDE9FE,#D9CEF5)"></span>' + (cur ? '<span class="chip gold">Actuel</span>' : '') + '<b>' + esc(p.nom) + '</b><small>' + esc(p.dates || '') + '</small></button>';
      }).join('') + '</div><p class="muted" style="font-size:12.5px;text-align:center">Touche une photo pour voir l’histoire du pasteur.</p>';
    $$('[data-sv]', view).forEach(function (b) { b.addEventListener('click', function () { var p = ALL[+b.getAttribute('data-sv')]; succSheet(p, p === S.actuel); }); });
  }
  function viewHistoireEglise() {
    setTab('menu');
    setTop('Historique de l’Église', 'Depuis 1947', { back: true });
    view.innerHTML = '<div class="card hero-ecc"><b>29 septembre 1947</b><small>Porto-Novo · naissance du Christianisme Céleste</small></div>' +
      '<a class="card tile" href="#ppf" style="margin-bottom:12px"><span class="ti" style="background:#2F55E0">✝</span><span><b>Le Prophète Fondateur et ses successeurs</b><small>Samuel Biléou Joseph Oschoffa et les chefs de l’Église</small></span>' + I.chev + '</a>' +
      '<div class="card page timeline">' + storyHtml(E.hist) + '</div>' +
      '<p class="muted" style="font-size:12.5px;margin-top:10px">Sources : encyclopédies et travaux publiés sur l’ECC (Wikipédia, Dictionary of African Christian Biography). Les dates de la vie de l’Église sont celles retenues par la tradition céleste.</p>';
  }
  var gradeCorps = 'leaders', gradeMode = 'table';
  function gradeCell(v) { return v === '' ? '' : esc(v); }
  function gradeRows(c) { return c.lignes.filter(function (r) { return r[1] || r[2]; }); }
  function gradeTable(c) {
    var h = '<div class="gtable-wrap"><table class="gtable notr"><thead><tr><th class="gn">Nombre<br>d’onctions</th><th class="gs">Francophone</th><th class="gs">Anglophone</th></tr></thead><tbody>';
    gradeRows(c).forEach(function (r) {
      h += '<tr><td class="gn">' + r[0] + '</td><td' + (r[1] === 'Néant' ? ' class="gneant"' : '') + '><b>' + gradeCell(r[1]) + '</b></td><td' + (r[2] === 'Néant' ? ' class="gneant"' : '') + '>' + (r[2] ? gradeCell(r[2]) : '<span class="muted">—</span>') + '</td></tr>';
    });
    return h + '</tbody></table></div>';
  }
  function gradeCards(c, rows) {
    return (rows || gradeRows(c)).map(function (r) {
      var cc = r.corps || c;
      return '<div class="card gcard"><span class="gnum">' + r[0] + '</span><div class="gbody">' + (rows ? '<small class="gcorps">' + esc(cc.court) + '</small>' : '') +
        '<b class="notr">' + gradeCell(r[1]) + '</b>' + (r[2] ? '<span class="notr gen">' + gradeCell(r[2]) + '</span>' : '') + '</div></div>';
    }).join('');
  }
  function viewGrades() {
    setTab('menu');
    setTop('Grades de l’ECC', 'Tableaux complets · Règlement intérieur', { back: true });
    var G = window.GRADES;
    var c = G.corps.filter(function (x) { return x.id === gradeCorps; })[0] || G.corps[0];
    var html = '<div class="grades-hero"><img src="img/membre-h.webp" alt="" class="gh1"><img src="img/membre-f.webp" alt="" class="gh2"><div><b>Les grades dans l’Église</b><small>Selon le nombre d’onctions, en français et en anglais.</small></div></div>' +
      '<label class="searchbox card gsearch">' + I.search + '<input id="gq" type="search" autocomplete="off" placeholder="Chercher un grade (ex. Evangéliste, Maman…)"></label>' +
      '<div class="gchips">' + G.corps.map(function (x) { return '<button data-g="' + x.id + '" class="' + (x.id === c.id ? 'on' : '') + '"><span>' + x.icone + '</span>' + esc(x.court) + '</button>'; }).join('') + '</div>' +
      '<div id="gout"></div>' +
      '<p class="muted" style="font-size:12.5px;margin-top:12px">Source : ' + esc(G.source) + '.</p>' +
      '<div class="banner warn" style="margin-top:10px">🛠 Ces tableaux pourront encore être corrigés ou complétés, avec l’aide des responsables de l’Église.</div>';
    view.innerHTML = html;
    function show() {
      var q = fold($('#gq').value.trim());
      var out = $('#gout');
      if (q.length >= 2) {
        var rows = [];
        G.corps.forEach(function (x) { x.lignes.forEach(function (r) { if ((r[1] || r[2]) && fold(r[1] + ' ' + r[2]).indexOf(q) >= 0) { var rr = r.slice(); rr.corps = x; rows.push(rr); } }); });
        out.innerHTML = '<h2 class="section">' + rows.length + ' résultat' + (rows.length > 1 ? 's' : '') + '</h2>' + (rows.length ? rows.map(function (r) { return gradeCards(r.corps, [r]); }).join('') : '<div class="empty"><b>Aucun grade trouvé</b></div>');
        return;
      }
      out.innerHTML = '<div class="gtitle"><div><small>' + c.num + ' · Tableau complet des grades</small><b>' + esc(c.nom) + '</b></div>' +
        '<div class="gmode"><button data-m="table" class="' + (gradeMode === 'table' ? 'on' : '') + '">Tableau</button><button data-m="cards" class="' + (gradeMode === 'cards' ? 'on' : '') + '">Fiches</button></div></div>' +
        (gradeMode === 'table' ? gradeTable(c) : gradeCards(c));
      $$('#gout .gmode button').forEach(function (b) { b.addEventListener('click', function () { gradeMode = b.getAttribute('data-m'); show(); }); });
    }
    $$('.gchips button', view).forEach(function (b) { b.addEventListener('click', function () { gradeCorps = b.getAttribute('data-g'); $('#gq').value = ''; viewGrades(); var t = $('.gtitle'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); });
    $('#gq').addEventListener('input', show);
    show();
  }
  function viewGalerie() {
    setTab('menu');
    setTop('Galerie', 'Photos de l’ECC', { back: true });
    view.innerHTML = '<div class="empty"><div class="ico">🖼</div><b>La galerie est vide pour le moment</b>Les photos des fêtes, pèlerinages et paroisses seront ajoutées ici.</div>';
  }
  function viewFlash() {
    setTab('menu');
    setTop('Flash info', 'Annonces, cultes et fêtes à venir', { back: true });
    var t = isoToday();
    var list = allActus().slice().sort(function (a, b) { var pa = a.date < t, pb = b.date < t; if (pa !== pb) return pa ? 1 : -1; return pa ? (a.date < b.date ? 1 : -1) : (a.date < b.date ? -1 : 1); });
    setTimeout(bindHrefCards, 0);
    view.innerHTML = list.map(function (a) {
      var past = a.date < t, today = a.date === t;
      return '<div class="card actu' + (past ? ' past' : '') + '"' + (a.lien ? ' data-href="' + esc(a.lien) + '"' : '') + '><div class="ad"><b>' + isoDate(a.date).getDate() + '</b><small>' + MOIS[isoDate(a.date).getMonth()].slice(0, 4) + '.</small></div><div><span class="chip">' + esc(a.tag) + '</span>' + (today ? ' <span class="chip hot">Aujourd’hui</span>' : past ? ' <span class="chip past">Passé</span>' : '') + '<b>' + esc(a.t) + '</b><p>' + esc(a.d) + '</p>' + (a.img ? '<img class="actuimg" loading="lazy" src="' + esc(remoteUrl(a.img)) + '" alt="">' : '') + '</div></div>';
    }).join('') +
      '<div class="card page" style="margin-top:14px"><h3>Fêtes de paroisse</h3><p>Moisson, anniversaire de paroisse, veillée spéciale… Envoie les annonces de ta paroisse pour qu’elles apparaissent ici et dans la bannière de l’accueil.</p><a class="btn primary" href="' + WA + '" target="_blank" rel="noopener">Annoncer une fête de paroisse</a></div>';
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  // v0.0.56 : plus de 500 questions, par étapes de 12, jusqu'à les avoir toutes faites
  var QZ = window.QUIZ500 && window.QUIZ500.length ? window.QUIZ500 : E.quiz, QSTEP = 12;
  function quizSteps() { return Math.ceil(QZ.length / QSTEP); }
  function viewQuiz() {
    setTab('menu');
    setTop('Quiz', QZ.length + ' questions · étapes de ' + QSTEP, { back: true });
    var done = load('quizSteps', {}), n = quizSteps(), next = 0;
    while (next < n && done[next] != null) next++;
    var total = Object.keys(done).reduce(function (a, k) { return a + done[k]; }, 0), nd = Object.keys(done).length;
    view.innerHTML = '<div class="card quizstart"><div class="qi">❓</div><b>Teste tes connaissances</b><p class="muted">' + QZ.length + ' questions sur l’histoire de l’Église, le Prophète, les grades, les fêtes, la Bible et les recueils. ' + QSTEP + ' questions par étape.</p>' +
      '<div class="qprog" style="margin:10px 0 6px"><span style="width:' + Math.round(nd / n * 100) + '%"></span></div><div class="muted" style="font-size:13px">' + nd + ' étape' + (nd > 1 ? 's' : '') + ' sur ' + n + (nd ? ' · ' + total + ' bonnes réponses' : '') + '</div>' +
      (next < n ? '<button class="btn primary" id="qgo" style="margin-top:14px">' + (nd ? 'Continuer : étape ' : 'Commencer : étape ') + (next + 1) + '</button>' : '<div class="banner good" style="margin-top:12px"><b>Bravo !</b> Tu as terminé toutes les étapes. Tu peux rejouer celle de ton choix.</div>') + '</div>' +
      '<h2 class="section">Les étapes</h2><div class="qsteps">' + Array.apply(null, Array(n)).map(function (_, k) {
        var sc = done[k], len = Math.min(QSTEP, QZ.length - k * QSTEP);
        return '<button class="qstep' + (sc != null ? ' done' : '') + (k === next ? ' cur' : '') + '" data-st="' + k + '"' + (k > next ? ' disabled' : '') + '><b>' + (k + 1) + '</b><small>' + (sc != null ? sc + '/' + len : (k === next ? 'à faire' : '🔒')) + '</small></button>';
      }).join('') + '</div>';
    var go = function (k) { runQuiz(QZ.slice(k * QSTEP, (k + 1) * QSTEP), k); };
    if ($('#qgo')) $('#qgo').addEventListener('click', function () { go(next); });
    $$('[data-st]', view).forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-st')); }); });
  }
  function runQuiz(qs, step) {
    var i = 0, score = 0;
    function show() {
      if (i >= qs.length) {
        var done = load('quizSteps', {}); if (step != null) { done[step] = Math.max(done[step] || 0, score); save('quizSteps', done); }
        var msg = score >= qs.length - 1 ? 'Excellent ! Gloire à Dieu 🙌' : score >= qs.length / 2 ? 'Très bien, continue !' : 'Bon début : relis l’Historique et la Bible, puis rejoue.';
        var more = step != null && step + 1 < quizSteps();
        view.innerHTML = '<div class="card quizstart"><div class="qi">' + (score >= qs.length / 2 ? '🏆' : '📖') + '</div><small class="muted">Étape ' + ((step || 0) + 1) + ' sur ' + quizSteps() + '</small><b>' + score + ' / ' + qs.length + '</b><p>' + msg + '</p>' +
          '<div class="stack" style="margin-top:14px">' + (more ? '<button class="btn primary" id="qnx">Étape suivante (' + (step + 2) + ')</button>' : '') + '<button class="btn ghost" id="qre">Rejouer cette étape</button><a class="btn ghost" href="#quiz">Toutes les étapes</a><button class="btn ghost" id="qsh">Partager mon score</button></div></div>';
        if (more) $('#qnx').addEventListener('click', function () { runQuiz(QZ.slice((step + 1) * QSTEP, (step + 2) * QSTEP), step + 1); });
        $('#qre').addEventListener('click', function () { runQuiz(qs, step); });
        $('#qsh').addEventListener('click', function () { shareText('J’ai eu ' + score + '/' + qs.length + ' à l’étape ' + ((step || 0) + 1) + ' du quiz de Mon ECC ! Et toi ?\nhttps://monecc.github.io/'); });
        animateView(); return;
      }
      var q = qs[i], opts = shuffle(q[1].map(function (o, k) { return { o: o, ok: k === q[2] }; }));
      view.innerHTML = '<div class="qprog"><span style="width:' + (i / qs.length * 100) + '%"></span></div><div class="muted" style="font-size:13px;margin:8px 0">Question ' + (i + 1) + ' / ' + qs.length + ' · score ' + score + '</div>' +
        '<div class="card page qcard"><b>' + esc(q[0]) + '</b></div><div class="qopts">' + opts.map(function (o, k) { return '<button class="qopt" data-k="' + k + '">' + esc(o.o) + '</button>'; }).join('') + '</div><div id="qexp"></div>';
      $$('.qopt', view).forEach(function (b) {
        b.addEventListener('click', function () {
          if (view.querySelector('.qopt.done')) return;
          var k = +b.getAttribute('data-k'), good = opts[k].ok;
          if (good) score++;
          $$('.qopt', view).forEach(function (x, j) { x.classList.add('done'); if (opts[j].ok) x.classList.add('ok'); });
          if (!good) b.classList.add('ko');
          $('#qexp').innerHTML = '<div class="banner ' + (good ? 'good' : 'warn') + '"><b>' + (good ? 'Bonne réponse !' : 'Pas tout à fait.') + '</b> ' + esc(q[3]) + '</div><button class="btn primary" id="qnext">' + (i + 1 < qs.length ? 'Question suivante' : 'Voir mon score') + '</button>';
          $('#qnext').addEventListener('click', function () { i++; show(); window.scrollTo(0, 0); });
        });
      });
      animateView();
    }
    show();
  }

  // ================= v0.0.10 : CONTENU EN LIGNE, NOTIFICATIONS, RÉCENTS, VOIX, VERROU, SAUVEGARDE, BOUTIQUE =================
  var ADMIN_BUILD = false; // true seulement dans « Mon ECC Admin »
  var REMOTE_BASE = 'https://monecc.github.io/';
  var REMOTE = load('remote', null);
  function remoteUrl(p) { return !p ? '' : (/^https?:/.test(p) ? p : REMOTE_BASE + p.replace(/^\//, '')); }
  function fetchRemote() {
    if (!window.fetch || (navigator.onLine === false)) return;
    var done = false, ctl = window.AbortController ? new AbortController() : null;
    setTimeout(function () { if (!done && ctl) ctl.abort(); }, 8000);
    fetch(REMOTE_BASE + 'contenu.json?t=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        done = true; if (!j) return;
        REMOTE = j; applySrv(load('srv', {})); save('remote', j); save('remoteAt', Date.now()); applyRemoteCss(); fetchServerContent();
        // v0.0.56 : nouveaux cantiques goun publiés en ligne, sans réinstaller l'appli
        if (j.gounVersion && j.gounVersion !== load('gounVer', '')) {
          fetch(REMOTE_BASE + 'goun.json?v=' + encodeURIComponent(j.gounVersion), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (g) {
            if (!g || !g.hymns) return;
            var before = (load('gounExtra', {}).hymns || []).length;
            save('gounExtra', { hymns: g.hymns }); save('gounVer', j.gounVersion);
            if (g.hymns.length > before) toast('Nouveaux cantiques goun ajoutés : ils s’affichent à la prochaine ouverture');
          }).catch(function () {});
        }
        updateBell();
        var h = location.hash.replace('#', '');
        if (!h || h === 'accueil') { var box = $('#annonces'); if (box) { box.outerHTML = bannerHtml(); startBanner(); } var ht = $('#homeTop'); if (ht) { ht.innerHTML = updateCardHtml() + iosHintHtml(); bindHomeTop(); } var pb = $('#parBox'); if (pb) pb.outerHTML = parBoxHtml(); var sr = $('#strow'); if (sr) { var sh = statutsHtml(); if (sh) { sr.previousElementSibling && sr.previousElementSibling.matches('.section') && sr.previousElementSibling.remove(); sr.outerHTML = sh; bindStatuts(); } } }
        if (h === 'boutique' || h === 'notifications' || h === 'actualites' || h === 'flash' || /^(article|produit)-/.test(h) || h === 'musique' || h === 'paroisses' || h === 'ma-paroisse') route();
      }).catch(function () { done = true; });
  }
  function inDates(a, t) { return (!a.from || a.from <= t) && (!a.to || t <= a.to); }
  function allAnnonces() {
    var t = isoToday();
    var src = remoteTz();
    var rem = ((REMOTE && REMOTE.annonces) || []).map(function (a) { return Object.assign({}, a, { t: hShift(a.t, src), d: hShift(a.d, src) }); });
    var aff = ((REMOTE && REMOTE.affiches) || []).map(function (x) { return { id: x.id, from: x.from, to: x.to, t: hShift(x.titre || '', src), d: hShift(x.texte || '', src), go: x.lien || '', img: x.img }; });
    return aff.concat(rem).concat(E.annonces).filter(function (a) { return inDates(a, t); });
  }
  function remoteTz() {
    var z = String((REMOTE && REMOTE.fuseau) || 'GMT+1').replace(/\s/g, '').replace('−', '-').toUpperCase();
    var m = z.match(/^GMT([+-]\d{1,2})?$/); if (!m) return SRC_TZ;
    return m[1] ? parseInt(m[1], 10) * 60 : 0;
  }
  function allActus() {
    var src = remoteTz(), t = isoToday();
    var srv = ((REMOTE && REMOTE._srvFlash) || []).filter(function (x) { return x && x.texte && (!x.au || x.au >= t); })
      .map(function (x) { return { date: x.date || t, t: x.texte, d: x.detail || '', tag: x.tag || 'Annonce', lien: x.lien || '', img: x.img || '', srv: 1 }; });
    return srv.concat(((REMOTE && REMOTE.actus) || []).map(function (a) { return Object.assign({}, a, { t: hShift(a.t, src), d: hShift(a.d, src) }); })).concat(E.actus);
  }

  // ---------- notifications (cloche) ----------
  var seenN = load('seenN', []);
  function notifList() {
    var t = isoToday(), out = [];
    // v0.0.50 : les notifications ne montrent que les annonces publiées en ligne (contenu.json), les infos de la paroisse et les rappels
    var src0 = remoteTz();
    ((REMOTE && REMOTE.affiches) || []).map(function (x) { return { id: x.id, from: x.from, to: x.to, t: hShift(x.titre || '', src0), d: hShift(x.texte || '', src0), go: x.lien || '', img: x.img }; })
      .concat(((REMOTE && REMOTE.annonces) || []).map(function (a) { return Object.assign({}, a, { t: hShift(a.t, src0), d: hShift(a.d, src0) }); }))
      .filter(function (a) { return inDates(a, t); })
      .forEach(function (a) { out.push({ id: 'a:' + (a.id || a.t), k: 'Annonce', t: a.t, d: a.d, go: a.go || '#accueil', img: a.img }); });
    var lim = new Date(); lim.setDate(lim.getDate() + 7); var limIso = lim.getFullYear() + '-' + pad(lim.getMonth() + 1) + '-' + pad(lim.getDate());
    if (false) allActus().forEach(function (x) { if (x.date >= t && x.date <= limIso) out.push({ id: 'x:' + x.date + x.t, k: x.tag || 'Flash info', t: x.t, d: x.d, go: '#flash', date: x.date }); });
    var lim2 = new Date(); lim2.setDate(lim2.getDate() - 14); var oldIso = lim2.getFullYear() + '-' + pad(lim2.getMonth() + 1) + '-' + pad(lim2.getDate());
    if (false) allArticles().slice().reverse().forEach(function (a) { if (a.notif !== false && (!a.date || a.date >= oldIso)) out.unshift({ id: 'art:' + a.id, k: 'Actualité', t: a.titre, d: artExcerpt(a, 120), go: '#article-' + a.id, img: artCover(a) }); });
    var soon = Date.now() + 3 * 86400000;
    var UP = updateInfo(); if (UP && UP.importante) out.push({ id: 'upd:' + UP.version, k: 'Mise à jour', t: 'Nouvelle version ' + UP.version + ' disponible', d: (UP.notes || '') + ' Touche ici ou le bouton Actualiser ↻ en haut.', go: NATIVE ? apkUrl(updApk(UP)) : '#accueil' });
    myInfos().forEach(function (x) { out.push({ id: 'p:' + (x.id || x.titre + x.date), k: 'Ma paroisse', t: x.titre, d: (x.texte || '').slice(0, 140), go: '#ma-paroisse' }); });
    notes.forEach(function (n) { var w = noteWhen(n); if (w != null && w >= Date.now() - 3600000 && w <= soon) out.push({ id: 'n:' + n.id + ':' + w, k: 'Rappel', t: n.title || 'Sans titre', d: fmtDate(n), go: '#note-' + n.id }); });
    return out;
  }
  // v0.0.56 : nouvelles publications de la Communauté (pastille de l'icône 💬)
  function comKeys() {
    var R = REMOTE || {};
    return ((R._srvPosts || load('srvPosts', [])).map(function (x) { return 'pub:' + x.id; }))
      .concat((R.statuts || []).map(function (x) { return 'st:' + x.id; }))
      .concat((R._srvArticles || []).map(function (x) { return 'art:' + x.id; }));
  }
  function updateComBadge(markSeen) {
    var keys = comKeys(), seen = load('comSeen', null);
    if (seen === null || markSeen) { save('comSeen', keys.slice(-400)); seen = keys; }
    var n = keys.filter(function (k) { return seen.indexOf(k) < 0; }).length, b = $('#comBadge');
    if (b) { b.textContent = n > 9 ? '9+' : String(n); b.hidden = !n; }
  }
  function updateBell() {
    try { updateComBadge(((location.hash || '').replace(/^#\/?/, '')) === 'communaute'); } catch (e) {}
    var b = $('#notifBadge'); if (!b) return;
    var c = notifList().filter(function (x) { return seenN.indexOf(x.id) < 0; }).length;
    b.textContent = c > 9 ? '9+' : String(c); b.hidden = !c;
    var nb = $('#notifBtn'); if (nb) { var was = nb.classList.contains('alert'); nb.classList.toggle('alert', !!c); if (c && !was) { nb.classList.remove('ring'); void nb.offsetWidth; nb.classList.add('ring'); } }
  }
  function viewNotifications() {
    setTab('home');
    setTop('Notifications', 'Annonces, flash info et rappels', { back: true });
    var list = notifList();
    var GROUPS = [['Annonces', function (x) { return x.k === 'Annonce' || x.k === 'Mise à jour'; }], ['Ma paroisse', function (x) { return x.k === 'Ma paroisse'; }],
      ['Rappels', function (x) { return x.k === 'Rappel'; }], ['Flash info', function () { return true; }]];
    var done = {}, html = '';
    GROUPS.forEach(function (g) {
      var items = list.filter(function (x) { return !done[x.id] && g[1](x); });
      if (!items.length) return;
      items.forEach(function (x) { done[x.id] = 1; });
      html += '<h2 class="section">' + g[0] + '</h2>' + items.map(function (x) {
        var isNew = seenN.indexOf(x.id) < 0;
        return '<a class="card notif' + (isNew ? ' new' : '') + '" href="' + x.go + '">' + (x.img ? '<img src="' + esc(remoteUrl(x.img)) + '" alt="">' : '') +
          '<div><span class="chip">' + esc(x.k) + '</span>' + (isNew ? ' <span class="chip hot">Nouveau</span>' : '') + '<b>' + esc(x.t) + '</b>' + (x.d ? '<small>' + esc(x.d) + '</small>' : '') + '</div></a>';
      }).join('');
    });
    view.innerHTML = (html || '<div class="empty"><div class="ico">🔔</div><b>Aucune notification</b>Les annonces de l’Église, les flash info et tes rappels apparaîtront ici.</div>') +
      '<a class="progline" href="#actualites" style="margin-top:14px"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="14" height="15" rx="2"/><path d="M17 9h3v9a2 2 0 0 1-2 2M7 9h6M7 13h6M7 16h4"/></svg><span>Les actualités sont à part : bande du haut de l’accueil</span>' + I.chev + '</a>';
    seenN = list.map(function (x) { return x.id; }); save('seenN', seenN); updateBell();
  }

  // ---------- consultés récemment ----------
  function viewRecents() {
    setTab('themes');
    setTop('Consultés récemment', recent.length + ' cantique' + (recent.length > 1 ? 's' : ''), { back: true });
    var rec = recent.map(function (id) { return BY_ID[id]; }).filter(Boolean);
    view.innerHTML = rec.length ? '<div class="card list">' + rec.map(function (h) { return row(h); }).join('') + '</div><button class="btn ghost" id="clrRec" style="margin-top:12px">Effacer l’historique</button>'
      : '<div class="empty"><div class="ico">🕘</div><b>Aucun cantique consulté</b>Les cantiques que tu ouvres apparaîtront ici.</div>';
    var c = $('#clrRec'); if (c) c.addEventListener('click', function () { recent = []; save('recent', recent); viewRecents(); });
  }

  // ---------- découvrir ----------
  function decouvrirHtml() {
    return '<div class="disc2">' +
      '<a class="bigcard disc g-quiz" href="#quiz"><span class="dico">❓</span><b>Quiz</b><small>Teste tes connaissances</small></a>' +
      '<a class="bigcard disc g-shop" href="#boutique"><span class="dico">🛍</span><b>Boutique</b><small>Parfums, encens, tissus…</small></a></div>' + miniTiles();
  }

  // ---------- recherche vocale ----------
  var VOICE_LANGS = [['fr-FR', 'Français'], ['en-US', 'English'], ['yo-NG', 'Yoruba']];
  var NUMW = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, cents: 100,
    one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, quatrevingt: 80 };
  function spokenToQuery(s) {
    var f = fold(s).replace(/[-]/g, ' ').replace(/quatre vingts?/g, 'quatrevingt').replace(/\b(cantique|numero|number|hymn|le|la|n|no|et|and)\b/g, ' ').trim();
    var digits = f.match(/\d{1,3}/);
    if (digits && f.replace(/\d+/g, '').trim().length < 3) return digits[0];
    var words = f.split(/\s+/), total = 0, cur = 0, any = false, ok = true;
    words.forEach(function (w) {
      if (!w) return;
      if (NUMW.hasOwnProperty(w)) { any = true; var v = NUMW[w]; if (v === 100) cur = (cur || 1) * 100; else cur += v; }
      else ok = false;
    });
    if (any && ok) { total += cur; if (total > 0 && total < 1000) return String(total); }
    return s.trim();
  }
  // Recherche vocale DANS l'application (pas de redirection vers Google)
  var vRec = null, vDone = false, vOnText = null, vLang = null;
  var V_ERR = { 1: 'Pas de connexion : la recherche vocale a besoin d’Internet.', 2: 'Pas de connexion : la recherche vocale a besoin d’Internet.', 4: 'Pas de connexion : la recherche vocale a besoin d’Internet.',
    3: 'Le micro ne répond pas. Réessaie.', 6: 'Je n’ai rien entendu. Touche « Réessayer » et parle.', 7: 'Je n’ai pas compris. Réessaie en parlant près du téléphone.',
    8: 'Le micro est occupé. Réessaie dans un instant.', 9: 'Autorise le micro pour utiliser la recherche vocale.', 12: 'Cette langue n’est pas disponible sur ton téléphone. Choisis Français.', 13: 'Cette langue n’est pas disponible sur ton téléphone. Choisis Français.',
    unavailable: 'La reconnaissance vocale n’est pas disponible sur ce téléphone.', denied: 'Micro refusé. Autorise le micro dans les réglages du téléphone (Applications › Mon ECC › Autorisations).' };
  function vState(t, cls) {
    var ov = $('#voice'); if (!ov) return;
    $('#vState').textContent = t; ov.className = 'voice-ov ' + (cls || '');
    $('#vRetry').hidden = cls !== 'err';
  }
  function vClose() {
    var ov = $('#voice'); if (ov) { ov.classList.add('out'); setTimeout(function () { ov.remove(); }, 200); }
    try { if (NATIVE && NATIVE.stopListen) NATIVE.stopListen(); } catch (e) {}
    try { if (vRec) vRec.abort(); } catch (e) {}
    vRec = null;
  }
  window.MonEccVoiceEvent = function (type, text) {
    if (!$('#voice') || vDone) return;
    if (vStart.ready && type !== 'perm') vStart.ready();
    if (type === 'ready') vState('Je t’écoute… parle maintenant', 'on');
    else if (type === 'begin') vState('Je t’écoute…', 'on talk');
    else if (type === 'partial') { var p = String(text || '').split('\n')[0]; if (p) $('#vText').textContent = '« ' + p + ' »'; }
    else if (type === 'end') vState('Je cherche…', 'on');
    else if (type === 'perm') vState('Autorise le micro pour continuer', '');
    else if (type === 'result') {
      var alts = String(text || '').split('\n').filter(Boolean);
      if (!alts.length) { vState(V_ERR[7], 'err'); return; }
      vDone = true; $('#vText').textContent = '« ' + alts[0] + ' »'; vState('Trouvé !', 'ok');
      setTimeout(function () { vClose(); if (vOnText) vOnText(alts); }, 350);
    } else if (type === 'error' || type === 'denied') vState(V_ERR[type === 'denied' ? 'denied' : text] || 'Je n’ai pas compris. Réessaie.', 'err');
  };
  function vStart() {
    vDone = false; $('#vText').textContent = '';
    $$('#voice [data-vl]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-vl') === vLang); });
    vState('Préparation du micro…', 'on');
    var tok = vStart.tok = (vStart.tok || 0) + 1, ready = false;
    vStart.ready = function () { ready = true; };
    setTimeout(function () { if (tok === vStart.tok && !ready && !vDone && $('#voice') && !$('#voice').classList.contains('err')) vState(V_ERR[6], 'err'); }, 8000);
    if (NATIVE && NATIVE.listen) { try { NATIVE.listen(vLang); } catch (e) { vState(V_ERR.unavailable, 'err'); } return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    try {
      try { if (vRec) vRec.abort(); } catch (e) {}
      var r = new SR(); vRec = r; r.lang = vLang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 5;
      var got = false, err = false;
      r.onstart = function () { window.MonEccVoiceEvent('ready', ''); };
      r.onspeechstart = function () { window.MonEccVoiceEvent('begin', ''); };
      r.onresult = function (ev) {
        var res = ev.results[ev.results.length - 1], alts = [];
        for (var k = 0; k < res.length; k++) alts.push(res[k].transcript);
        if (res.isFinal) { got = true; window.MonEccVoiceEvent('result', alts.join('\n')); } else window.MonEccVoiceEvent('partial', alts[0] || '');
      };
      r.onerror = function (ev) {
        if (ev.error === 'aborted') return; err = true;
        var c = { 'no-speech': 6, 'not-allowed': 9, 'service-not-allowed': 9, network: 2, 'language-not-supported': 12, 'audio-capture': 3 }[ev.error] || 7;
        window.MonEccVoiceEvent('error', String(c));
      };
      r.onend = function () { if (!got && !err && r === vRec) window.MonEccVoiceEvent('error', '6'); };
      r.start();
    } catch (e) { vState(V_ERR.unavailable, 'err'); }
  }
  function voiceSearch(onText) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!(NATIVE && NATIVE.listen) && !SR) { toast('La recherche vocale n’est pas disponible sur cet appareil.'); return; }
    vOnText = onText;
    vLang = load('voiceLang', null) || (uiLang === 'en' ? 'en-US' : 'fr-FR');
    var old = $('#voice'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'voice'; ov.className = 'voice-ov';
    ov.innerHTML = '<div class="vbox"><div class="vmic"><i></i><i></i>' + I.mic + '</div><b id="vState"></b><div id="vText" class="vtext notr"></div>' +
      '<div class="vlangs">' + VOICE_LANGS.map(function (l) { return '<button data-vl="' + l[0] + '">' + l[1] + '</button>'; }).join('') + '</div>' +
      '<small>Dis le numéro (ex. « cent vingt-trois ») ou des mots du cantique. La recherche se fait dans l’application.</small>' +
      '<small class="muted">Eʋe, Goun, Fon : dis le numéro en français.</small>' +
      '<div class="two-btn"><button class="btn ghost" id="vCancel">Annuler</button><button class="btn primary" id="vRetry" hidden>Réessayer</button></div></div>';
    document.body.appendChild(ov);
    $('#vCancel').addEventListener('click', vClose);
    $('#vRetry').addEventListener('click', vStart);
    ov.addEventListener('click', function (e) { if (e.target === ov) vClose(); });
    $$('#voice [data-vl]').forEach(function (b) { b.addEventListener('click', function () { vLang = b.getAttribute('data-vl'); save('voiceLang', vLang); vStart(); }); });
    vStart();
  }

  // ---------- verrouillage par code ----------
  function hashPin(p) { var h = 5381, s = 'monecc|' + p; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); }
  function lockOn() { return !!load('pin', null); }
  function showLock() {
    var el = document.createElement('div'); el.id = 'lock';
    el.innerHTML = '<div class="lock-box"><span class="lock-ecc"><img src="img/ecc-logo.webp" alt="Église du Christianisme Céleste"></span><b><img class="wmk" src="img/monecc-nom-blanc.png" alt="Mon ECC"></b><small>Entre ton code</small><div class="pinbox"><i></i><i></i><i></i><i></i></div><div class="pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(function (k) { return '<button ' + (k === '' ? 'disabled' : 'data-k="' + k + '"') + '>' + k + '</button>'; }).join('') +
      '</div><button class="linkbtn" id="pinForgot">Code oublié ?</button><div id="pinRec" hidden><small>Écris le numéro de téléphone de ton inscription :</small><input id="pinTel" type="tel" inputmode="tel"><button class="btn primary" id="pinTelOk">Enlever le code</button></div></div>';
    document.body.appendChild(el);
    var val = '';
    function paint() { $$('.pinbox i', el).forEach(function (d, i) { d.classList.toggle('on', i < val.length); }); }
    $$('.pad [data-k]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k');
        if (k === '⌫') val = val.slice(0, -1); else if (val.length < 4) val += k;
        paint();
        if (val.length === 4) {
          if (hashPin(val) === load('pin', null)) { el.classList.add('out'); setTimeout(function () { el.remove(); }, 300); }
          else { el.querySelector('.pinbox').classList.add('shake'); setTimeout(function () { val = ''; paint(); el.querySelector('.pinbox').classList.remove('shake'); }, 450); }
        }
      });
    });
    $('#pinForgot', el).addEventListener('click', function () { $('#pinRec', el).hidden = false; $('#pinForgot', el).hidden = true; });
    $('#pinTelOk', el).addEventListener('click', function () {
      var t = $('#pinTel', el).value.replace(/\D/g, ''), mine = String((profile && profile.tel) || '').replace(/\D/g, '');
      if (t && mine && (t === mine || t.slice(-8) === mine.slice(-8))) { save('pin', null); el.remove(); toast('Code supprimé'); }
      else toast('Numéro incorrect');
    });
  }
  function pinSheet() {
    var step = 1, first = '';
    function render() {
      openSheet('<b style="font-size:17px">' + (step === 1 ? 'Choisis un code à 4 chiffres' : 'Confirme le code') + '</b><input id="pinIn" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]*" class="pininput" autocomplete="off"><button class="btn primary" id="pinOk">Valider</button><button class="btn ghost" data-close style="margin-top:8px">Annuler</button>');
      var i = $('#pinIn'); setTimeout(function () { i.focus(); }, 50);
      $('#pinOk').addEventListener('click', function () {
        var v = i.value.replace(/\D/g, '');
        if (v.length !== 4) { toast('4 chiffres'); return; }
        if (step === 1) { first = v; step = 2; render(); return; }
        if (v !== first) { toast('Les codes ne correspondent pas'); step = 1; render(); return; }
        save('pin', hashPin(v)); closeSheet(); toast('Code activé'); viewParametres();
      });
    }
    render();
  }

  // ---------- sauvegarde ----------
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64d(s) { return decodeURIComponent(escape(atob(s))); }
  function viewSauvegarde() {
    setTab('menu');
    setTop('Sauvegarde', 'Garder tes données en cas de changement de téléphone', { back: true });
    view.innerHTML = '<div class="card page"><h3>Comment ça marche</h3><p>Tes favoris, ton agenda, tes réglages et ton profil sont gardés dans le téléphone. Crée une copie de sauvegarde et envoie-la où tu veux : Google Drive, WhatsApp (à toi-même), e-mail… Sur le nouveau téléphone, colle-la ici pour tout retrouver.</p></div>' +
      '<div class="card setting"><b>1. Créer une copie</b><small>' + favs.length + ' favori(s), ' + notes.length + ' note(s).</small><div class="two-btn"><button class="btn primary" id="bkShare">Envoyer la copie</button><button class="btn ghost" id="bkCopy">Copier</button></div></div>' +
      '<div class="card setting"><b>2. Restaurer</b><small>Colle ici le texte de ta copie de sauvegarde.</small><textarea id="bkIn" class="bkarea" placeholder="MONECC1:…"></textarea><button class="btn primary" id="bkRestore">Restaurer mes données</button></div>' +
      '<p class="muted" style="font-size:12.5px">Bientôt : la sauvegarde automatique en ligne avec ton numéro de téléphone (et ton e-mail si tu le souhaites).</p>';
    function code() { return 'MONECC1:' + b64e(JSON.stringify({ v: 1, at: Date.now(), profile: profile, favs: favs, notes: notes, settings: settings, lastRead: lastRead, recent: recent })); }
    $('#bkShare').addEventListener('click', function () { shareText(code(), 'Sauvegarde Mon ECC'); });
    $('#bkCopy').addEventListener('click', function () { var c = code(); try { navigator.clipboard.writeText(c).then(function () { toast('Copie de sauvegarde copiée'); }, function () { toast('Copie impossible : utilise « Envoyer »'); }); } catch (e) { toast('Copie impossible : utilise « Envoyer »'); } });
    $('#bkRestore').addEventListener('click', function () {
      var t = $('#bkIn').value.trim(), m = t.match(/MONECC1:([A-Za-z0-9+/=]+)/);
      if (!m) { toast('Copie de sauvegarde non reconnue'); return; }
      try {
        var d = JSON.parse(b64d(m[1]));
        openSheet('<b style="font-size:17px">Restaurer cette sauvegarde ?</b><p class="muted">' + (d.favs || []).length + ' favori(s) et ' + (d.notes || []).length + ' note(s). Les données actuelles de ce téléphone seront remplacées.</p><div class="stack"><button class="btn primary" id="okRest">Oui, restaurer</button><button class="btn ghost" data-close>Annuler</button></div>');
        $('#okRest').addEventListener('click', function () {
          if (d.profile) { profile = d.profile; save('profile', profile); }
          favs = d.favs || []; save('favs', favs); notes = d.notes || []; save('notes', notes);
          if (d.settings) { settings = d.settings; save('settings', settings); applySettings(); }
          if (d.lastRead) { lastRead = d.lastRead; save('lastRead', lastRead); }
          if (d.recent) { recent = d.recent; save('recent', recent); }
          resyncReminders(); closeSheet(); toast('Tes données ont été récupérées'); location.hash = '#accueil';
        });
      } catch (e) { toast('Copie de sauvegarde abîmée'); }
    });
  }

  // ---------- conditions ----------
  function viewConditions() {
    setTab('menu');
    setTop('Conditions et confidentialité', 'Mon ECC', { back: true });
    view.innerHTML = '<div class="card page">' +
      '<h3>Utilisation</h3><p>Mon ECC est gratuite. Elle est faite pour la prière, le chant et la vie de l’Église du Christianisme Céleste. Merci de l’utiliser avec respect et de ne pas copier ses contenus pour les revendre.</p>' +
      '<h3>Tes données</h3><p>Ton profil, tes favoris et ton agenda restent dans ton téléphone. Rien n’est vendu ni partagé avec des publicitaires. Si la sauvegarde en ligne est activée plus tard, seules les informations nécessaires seront envoyées, et tu pourras demander leur suppression.</p>' +
      '<h3>Code de verrouillage</h3><p>Le code est facultatif. Il protège l’ouverture de l’application sur ce téléphone.</p>' +
      '<h3>Boutique</h3><p>Les articles de la boutique sont proposés par les vendeurs eux-mêmes. La commande et le paiement se font directement avec le vendeur. Mon ECC met seulement en relation.</p>' +
      '<h3>Contenus</h3><p>Les cantiques et les livrets appartiennent à l’Église du Christianisme Céleste et à leurs éditeurs. Les Bibles sont utilisées selon leur licence (indiquée sous chaque chapitre).</p>' +
      '<h3>Contact</h3><p>Pour une question, une correction ou une demande de suppression : WhatsApp +228 99 84 73 82 ou monecctogo@gmail.com.</p></div>';
  }

  // ---------- boutique ----------
  var SHOP_CATS = [['parfums', 'Parfums', '🌸'], ['encens', 'Encens', '🕯'], ['tissus', 'Tissus & soutanes', '🧵'], ['bougies', 'Bougies', '🕯'], ['accessoires', 'Accessoires', '📿'], ['livres', 'Livres & recueils', '📖'],
    ['agro', 'Agroalimentaire', '🍯'], ['artisanat', 'Artisanat', '🧺'], ['services', 'Services', '🤝'], ['autres', 'Autres', '🛍']];
  var shopCat = 'tout', shopVille = 'tout';
  function viewBoutique() {
    setTab('menu');
    setTop('Boutique', 'Articles d’église près de chez toi', { back: true });
    var prods = allProduits();
    var villes = []; prods.forEach(function (p) { if (p.ville && villes.indexOf(p.ville) < 0) villes.push(p.ville); });
    var list = prods.filter(function (p) { return (shopCat === 'tout' || p.cat === shopCat) && (shopVille === 'tout' || p.ville === shopVille); });
    var html = '<div class="shopcats"><button data-c="tout" class="' + (shopCat === 'tout' ? 'on' : '') + '">Tout</button>' + SHOP_CATS.map(function (c) { return '<button data-c="' + c[0] + '" class="' + (shopCat === c[0] ? 'on' : '') + '">' + c[2] + ' ' + c[1] + '</button>'; }).join('') + '</div>';
    if (villes.length > 1) html += '<select id="shopVille" class="shopville"><option value="tout">Toutes les localités</option>' + villes.map(function (v) { return '<option' + (shopVille === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select>';
    if (list.length) {
      html += '<div class="shopgrid">' + list.map(function (p) {
        var msg = encodeURIComponent('Bonjour, je vous contacte depuis Mon ECC pour l’article « ' + p.nom + ' »' + (p.prix ? ' (' + p.prix + ')' : '') + '.');
        var tel = String(p.whatsapp || '').replace(/\D/g, '');
        var ph = prodPhotos(p)[0];
        return '<div class="card prod" data-href="#produit-' + esc(p.id) + '">' + (ph ? '<img src="' + esc(remoteUrl(ph)) + '" alt="" loading="lazy">' : '<div class="noimg">' + catOf(p.cat)[2] + '</div>') +
          '<b>' + esc(p.nom) + '</b><span class="price">' + esc(p.prix || '') + '</span><small>' + esc(p.vendeur || '') + (p.ville ? ' · ' + esc(p.ville) : '') + '</small>' +
          (tel ? '<a class="btn primary sm" href="https://wa.me/' + tel + '?text=' + msg + '" target="_blank" rel="noopener">WhatsApp</a>' : '') + '</div>';
      }).join('') + '</div>';
    } else {
      html += '<div class="empty"><div class="ico">🛍</div><b>La boutique ouvre bientôt</b>Parfums, encens, tissus, bougies, accessoires… Les vendeurs de chaque localité pourront présenter leurs articles ici. La commande se fera directement avec le vendeur par WhatsApp.</div>';
    }
    html += '<div class="card page" style="margin-top:14px"><h3>Tu vends des articles d’église ?</h3><p>Envoie le nom de l’article, le prix, une photo, ta paroisse et ta ville : ton article sera ajouté à la boutique pour tous les fidèles.</p><a class="btn primary" href="' + WA + '?text=' + encodeURIComponent('Bonjour, je veux vendre des articles dans la boutique Mon ECC.') + '" target="_blank" rel="noopener">Devenir vendeur</a></div>' +
      '<p class="muted" style="font-size:12px">Mon ECC met en relation : la commande, le paiement et la livraison se font avec le vendeur.</p>';
    view.innerHTML = html;
    $$('.shopcats button', view).forEach(function (b) { b.addEventListener('click', function () { shopCat = b.getAttribute('data-c'); viewBoutique(); }); });
    var sv = $('#shopVille'); if (sv) sv.addEventListener('change', function () { shopVille = sv.value; viewBoutique(); });
    bindHrefCards();
  }

  // ================= MENU ☰ (tiroir) =================
  var DRAWER = [
    ['#profil', 'Mon profil', 'Tes informations', 'c-slate', I.user],
    ['theme', 'Thème', 'Clair, sombre ou automatique', 'c-violet', '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'],
    ['#parametres', 'Paramètres', 'Police, taille du texte, langue', 'c-indigo', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>'],
    ['#sauvegarde', 'Sauvegarde', 'Retrouver tes données sur un autre téléphone', 'c-teal', '<svg viewBox="0 0 24 24"><path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.6 1.5A3.8 3.8 0 0 1 17.5 18z"/><path d="M12 11v6M9.5 13.5 12 11l2.5 2.5"/></svg>'],
    ['#aide', 'Aide', 'Comment ça marche', 'c-purple', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/></svg>'],
    ['#soutenir', 'Soutenir', 'Faire un don, partager', 'c-orange', '<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/><path d="M12 8.5v6M9 11.5h6"/></svg>'],
    ['#ma-paroisse', 'Ma paroisse', 'Infos de la semaine, itinéraire', 'c-teal', '<svg viewBox="0 0 24 24"><path d="M12 3l2 3h-4zM12 6v3M6 21V12l6-3 6 3v9M10 21v-4h4v4"/></svg>'],
    ['#conditions', 'Conditions', 'Utilisation et confidentialité', 'c-slate', '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>'],
    ['#apropos', 'À propos', 'L’application et son concepteur', 'c-blue', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>']
  ];
  function openDrawer() {
    var d = $('#drawer');
    $('#drawerBody').innerHTML = '<div class="dr-head"><img src="logo.png" alt=""><div><b>' + esc(profile && profile.nom ? profile.nom : 'Mon ECC') + '</b><small>Mon ECC · v' + verLbl(D.version) + (updateInfo() ? ' · <a href="#maj-dispo" id="drUpd">nouvelle version</a>' : '') + '</small></div></div>' +
      DRAWER.map(function (it, i) {
        return '<a class="dr-item" style="--i:' + i + '" ' + (it[0].charAt(0) === '#' ? 'href="' + it[0] + '"' : 'href="#" data-act="' + it[0] + '"') + '><span class="mi ' + it[3] + '">' + it[4] + '</span><span><b>' + it[1] + '</b><small>' + it[2] + '</small></span>' + I.chev + '</a>';
      }).join('');
    d.hidden = false; void d.offsetWidth; d.classList.add('open');
    $$('#drawerBody .dr-item').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (a.getAttribute('data-act') === 'theme') { e.preventDefault(); closeDrawer(); themeSheet(); return; }
        closeDrawer();
      });
    });
  }
  function closeDrawer() {
    var d = $('#drawer'); if (d.hidden) return;
    d.classList.remove('open'); setTimeout(function () { d.hidden = true; }, 260);
  }
  $('#menuBtn').addEventListener('click', openDrawer);
  $('#drawer').addEventListener('click', function (e) { if (e.target.hasAttribute('data-dclose')) closeDrawer(); });
  function themeSheet() {
    var opts = [['auto', 'Automatique', 'Suit le réglage du téléphone'], ['light', 'Clair', 'Fond lumineux'], ['dark', 'Sombre', 'Repose les yeux le soir']];
    openSheet('<b style="font-size:17px">Thème</b><div class="stack" style="margin-top:12px">' + opts.map(function (o) {
      return '<button class="themeopt' + (settings.theme === o[0] ? ' on' : '') + '" data-th="' + o[0] + '"><b>' + o[1] + '</b><small>' + o[2] + '</small></button>';
    }).join('') + '</div><button class="btn ghost" data-close style="margin-top:12px">Fermer</button>');
    $$('#sheetBody [data-th]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.theme = b.getAttribute('data-th'); save('settings', settings); applySettings();
        $$('#sheetBody [data-th]').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
  }
  // effet d'onde et rebond au toucher
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('.tile, .mini, .bigcard, .bk, .menu-item, .row, .hchip, .daycard, .annonce, .dr-item, .lang-btn, .btn, .qopt, .progline, .gitem, .themeopt, #tabbar a, .icon-btn');
    if (!el || el.disabled) return;
    var r = el.getBoundingClientRect(), sz = Math.max(r.width, r.height) * 1.6;
    var w = document.createElement('span'); w.className = 'ripple';
    w.style.width = w.style.height = sz + 'px';
    w.style.left = (e.clientX - r.left - sz / 2) + 'px'; w.style.top = (e.clientY - r.top - sz / 2) + 'px';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = el.style.overflow || 'hidden';
    el.appendChild(w); setTimeout(function () { w.remove(); }, 600);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }, { passive: true });


  // ---------- présentation au premier lancement (glisser) ----------
  function showIntro() {
    var old = $('#intro'); if (old) old.remove();
    var S = [
      { cls: 'i-ppf', imgs: ['img/ppf.webp'], k: 'Église du Christianisme Céleste', t: 'Bienvenue dans Mon ECC', d: 'Révérend Samuel Biléou Joseph Oschoffa, Prophète Pasteur Fondateur, a reçu le 29 septembre 1947 à Porto-Novo la mission de fonder l’Église du Christianisme Céleste.' },
      { cls: 'i-chant', imgs: ['img/choriste-2.webp', 'img/choriste-1.webp'], k: 'Cantiques', t: 'Chante dans ta langue', d: 'Eʋe, français, goun, yoruba et anglais. Cherche par numéro, par mots ou à la voix, même sans Internet.' },
      { cls: 'i-vie', imgs: ['img/membre-h.webp', 'img/membre-f.webp'], k: 'Vie de l’Église', t: 'Tout au même endroit', d: 'Bible, programme ECC de la semaine, ordre du culte, agenda avec rappels qui sonnent, actualités, grades et quiz.' }
    ];
    var el = document.createElement('div'); el.id = 'intro';
    el.innerHTML = '<button class="iskip" id="iSkip">Passer</button><div class="islides" id="iSlides">' + S.map(function (x, i) {
      return '<section class="islide ' + x.cls + '"><div class="ipics">' + x.imgs.map(function (src, k) { return '<img src="' + src + '" alt="" class="ip' + k + '"' + (i ? ' loading="lazy"' : '') + '>'; }).join('') + '</div>' +
        '<div class="itext"><span class="ik">' + esc(x.k) + '</span><h2>' + esc(x.t) + '</h2><p>' + esc(x.d) + '</p></div></section>';
    }).join('') + '</div><div class="ifoot"><div class="idots">' + S.map(function (x, i) { return '<i class="' + (i ? '' : 'on') + '"></i>'; }).join('') + '</div><button class="btn primary inext" id="iNext">Suivant</button></div>';
    document.body.appendChild(el);
    var box = $('#iSlides'), n = S.length;
    function cur() { return Math.round(box.scrollLeft / box.clientWidth); }
    function paint() {
      var c = cur();
      $$('#intro .idots i').forEach(function (d, i) { d.classList.toggle('on', i === c); });
      $$('#intro .islide').forEach(function (d, i) { d.classList.toggle('on', i === c); });
      $('#iNext').textContent = c === n - 1 ? 'Commencer' : 'Suivant';
    }
    function done() { save('introSeen', true); el.classList.add('out'); setTimeout(function () { el.remove(); }, 350); }
    box.addEventListener('scroll', function () { clearTimeout(box._t); box._t = setTimeout(paint, 60); }, { passive: true });
    $('#iNext').addEventListener('click', function () { var c = cur(); if (c >= n - 1) done(); else box.scrollTo({ left: (c + 1) * box.clientWidth, behavior: 'smooth' }); });
    $('#iSkip').addEventListener('click', done);
    paint();
    setTimeout(function () { $$('#intro .islide')[0].classList.add('on'); }, 30);
  }


  // ================= CULTE EN DIRECT (suivi de l'ordre du culte selon l'heure) =================
  // Heures de départ écrites à l'heure du Bénin (comme le livret), converties pour chaque pays.
  // Durées en minutes : estimations, le fidèle peut avancer à son rythme.
  var CULTES = [
    { id: 'dimanche', titre: 'Culte du dimanche matin', court: 'Culte dominical', h: 10 * 60, jours: [0], oc: 'oc10', icone: '⛪', steps: [
      ['priere', 'Signe de croix et prière à l’entrée', 'Le conducteur, en tête des fidèles : « Gloire soit au Père… ». Courte prière pendant que le Maître d’Autel attend avec l’encensoir.', 3],
      ['procession', 'Entrée au temple', 'Procession de la cour vers l’Église avec YARA SARAH. L’encenseur et la chorale marchent devant, suivis du conducteur.', 5],
      ['bougie', 'Encensement et allumage des bougies', 'Encensement de l’Autel, puis allumage des bougies avec MI FLO MIYON (« Allumez le feu sacré »).', 5],
      ['chant', 'Chant à genoux', 'YAH RAMAH I YAH RAMAH (2 fois), WAMIYI OKLUNODE (1 fois).', 3],
      ['cloche', 'Clochette : Saint, Saint, Saint', 'Trois coups de clochette, réponse : « Saint, Saint, Saint est l’Éternel des Armées ». Le conducteur dit EYIBA, les fidèles répondent « Saint ».', 2],
      ['lecture', 'Psaume 51 puis Psaume 24 · Gloria', 'Le Psaume 24 suit immédiatement le Psaume 51. La chorale entonne ensuite le Gloria.', 6, [[19, 51, 'Psaume 51'], [19, 24, 'Psaume 24']]],
      ['priere', 'Rémission des péchés · Notre Père', 'Prière pour la rémission des péchés, la sanctification et la repentance, puis le Notre Père.', 5],
      ['chant', 'Chant', 'Chant entonné par la chorale ou le conducteur.', 3],
      ['priere', 'ELIE YAH · Psaume 27, 118 ou 136', 'Tout le monde s’agenouille. Saint nom ELIE YAH (3 fois), psaume, Gloria, puis prière d’action de grâce et demande de la force du Saint-Esprit.', 7, [[19, 27, 'Ps 27'], [19, 118, 'Ps 118'], [19, 136, 'Ps 136']]],
      ['chant', 'Chant debout', 'Chant entonné par la chorale ou le conducteur.', 3],
      ['priere', 'JEHOVAH LASS · Psaume 72 · trois prières', 'Saint nom JEHOVAH LASS (3 fois), Psaume 72. Trois prières : un homme (force du Saint-Esprit, l’Église et le pays), une femme (prière de combat), un homme (bénédiction divine).', 10, [[19, 72, 'Psaume 72']]],
      ['chant', 'Chant', 'Chant entonné par la chorale ou le conducteur.', 3],
      ['priere', 'Prière silencieuse · Psaume 20', 'Prière silencieuse de toute l’assemblée, Saint nom ELIE BAMA-YABA (3 fois), Psaume 20 et courte prière.', 5, [[19, 20, 'Psaume 20']]],
      ['chant', 'Chant · les fidèles s’asseyent', 'Après ce chant, les fidèles s’asseyent et le conducteur s’assied à l’Autel.', 3],
      ['lecture', 'Première lecture biblique', 'Lue par un ou deux fidèles selon les langues du milieu, puis Gloria et chant.', 6, 'r1'],
      ['lecture', 'Deuxième lecture biblique', 'Lue par un ou deux fidèles, puis Gloria et chant.', 6, 'r2'],
      ['annonce', 'Annonces', 'Les annonces de la paroisse par le Secrétaire.', 8],
      ['priere', 'Credo', 'Récité par le conducteur et répété par les fidèles. Courte prière du prédicateur à sa place.', 3],
      ['predication', 'Prédication', 'Le message du jour.', 30],
      ['priere', 'Méditation et prière sur la prédication', 'Tout le monde s’agenouille : 1 à 2 minutes de méditation, puis prière sur la prédication.', 4],
      ['quete', 'Quête', 'Chant DONA NO WE OKLUNO ou un autre chant. Les quêteurs partent avec une bougie allumée, puis prière sur la quête.', 10],
      ['quete', 'Dîme et autres collectes', 'Dîme hebdomadaire ou mensuelle et aide financière selon les besoins (sans bougies).', 5],
      ['joie', 'Action de grâce', 'Les personnes qui veulent remercier l’Éternel se présentent. Prière, 7 Alléluia, prosternation, puis retour en chantant.', 10],
      ['chant', 'Chant de clôture', 'Entonné par la chorale ou le conducteur.', 3],
      ['priere', 'Prière de clôture · Notre Père · bénédiction', 'Prière d’une devancière, Notre Père, Gloria, puis bénédiction par le chargé spirituel ou le devancier le plus gradé.', 6],
      ['joie', 'Alléluia 7 fois · prosternation', 'Alléluia sept fois vers les quatre points cardinaux, prosternation, puis tout le monde reste debout.', 2],
      ['procession', 'Sortie du temple · JERI MOYAMA', 'La chorale en tête, puis le conducteur et les fidèles par ordre hiérarchique.', 4],
      ['priere', 'Bénédiction dans la cour · dispersion', 'Courte prière et bénédiction dans la cour, Alléluia 7 fois, prière de congrégation et dispersion.', 5]
    ] },
    { id: 'soir', titre: 'Culte du soir', court: 'Culte du soir', h: 19 * 60, jours: [0, 3, 5], oc: 'oc11', icone: '🌙', steps: [
      ['priere', 'Signe de croix · prière dans la cour', '« Gloire au Père… ». Prière du conducteur dans la cour, le Maître d’Autel attend à l’entrée.', 3],
      ['procession', 'Entrée à l’Église · YARA SARA', 'Le Maître d’Autel devant avec l’encensoir, puis la chorale, le conducteur et les fidèles.', 4],
      ['bougie', 'Encensement et allumage des bougies', 'Encensement de l’Autel et allumage avec MI FLO MIYON WIWE LON METON.', 4],
      ['chant', 'Chant à genoux', 'YAH RAMA (2 fois), WAMI YI (1 fois).', 2],
      ['cloche', 'Clochette · EYIBA · Psaume 51', 'Trois fois trois coups de clochette, EYIBA, Psaume 51, prière de rémission des péchés et de sanctification.', 7, [[19, 51, 'Psaume 51']]],
      ['chant', 'Chant', 'Par la chorale ou le conducteur.', 3],
      ['priere', 'Action de grâce et avancement de l’Église', 'Prière du conducteur.', 4],
      ['chant', 'Chant', 'Par la chorale ou le conducteur.', 3],
      ['priere', 'Prière d’un fidèle', 'Une personne désignée par le conducteur prie selon l’inspiration du Saint-Esprit.', 4],
      ['chant', 'Chant', 'Par la chorale ou le conducteur.', 3],
      ['priere', 'Prière silencieuse', 'Prière silencieuse de l’assemblée, puis courte prière du conducteur.', 4],
      ['chant', 'Chant', 'Par la chorale ou le conducteur.', 3],
      ['lecture', 'Lecture biblique · Gloria', 'Lecture par un fidèle, puis Gloria.', 5, 'r1'],
      ['annonce', 'Annonces', 'Par le Secrétaire.', 5],
      ['priere', 'Credo', 'Récité ensemble par tous les fidèles. Prière du prédicateur à sa place.', 2],
      ['predication', 'Prédication', 'Le message du soir.', 20],
      ['priere', 'Méditation et prière sur la prédication', 'Prière silencieuse de tous, puis prière du conducteur ou d’un devancier.', 4],
      ['quete', 'Quête', 'Chant DONA NO WE OKLUNO ou un autre chant, puis prière sur la quête.', 7],
      ['joie', 'Action de grâce (s’il y a lieu)', 'Pour ceux qui veulent remercier l’Éternel.', 6],
      ['chant', 'Chant de clôture', 'Par la chorale ou le conducteur.', 3],
      ['priere', 'Prière de clôture · Notre Père · bénédiction', 'Prière d’une devancière, Notre Père, Gloria et bénédiction.', 5],
      ['joie', 'Alléluia 7 fois · prosternation', 'Vers les quatre points cardinaux.', 2],
      ['procession', 'Sortie · JERI MOYAMA', 'La chorale en tête, puis le conducteur et les fidèles par hiérarchie.', 3],
      ['priere', 'Prière finale dans la cour · dispersion', 'Bénédiction, Alléluia 7 fois, prière de congrégation et dispersion.', 4]
    ] },
    { id: 'matin', titre: 'Prière du matin', court: 'Prière du matin', h: 6 * 60, jours: [0, 1, 2, 3, 4, 5, 6], oc: 'oc9', icone: '🌅', steps: [
      ['cloche', 'Clochette : Saint, Saint, Saint', 'Tous à genoux. Trois fois trois coups de clochette, réponse : « Saint, Saint, Saint est l’Éternel des Armées ».', 2],
      ['chant', 'Chant · signe de croix', '« Gloire soit au Père, au Fils et au Saint-Esprit… »', 3],
      ['priere', 'Rémission des péchés · Notre Père', 'Prière à genoux du conducteur, puis le Notre Père.', 5],
      ['chant', 'Chant', '', 3],
      ['priere', 'Action de grâce, force et santé', 'Prière d’un fidèle.', 4],
      ['chant', 'Chant', '', 3],
      ['priere', 'Prière silencieuse', 'Tout le monde prie en silence, puis courte prière du conducteur.', 4],
      ['chant', 'Chant', '', 3],
      ['priere', 'Dernière prière', 'Par la devancière la plus gradée.', 3],
      ['priere', 'Notre Père · Gloria', '', 2],
      ['priere', 'Bénédiction', '« Que la grâce de notre Seigneur Jésus-Christ, l’amour de Dieu le Père et la communion du Saint-Esprit soient avec nous. Amen ! » (2 Corinthiens 13:13)', 1, [[47, 13, '2 Co 13:13']]],
      ['joie', 'Alléluia 7 fois', 'Tous debout, vers l’autel.', 1]
    ] }
  ];
  var STEP_ICO = { priere: '🙏', procession: '🚶', bougie: '🕯', chant: '🎵', cloche: '🔔', lecture: '📖', annonce: '📢', predication: '🗣', quete: '💛', joie: '🙌' };
  var liveTimer = null;
  function nextCulteHtml() {
    var now = Date.now(), best = null;
    CULTES.forEach(function (c) { var st = culteState(c, now), t = st.phase === 'live' ? now - 1 : culteNext(c, now); if (t != null && (!best || t < best.t)) best = { c: c, t: t, st: st }; });
    if (!best) return '';
    var c = best.c, st = best.st;
    var txt = st.phase === 'live' ? '<span class="lk"><i></i>En direct</span><b>' + esc(c.titre) + '</b><small>' + STEP_ICO[c.steps[st.step][0]] + ' ' + esc(c.steps[st.step][1]) + '</small>'
      : '<span class="chip">Prochain culte</span><b>' + esc(c.titre) + '</b><small>' + dayLabel(best.t) + ' à ' + hm(culteStartMin(c)) + ' · dans ' + inTxt((best.t - now) / 60000) + '</small>';
    return '<a class="card nextculte" id="nextCulte" href="#culte-' + c.id + '"><span class="nci">' + c.icone + '</span><span class="nct">' + txt + '</span>' + I.chev + '</a>';
  }
  function culteTotal(c) { return c.steps.reduce(function (a, s) { return a + s[3]; }, 0); }
  function culteStartMin(c) { return c.h + tzMinutes() - SRC_TZ; }
  function hm(min) { min = ((Math.round(min) % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return h + 'h' + (m ? pad(m) : ''); }
  function dayStart(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  // occurrence d'un culte le jour donné (Date à minuit) -> timestamp de début, ou null
  function culteAt(c, day) { return c.jours.indexOf(day.getDay()) >= 0 ? day.getTime() + culteStartMin(c) * 60000 : null; }
  function culteNext(c, now) {
    now = now || Date.now();
    var d0 = dayStart(now);
    for (var k = -1; k < 8; k++) {
      var d = new Date(d0); d.setDate(d.getDate() + k);
      var t = culteAt(c, d); if (t == null) continue;
      if (t + culteTotal(c) * 60000 > now) return t;
    }
    return null;
  }
  function culteAnchor(c) {
    var a = load('culteAnchor', null);
    if (a && a.id === c.id && a.at > Date.now() - 6 * 3600000) return a;
    return null;
  }
  // état courant : step, fraction dans l'étape, minutes restantes…
  function culteState(c, now) {
    now = now || Date.now();
    var start = culteNext(c, now), a = culteAnchor(c), total = culteTotal(c);
    var base, from = 0, manual = false;
    if (a) { base = a.at; from = a.step; manual = true; }
    else base = start;
    if (base == null) return { phase: 'none' };
    var el = (now - base) / 60000;
    if (!manual && el < 0) return { phase: 'before', start: start, inMin: -el, total: total };
    var i = from, acc = 0;
    while (i < c.steps.length && el >= acc + c.steps[i][3]) { acc += c.steps[i][3]; i++; }
    if (i >= c.steps.length) return manual ? { phase: 'live', step: c.steps.length - 1, frac: 1, left: 0, manual: true, start: base, end: true } : { phase: 'after', start: start };
    var done = 0; for (var k = 0; k < i; k++) done += c.steps[k][3];
    return { phase: 'live', step: i, frac: Math.min(1, (el - acc) / c.steps[i][3]), left: Math.max(0, acc + c.steps[i][3] - el), manual: manual, start: base,
      overall: Math.min(1, (done + (el - acc)) / total), total: total };
  }
  function culteSetStep(c, i) {
    i = Math.max(0, Math.min(c.steps.length - 1, i));
    save('culteAnchor', { id: c.id, step: i, at: Date.now() });
  }
  function dayLabel(t) {
    var d = dayStart(t), today = dayStart(Date.now()), diff = Math.round((d - today) / 86400000);
    if (diff === 0) return 'aujourd’hui'; if (diff === 1) return 'demain';
    return ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][d.getDay()];
  }
  function inTxt(min) { min = Math.round(min); if (min < 60) return min + ' min'; var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + pad(m) : ''); }
  function stepReadings(c, s) {
    var r = s[4];
    if (Array.isArray(r)) return r.map(function (x) { return '<a class="reflink" href="#bible-' + x[0] + '-' + x[1] + '">' + esc(x[2]) + '</a>'; }).join(' ');
    if (r === 'r1' || r === 'r2') {
      var lj = lectureDuJour(); if (!lj || !lj.today) return '<span class="muted">Lecture du programme ECC du jour</span>';
      var target = culteStartMin(c), best = null, bd = 1e9;
      lj.x.d.s.forEach(function (x) { var m = /(\d{1,2})h(\d{2})?/.exec(x.h || ''); if (!m) return; var v = (+m[1]) * 60 + (+m[2] || 0); var dd = Math.abs(v - target); if (dd < bd) { bd = dd; best = x; } });
      best = best || lj.x.d.s[0];
      var ref = best[r] || best.r1;
      return ref ? refLink(ref) : '';
    }
    return '';
  }
  // carte « en direct » pour l'accueil
  function liveNow() {
    var now = Date.now(), best = null;
    CULTES.forEach(function (c) {
      var st = culteState(c, now);
      if (st.phase === 'live' && !st.end) { if (!best || best.st.phase !== 'live') best = { c: c, st: st }; }
      else if (st.phase === 'before' && st.inMin <= 45 && (!best || (best.st.phase === 'before' && st.inMin < best.st.inMin))) best = { c: c, st: st };
    });
    return best;
  }
  function liveCardHtml() {
    var b = liveNow(); if (!b) return '';
    var c = b.c, st = b.st;
    if (st.phase === 'before') return '<a class="livestrip soon" href="#culte-' + c.id + '"><span class="lk"><i></i>Bientôt</span><span class="lt"><b>' + esc(c.titre) + '</b><small>dans ' + inTxt(st.inMin) + ' · ' + hm(culteStartMin(c)) + '</small></span>' + I.chev + '</a>';
    var s2 = c.steps[st.step];
    return '<a class="livestrip" href="#culte-' + c.id + '"><span class="lk"><i></i>En direct</span><span class="lt"><b>' + STEP_ICO[s2[0]] + ' ' + esc(s2[1]) + '</b><small>' + esc(c.titre) + ' · étape ' + (st.step + 1) + '/' + c.steps.length + '</small></span>' + I.chev + '</a>';
  }
  function refreshLiveCard() {
    var box = $('#liveBox'); if (!box) return;
    box.innerHTML = liveCardHtml();
  }
  function viewCultes() {
    setTab('menu');
    setTop('Culte en direct', 'Suivre l’ordre du culte à l’heure', { back: true });
    var now = Date.now();
    view.innerHTML = '<div class="banner">Choisis un culte : l’application suit l’ordre du culte selon l’heure et montre l’étape en cours. Tu peux aussi avancer toi-même au rythme de ta paroisse.</div>' + tzNote() +
      '<div class="cultes">' + CULTES.map(function (c) {
        var st = culteState(c, now), t = culteNext(c, now);
        var status = st.phase === 'live' ? '<span class="lk"><i></i>En direct</span>' : (t ? '<span class="chip">' + dayLabel(t) + ' · ' + hm(culteStartMin(c)) + '</span>' : '');
        return '<a class="card cultecard ' + c.id + '" href="#culte-' + c.id + '"><span class="ci">' + c.icone + '</span><span class="ct"><b>' + esc(c.titre) + '</b><small>' + c.steps.length + ' étapes · environ ' + inTxt(culteTotal(c)) + '</small>' + status + '</span>' + I.chev + '</a>';
      }).join('') + '</div>';
    clearInterval(liveTimer); liveTimer = setInterval(function () { if (location.hash === '#culte') viewCultes(); }, 30000);
  }
  function viewCulte(id) {
    var c = CULTES.filter(function (x) { return x.id === id; })[0];
    if (!c) { location.replace('#culte'); return; }
    setTab('menu');
    setTop(c.titre, 'Suivi en direct de l’ordre du culte', { back: true });
    var firstRender = true;
    function render() {
      var now = Date.now(), st = culteState(c, now), next = culteNext(c, now);
      var startMin = culteStartMin(c), total = culteTotal(c);
      var head, cur = -1;
      if (st.phase === 'live') {
        cur = st.step;
        head = '<span class="lk"><i></i>' + (st.manual ? 'En direct · à ton rythme' : 'En direct') + '</span><b>' + esc(c.titre) + '</b><small>Étape ' + (st.step + 1) + ' sur ' + c.steps.length + (st.manual ? '' : ' · ' + hm(startMin) + ' – ' + hm(startMin + total)) + '</small>' +
          '<span class="lbar big"><span style="width:' + Math.round((st.overall || 0) * 100) + '%"></span></span>';
      } else if (st.phase === 'before') {
        head = '<span class="chip">Prochain culte</span><b>' + esc(c.titre) + '</b><small>' + dayLabel(st.start) + ' à ' + hm(startMin) + ' · commence dans <span class="cd">' + inTxt(st.inMin) + '</span></small>';
      } else {
        head = '<span class="chip">Terminé</span><b>' + esc(c.titre) + '</b><small>' + (next ? 'Prochain : ' + dayLabel(next) + ' à ' + hm(startMin) : '') + '</small>';
      }
      var html = '<div class="card livehead ' + st.phase + '">' + head + '</div>';
      if (st.phase === 'live') {
        var s = c.steps[cur], nx = c.steps[cur + 1];
        var R = 26, C = 2 * Math.PI * R;
        html += '<div class="card nowcard t-' + s[0] + '"><div class="nowtop"><span class="nowico">' + STEP_ICO[s[0]] + '</span>' +
          '<svg class="pring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + R + '" class="rbg"/><circle cx="32" cy="32" r="' + R + '" class="rfg" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - st.frac)).toFixed(1) + '"/></svg>' +
          '<span class="nowmeta"><small>Maintenant · étape ' + (cur + 1) + '</small><b>' + esc(s[1]) + '</b></span></div>' +
          (s[2] ? '<p>' + esc(s[2]) + '</p>' : '') + (s[4] ? '<div class="nowrefs">' + stepReadings(c, s) + '</div>' : '') +
          '<small class="nowleft">' + (st.end ? 'Dernière étape' : 'Encore environ ' + inTxt(Math.max(1, st.left))) + '</small></div>';
        if (nx) html += '<div class="card nextcard"><small>Ensuite</small><b>' + STEP_ICO[nx[0]] + ' ' + esc(nx[1]) + '</b></div>';
        html += '<div class="livectl"><button class="btn ghost" id="lvPrev"' + (cur ? '' : ' disabled') + '>‹ Précédente</button><button class="btn primary" id="lvNext"' + (cur < c.steps.length - 1 ? '' : ' disabled') + '>Étape suivante ›</button></div>' +
          (st.manual ? '<button class="linkbtn2" id="lvAuto">Revenir à l’horaire prévu</button>' : '');
      } else {
        html += '<button class="btn primary" id="lvStart">▶ Le culte commence maintenant</button><p class="muted" style="font-size:12.5px;margin:6px 2px 0">Si le culte de ta paroisse commence à une autre heure, touche ce bouton au début : le suivi partira de maintenant.</p>';
      }
      // déroulé
      var acc = 0, base = st.phase === 'live' ? null : startMin;
      html += '<h2 class="section">Déroulé du culte</h2><div class="steps">' + c.steps.map(function (s, i) {
        var t = base != null ? hm(base + acc) : '';
        acc += s[3];
        var stc = cur < 0 ? '' : (i < cur ? ' done' : (i === cur ? ' now' : ''));
        return '<button class="step' + stc + '" data-i="' + i + '" style="--i:' + i + '"><span class="sdot">' + (i < cur ? '✓' : STEP_ICO[s[0]]) + '</span><span class="stx"><b>' + esc(s[1]) + '</b><small>' + (t ? t + ' · ' : '') + '≈ ' + s[3] + ' min</small></span></button>';
      }).join('') + '</div>' +
        '<p class="muted" style="font-size:12.5px;margin-top:10px">Les durées sont estimées : chaque paroisse a son rythme. Touche une étape ou « Étape suivante » pour suivre le vrai déroulé.</p>' +
        '<a class="btn ghost" href="#oc-' + c.oc + '">Lire l’ordre du culte complet</a>';
      view.innerHTML = html;
      $$('.step', view).forEach(function (b) { b.addEventListener('click', function () { culteSetStep(c, +b.getAttribute('data-i')); render(); }); });
      var p = $('#lvPrev'); if (p) p.addEventListener('click', function () { culteSetStep(c, cur - 1); render(); });
      var n = $('#lvNext'); if (n) n.addEventListener('click', function () { culteSetStep(c, cur + 1); render(); var nc = $('.nowcard'); if (nc) { nc.classList.add('flip'); } });
      var au = $('#lvAuto'); if (au) au.addEventListener('click', function () { save('culteAnchor', null); render(); });
      var sb = $('#lvStart'); if (sb) sb.addEventListener('click', function () { culteSetStep(c, 0); render(); });
      firstRender = false;
    }
    render();
    clearInterval(liveTimer);
    liveTimer = setInterval(function () { if (location.hash === '#culte-' + c.id) render(); else clearInterval(liveTimer); }, 20000);
  }


  // ================= v0.0.14 : PAROISSES, SUCCESSEURS, VERSETS MARQUÉS, MUSIQUE, SECRÉTAIRE, MISES À JOUR =================
  var PAR = window.PAROISSES || { liste: [] };
  function allParoisses() {
    var rem = (REMOTE && REMOTE.paroisses) || [];
    var byId = {}; PAR.liste.forEach(function (p) { byId[p.id] = p; });
    rem.forEach(function (p) { if (p && p.id) byId[p.id] = Object.assign({}, byId[p.id] || {}, p); });
    // v0.0.60.4 : paroisses ajoutées, modifiées ou retirées par l'administrateur
    ((REMOTE && REMOTE._srvParoisses) || []).forEach(function (p) { if (p && p.id) byId[p.id] = Object.assign({}, /^srv-/.test(p.id) ? {} : byId[p.id] || {}, p); });
    return Object.keys(byId).map(function (k) { return byId[k]; }).filter(function (p) { return !p.masque; });
  }
  // v0.0.60.5 : partager une paroisse avec sa position sur la carte
  function parPosUrl(p) { return p.lat != null && p.lon != null ? 'https://www.google.com/maps/search/?api=1&query=' + p.lat + ',' + p.lon : mapsUrl(p); }
  function shareParoisse(p) {
    var where = [p.lieu, p.ville, parPaysNom(p.pays || 'TG')].filter(Boolean).join(', ');
    shareText('⛪ ' + p.nom + (where ? '\n📍 ' + where : '') + (p.info ? '\nℹ️ ' + p.info : '') + (p.tel ? '\n📞 ' + p.tel : '') +
      '\n\n🧭 Position et itinéraire : ' + parPosUrl(p) + '\n\n📲 Trouve toutes les paroisses de l’ECC sur Mon ECC : https://monecc.github.io/telecharger.html', p.nom);
  }
  function mapsUrl(p) {
    if (p.lat != null && p.lon != null) return 'https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lon;
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(p.q || (p.nom + ' ' + (p.lieu || '') + ' ' + (p.ville || '') + ' ' + parPaysNom(p.pays || 'TG')));
  }
  function parPaysNom(cc) { var x = typeof paysOf === 'function' ? paysOf(cc) : null; return x ? x[1] : cc; }
  function parFlag(cc) { return String.fromCodePoint.apply(null, cc.toUpperCase().split('').map(function (c) { return 127397 + c.charCodeAt(0); })); }
  function myParoisseKey() { return profile && profile.paroisse ? fold(profile.paroisse).replace(/[^a-z0-9]+/g, ' ').trim() : ''; }
  function sameParoisse(a) { var k = myParoisseKey(); if (!k || !a) return false; var b = fold(a).replace(/[^a-z0-9]+/g, ' ').trim(); return b === k || (b.length > 6 && k.indexOf(b) >= 0) || (k.length > 6 && b.indexOf(k) >= 0); }
  var parRegion = 'tout', parPays = '', parPos = null;
  function parDist(p) {
    if (!parPos || p.lat == null) return null;
    var R = 6371, dLa = (p.lat - parPos[0]) * Math.PI / 180, dLo = (p.lon - parPos[1]) * Math.PI / 180;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(parPos[0] * Math.PI / 180) * Math.cos(p.lat * Math.PI / 180) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function viewParoisses() {
    // v0.0.25 : paroisses de l'ECC dans le monde (pays, villes, position sur la carte)
    setTab('menu');
    var L = allParoisses(), counts = {};
    L.forEach(function (p) { p.pays = p.pays || 'TG'; counts[p.pays] = (counts[p.pays] || 0) + 1; });
    var paysList = Object.keys(counts).sort(function (x, y) { return counts[y] - counts[x]; });
    if (!parPays) parPays = (profile && profile.pays && counts[profile.pays]) ? profile.pays : (counts.TG ? 'TG' : paysList[0]);
    setTop('Paroisses de l’ECC', 'Trouver une paroisse et y aller', { back: true });
    var canGeo = !!(navigator.geolocation) && !NATIVE;
    view.innerHTML = '<div class="par-hero"><div><b>⛪ Paroisses de l’ECC dans le monde</b><small>' + L.length + ' paroisses dans ' + paysList.length + ' pays · touche « Y aller » pour l’itinéraire dans Google Maps.</small></div>' +
      '<div class="two-btn">' + (canGeo ? '<button class="btn primary" id="parNear">📍 Les plus proches de moi</button>' : '') +
      '<a class="btn ' + (canGeo ? 'ghost' : 'primary') + '" href="https://www.google.com/maps/search/' + encodeURIComponent('Église du Christianisme Céleste') + '" target="_blank" rel="noopener">🗺 Voir sur la carte</a></div></div>' +
      '<div class="gchips" id="parPays">' + paysList.map(function (cc) { return '<button data-p="' + cc + '"' + (cc === parPays ? ' class="on"' : '') + '>' + parFlag(cc) + ' ' + esc(parPaysNom(cc)) + ' <small>' + counts[cc] + '</small></button>'; }).join('') + '</div>' +
      '<label class="searchbox card gsearch">' + I.search + '<input id="pq" type="search" autocomplete="off" placeholder="Nom, quartier ou ville (ex. Bè, Cotonou, Lagos)"></label>' +
      '<div class="gchips" id="parVilles"></div>' +
      '<div id="pout"></div>' +
      '<div class="card page" style="margin-top:14px"><h3>Ta paroisse n’est pas dans la liste ?</h3><p>Envoie son nom, son quartier, sa ville et, si possible, sa position Google Maps : elle sera ajoutée pour tous les fidèles.</p><a class="btn primary" href="' + WA + '?text=' + encodeURIComponent('Bonjour, je veux ajouter ma paroisse dans Mon ECC :\nNom :\nPays :\nQuartier :\nVille :\nLien Google Maps :') + '" target="_blank" rel="noopener">Ajouter ma paroisse</a></div>' +
      '<p class="muted" style="font-size:12px">Sources : ' + esc(PAR.source || '') + '. Les adresses sont à vérifier sur place.</p>';
    function villes() {
      var vc = {};
      L.forEach(function (p) { if (p.pays === parPays && (p.region || p.ville)) { var v = p.region || p.ville; vc[v] = (vc[v] || 0) + 1; } });
      return Object.keys(vc).sort(function (x, y) { return vc[y] - vc[x]; }).slice(0, 14);
    }
    function drawVilles() {
      var v = villes(); if (v.indexOf(parRegion) < 0) parRegion = 'tout';
      $('#parVilles').innerHTML = parPos ? '' : ['tout'].concat(v).map(function (r) { return '<button data-r="' + esc(r) + '"' + (r === parRegion ? ' class="on"' : '') + '>' + (r === 'tout' ? 'Toutes' : esc(r)) + '</button>'; }).join('');
      $$('#parVilles button').forEach(function (b) { b.addEventListener('click', function () { parRegion = b.getAttribute('data-r'); drawVilles(); draw(); }); });
    }
    function draw() {
      var q = fold($('#pq').value.trim());
      var list = L.filter(function (p) {
        if (q) return fold([p.nom, p.lieu, p.ville, p.region, parPaysNom(p.pays)].join(' ')).indexOf(q) >= 0;
        if (parPos) return p.lat != null;
        return p.pays === parPays && (parRegion === 'tout' || (p.region || p.ville) === parRegion);
      });
      if (parPos) list = list.map(function (p) { return [parDist(p), p]; }).sort(function (x, y) { return x[0] - y[0]; }).slice(0, 40).map(function (x) { return x[1]; });
      else list.sort(function (x, y) { return fold((x.region || x.ville || '') + ' ' + x.nom).localeCompare(fold((y.region || y.ville || '') + ' ' + y.nom)); });
      var shown = list.slice(0, 150), mine = myParoisseKey();
      $('#pout').innerHTML = (parPos ? '<div class="banner">Paroisses les plus proches de ta position · <a href="#" id="parAll">voir par pays</a></div>' : '') + (shown.length ? shown.map(function (p) {
        var isMine = mine && sameParoisse(p.nom), d = parDist(p);
        return '<div class="card parcard' + (isMine ? ' mine' : '') + '"><span class="pin">⛪</span><div class="pbody"><b>' + esc(p.nom) + (isMine ? ' <span class="chip">Ma paroisse</span>' : '') + '</b><small>' + esc([p.lieu, p.ville, p.pays !== parPays || q || parPos ? parFlag(p.pays) + ' ' + parPaysNom(p.pays) : ''].filter(Boolean).join(' · ')) + (d != null ? ' · <b>' + (d < 10 ? d.toFixed(1) : Math.round(d)) + ' km</b>' : '') + '</small>' +
          (p.info ? '<small class="pinfo">' + esc(p.info) + '</small>' : '') +
          '<div class="pact"><a class="btn primary sm" href="' + mapsUrl(p) + '" target="_blank" rel="noopener">🧭 Y aller</a><button class="btn ghost sm" data-pshare="' + esc(p.id) + '">📤 Partager</button>' + (p.tel ? '<a class="btn ghost sm" href="tel:' + esc(p.tel) + '">📞 Appeler</a>' : '') +
          (!isMine ? '<button class="btn ghost sm" data-mine="' + esc(p.nom) + '">C’est ma paroisse</button>' : '') + '</div></div></div>';
      }).join('') + (list.length > shown.length ? '<p class="muted" style="text-align:center;font-size:13px">' + (list.length - shown.length) + ' autres paroisses : précise ta recherche (quartier ou ville).</p>' : '') : '<div class="empty"><div class="ico">⛪</div><b>Aucune paroisse trouvée</b>Essaie un autre mot, une autre ville ou un autre pays.</div>');
      var pa = $('#parAll'); if (pa) pa.addEventListener('click', function (e) { e.preventDefault(); parPos = null; drawVilles(); draw(); });
      $$('[data-pshare]', view).forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-pshare'); var p = allParoisses().filter(function (x) { return x.id === id; })[0]; if (p) shareParoisse(p); }); });
      $$('[data-mine]', view).forEach(function (b) {
        b.addEventListener('click', function () {
          if (!profile) return;
          profile.paroisse = b.getAttribute('data-mine');
          save('profile', profile); toast('Paroisse enregistrée'); fetchParInfos(); draw();
        });
      });
      setTimeout(setupReveal, 0);
    }
    $$('#parPays button').forEach(function (b) { b.addEventListener('click', function () { parPays = b.getAttribute('data-p'); parRegion = 'tout'; parPos = null; $$('#parPays button').forEach(function (x) { x.classList.toggle('on', x === b); }); drawVilles(); draw(); }); });
    var nb = $('#parNear');
    if (nb) nb.addEventListener('click', function () {
      nb.textContent = 'Recherche de ta position…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        parPos = [pos.coords.latitude, pos.coords.longitude]; nb.textContent = '📍 Les plus proches de moi'; drawVilles(); draw();
      }, function () { nb.textContent = '📍 Les plus proches de moi'; toast('Position non disponible : autorise la localisation ou utilise la carte'); }, { timeout: 15000, maximumAge: 600000 });
    });
    $('#pq').addEventListener('input', draw);
    drawVilles(); draw();
  }
  function viewSuccesseurs() {
    setTab('menu');
    setTop('Après le PPF', 'Les pasteurs du Bénin et du Nigeria', { back: true });
    var S = window.SUCCESSEURS;
    var g = S.groupes;
    view.innerHTML = '<div class="banner">' + esc(S.intro) + '</div>' +
      '<div class="gchips succ-tabs">' + g.map(function (x, i) { return '<button data-s="' + x.id + '" class="' + (i ? '' : 'on') + '">' + x.drapeau + ' ' + esc(x.titre) + '</button>'; }).join('') + '</div>' +
      g.map(function (x, i) {
        return '<section class="succ" id="succ-' + x.id + '"' + (i ? ' hidden' : '') + '><h2 class="section">' + x.drapeau + ' ' + esc(x.titre) + ' · ' + esc(x.sous) + '</h2><div class="stimeline">' +
          x.pasteurs.map(function (p) {
            return '<div class="card scard"><span class="sdot2"></span><small class="sdates">' + esc(p.dates) + '</small><b>' + esc(p.nom) + '</b><span class="stitle">' + esc(p.titre) + '</span><ul>' + p.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
          }).join('') + '</div>' + (x.note ? '<p class="muted" style="font-size:13px">' + esc(x.note) + '</p>' : '') + '</section>';
      }).join('') +
      '<div class="card page" style="margin-top:12px"><h3>🤝 Vers l’unité</h3><p>' + esc(S.cst) + '</p></div>' +
      '<div class="banner warn" style="margin-top:10px">' + esc(S.avertissement) + '</div>' +
      '<p class="muted" style="font-size:12px">Sources : ' + esc(S.sources) + '</p>';
    $$('.succ-tabs button', view).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.succ-tabs button', view).forEach(function (x) { x.classList.toggle('on', x === b); });
        $$('.succ', view).forEach(function (s) { s.hidden = s.id !== 'succ-' + b.getAttribute('data-s'); });
        setTimeout(setupReveal, 0);
      });
    });
  }

  // ---------- versets marqués ----------
  var MARK_COLORS = [['jaune', '#FDE68A'], ['vert', '#BBF7D0'], ['bleu', '#BFDBFE'], ['rose', '#FBCFE8']];
  var marks = load('marks', {});
  function markKey(n, c, v) { return n + '-' + c + '-' + v; }
  function verseSheet(n, c, i, verses, ver, X) {
    var v = i + 1, k = markKey(n, c, v), ref = bookName(n, ver) + ' ' + c + ':' + v, txt = verses[i];
    var full = '« ' + txt + ' »\n— ' + ref + ' (' + X.ed + ')';
    var cur = marks[k] && marks[k].c;
    openSheet('<b style="font-size:17px">' + esc(ref) + '</b><p class="scripture" style="padding:10px 0;margin:0">' + esc(txt) + '</p>' +
      '<div class="mk-row"><span>Marquer :</span>' + MARK_COLORS.map(function (m) { return '<button class="mk-dot' + (cur === m[0] ? ' on' : '') + '" data-mk="' + m[0] + '" style="background:' + m[1] + '" aria-label="' + m[0] + '"></button>'; }).join('') +
      (cur ? '<button class="mk-off" data-mk="">Retirer</button>' : '') + '</div>' +
      '<div class="share-row"><button class="shbtn wa" id="shWa"><span>🟢</span>WhatsApp</button><button class="shbtn" id="shAll"><span>📤</span>Partager</button><button class="shbtn" id="shCp"><span>📋</span>Copier</button></div>' +
      '<button class="btn ghost" data-close style="margin-top:8px">Fermer</button>');
    $$('#sheetBody [data-mk]').forEach(function (b) {
      b.addEventListener('click', function () {
        var col = b.getAttribute('data-mk');
        if (col) marks[k] = { c: col, ver: ver, t: Date.now(), txt: txt.slice(0, 220) }; else delete marks[k];
        save('marks', marks); closeSheet();
        var p = $('#v' + v); if (p) { p.className = p.className.replace(/\bmk-\w+/g, '').trim(); if (col) { p.classList.add('mk-' + col); p.classList.add('mk-anim'); } }
        toast(col ? 'Verset marqué' : 'Marque retirée');
      });
    });
    $('#shWa').addEventListener('click', function () { openExt('https://wa.me/?text=' + encodeURIComponent(full + '\n\n— partagé avec Mon ECC')); closeSheet(); });
    $('#shAll').addEventListener('click', function () { shareText(full, ref); closeSheet(); });
    $('#shCp').addEventListener('click', function () { copyText(full); closeSheet(); });
  }
  function openExt(url) { var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  function copyText(t) {
    try { navigator.clipboard.writeText(t).then(function () { toast('Copié'); }, fallback); } catch (e) { fallback(); }
    function fallback() { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copié'); } catch (e) { toast('Copie impossible'); } ta.remove(); }
  }
  function viewMarks() {
    setTab('bible');
    setTop('Mes versets marqués', 'Bible', { back: true });
    var keys = Object.keys(marks).sort(function (a, b) { return marks[b].t - marks[a].t; });
    view.innerHTML = keys.length ? keys.map(function (k) {
      var m = marks[k], p = k.split('-'), ref = bookName(+p[0], m.ver || 'lsg') + ' ' + p[1] + ':' + p[2];
      return '<a class="card markcard mk-' + m.c + '" href="#bible-' + p[0] + '-' + p[1] + '-' + p[2] + '"><b>' + esc(ref) + '</b><span>' + esc(m.txt || '') + '</span></a>';
    }).join('') : '<div class="empty"><div class="ico">🖍</div><b>Aucun verset marqué</b>Dans la Bible, touche un verset puis choisis une couleur pour le marquer.</div>';
  }

  // ---------- chants des artistes ----------
  function ytId(u) { var m = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(u || ''); return m ? m[1] : ''; }
  // v0.0.56 : chants des artistes en bande sur l'accueil
  // v0.0.63 : la couverture YouTube du chant (le lien d'origine est dans « src » depuis le serveur 0.0.41)
  function songSrc(s) { return s.src || s.lien || ''; }
  function songImg(s, big) { var y = ytId(songSrc(s)); if (s.img && !/i\.ytimg\.com|img\.youtube\.com/.test(s.img)) return remoteUrl(s.img); return y ? 'https://i.ytimg.com/vi/' + y + '/' + (big ? 'maxresdefault' : 'mqdefault') + '.jpg' : (s.img || ''); }
  function songImgSmall(s) { return songImg(s, false); }
  // v0.0.62 : les chants du serveur sont gardés sur le téléphone, pour s'afficher dès l'ouverture
  function allMusique() {
    var srv = (REMOTE && REMOTE._srvMusique) || load('srvMus', []) || [];
    return srv.concat(((REMOTE && REMOTE.musique) || []).filter(function (x) { return !/^srv-/.test(String(x && x.id || '')); })).filter(function (x) { return x && x.titre; });
  }
  // v0.0.63 : bandeau qui défile avec la couverture de chaque chant ; un appui ouvre tous les chants
  function musicBandHtml() {
    var M = allMusique().slice(0, 8);
    if (!M.length) return '<div id="musBox"></div>';
    return '<div id="musBox"><div class="sechead"><h2 class="section">🎶 Chants des artistes</h2><a href="#musique">Tout voir ›</a></div><div class="annonces musban" id="musBan">' + M.map(function (x, i) {
      var big = songImg(x, true), sm = songImgSmall(x);
      return '<a class="annonce musslide' + (i === 0 ? ' on' : '') + '" href="#musique">' +
        (big ? '<img class="mbg" src="' + esc(big) + '" alt="" loading="lazy" onerror="if(this.src!==\'' + esc(sm) + '\')this.src=\'' + esc(sm) + '\'">' : '') +
        '<span class="mshade"></span><span class="mplay"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>' +
        '<span class="mtxt"><span class="ak">' + (x.une ? '⭐ À la une' : '🎶 Chant des artistes') + '</span><b>' + esc(x.titre) + '</b><small>' + esc(x.artiste || '') + '</small><span class="sgo">Écouter tous les chants ›</span></span></a>';
    }).join('') + (M.length > 1 ? '<div class="adots">' + M.map(function (x, i) { return '<i class="' + (i === 0 ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '') + '</div></div>';
  }
  var musTimer = null;
  function startMusBanner() {
    clearInterval(musTimer); clearTimeout(musTimer);
    var box = $('#musBan'); if (!box) return;
    var items = $$('.annonce', box), dots = $$('.adots i', box), k = 0;
    if (items.length < 2) return;
    musTimer = setTimeout(function () {
      musTimer = setInterval(function () {
        if (!document.body.contains(box)) { clearInterval(musTimer); return; }
        if (document.hidden) return;
        items[k].classList.remove('on'); dots[k].classList.remove('on');
        k = (k + 1) % items.length;
        items[k].classList.add('on'); dots[k].classList.add('on');
      }, 4000);
    }, 1600);
  }
  function viewMusique(focus) {
    setTab('menu');
    setTop('Chants des artistes', 'Les artistes de l’Église', { back: true });
    var M = allMusique();
    var html = '<div class="music-hero"><span>🎶</span><div><b>Chants des artistes célestes</b><small>Écoute et partage les chants des artistes de l’Église.</small></div></div>';
    html += M.length ? M.map(function (s, i) {
      var big = songImg(s, true), sm = songImgSmall(s), src = songSrc(s);
      return '<div class="card song big" id="song-' + i + '">' + (src ? '<a class="ycover" href="' + esc(src) + '" target="_blank" rel="noopener">' : '<div class="ycover">') +
        (big ? '<img src="' + esc(big) + '" alt="" loading="lazy" onerror="if(this.src!==\'' + esc(sm) + '\')this.src=\'' + esc(sm) + '\'">' : '<span class="ynone">🎵</span>') +
        (src ? '<span class="mplay"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span></a>' : '</div>') +
        '<div class="sbody"><b>' + esc(s.titre) + '</b><small>' + esc(s.artiste || '') + (s.paroisse ? ' · ' + esc(s.paroisse) : '') + '</small>' +
        '<div class="pact">' + (src ? '<a class="btn primary sm" href="' + esc(src) + '" target="_blank" rel="noopener">▶ Écouter</a>' : '') +
        (s.whatsapp ? '<a class="btn wa sm" href="https://wa.me/' + esc(String(s.whatsapp).replace(/[^\d]/g, '')) + '?text=' + encodeURIComponent('Bonjour ' + (s.artiste || '') + ', je t’ai découvert sur Mon ECC avec « ' + s.titre + ' ».') + '" target="_blank" rel="noopener">💬 Contacter l’artiste</a>' : '') +
        '<button class="btn ghost sm" data-sh="' + i + '">Partager</button></div></div></div>';
    }).join('') : '<div class="empty"><div class="ico">🎶</div><b>Bientôt les premiers chants</b>Les chants des artistes de l’Église apparaîtront ici, sans mise à jour de l’application.</div>';
    html += '<div class="card page" style="margin-top:14px"><h3>Tu es artiste dans l’Église ?</h3><p>Envoie le titre, ton nom d’artiste, ta paroisse et le lien de ton chant (YouTube, Audiomack, Boomplay…). Il sera ajouté pour tous les fidèles.</p><a class="btn primary" href="' + WA + '?text=' + encodeURIComponent('Bonjour, je veux ajouter mon chant dans Mon ECC :\nTitre :\nArtiste :\nParoisse :\nLien :') + '" target="_blank" rel="noopener">Proposer mon chant</a></div>';
    view.innerHTML = html;
    $$('[data-sh]', view).forEach(function (b) { b.addEventListener('click', function () { var s = M[+b.getAttribute('data-sh')]; shareText('🎵 ' + s.titre + ' — ' + (s.artiste || '') + (s.lien ? '\n' + s.lien : '') + (/monecc\.github\.io/.test(s.lien || '') ? '' : '\n\n📲 Écoute les chants des artistes de l’Église sur Mon ECC : https://monecc.github.io/telecharger.html') + '\n— Mon ECC', s.titre); }); });
    if (focus != null) setTimeout(function () { var el = $('#song-' + focus); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flashhi'); } }, 80);
  }

  // ---------- informations de ma paroisse (secrétaire) ----------
  var parInfos = load('parInfos', []);
  function activeInfo(x) { var t = isoToday(); return (!x.du || x.du <= t) && (!x.au || t <= x.au); }
  function myInfos() {
    var rem = ((REMOTE && REMOTE.infosParoisses) || []).filter(function (x) { return sameParoisse(x.paroisse); });
    return parInfos.concat(rem).filter(activeInfo).sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
  }
  function fetchParInfos() {
    if (!SYNC_URL || !profile || !profile.paroisse || navigator.onLine === false) return;
    fetch(SYNC_URL + (SYNC_URL.indexOf('?') >= 0 ? '&' : '?') + 'action=infos&paroisse=' + encodeURIComponent(profile.paroisse), { redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok && Array.isArray(j.infos)) { parInfos = j.infos; save('parInfos', parInfos); updateBell(); var b = $('#parBox'); if (b) b.outerHTML = parBoxHtml(); } })
      .catch(function () {});
  }
  function parBoxHtml() {
    var par = profile && profile.paroisse, I2 = par ? myInfos() : [];
    return '<a class="card mini2 par" id="parBox" href="' + (par ? '#ma-paroisse' : '#paroisses') + '"><span class="m2i">⛪</span><span class="m2b"><small>Ma paroisse</small><b>' + esc(par || 'Choisir ma paroisse') + '</b></span>' + (I2.length ? '<span class="pbadge">' + I2.length + '</span>' : '') + '</a>';
  }
  function viewMaParoisse() {
    setTab('menu');
    if (!profile || !profile.paroisse) {
      setTop('Ma paroisse', 'Choisis ta paroisse', { back: true });
      view.innerHTML = '<div class="empty"><div class="ico">⛪</div><b>Tu n’as pas encore choisi ta paroisse</b>Choisis-la dans la liste des paroisses ou dans ton profil pour recevoir les informations de la semaine.</div><div class="two-btn"><a class="btn primary" href="#paroisses">Voir les paroisses</a><a class="btn ghost" href="#profil">Mon profil</a></div>';
      return;
    }
    setTop('Ma paroisse', profile.paroisse, { back: true });
    var P = allParoisses().filter(function (p) { return sameParoisse(p.nom); })[0];
    var L = myInfos();
    view.innerHTML = '<div class="par-hero"><div><b>⛪ ' + esc(profile.paroisse) + '</b><small>' + (P ? esc([P.lieu, P.ville].filter(Boolean).join(' · ')) : 'Informations de la semaine pour ta paroisse') + '</small></div>' +
      '<div class="two-btn">' + (P ? '<a class="btn primary" href="' + mapsUrl(P) + '" target="_blank" rel="noopener">🧭 Y aller</a><button class="btn ghost" id="mpShare" type="button">📤 Partager</button>' : '<a class="btn primary" href="#paroisses">Trouver sur la carte</a>') + '</div></div>' +
      '<h2 class="section">Informations de la semaine</h2>' +
      (L.length ? L.map(function (x) { return '<div class="card infocard"><small>' + esc(x.date ? fmtIso(x.date) : '') + (x.auteur ? ' · ' + esc(x.auteur) : '') + '</small><b>' + esc(x.titre) + '</b><p>' + esc(x.texte).replace(/\n/g, '<br>') + '</p>' + (x.au ? '<small class="muted">Jusqu’au ' + esc(fmtIso(x.au)) + '</small>' : '') + '</div>'; }).join('')
        : '<div class="empty"><div class="ico">📢</div><b>Pas encore d’information</b>Quand des informations seront publiées pour ta paroisse, elles apparaîtront ici et dans la cloche 🔔.</div>');
    var mps = $('#mpShare'); if (mps && P) mps.addEventListener('click', function () { shareParoisse(P); });
    fetchParInfos();
  }
  function fmtIso(s) { var d = isoDate(s); return d ? d.getDate() + ' ' + MOIS[d.getMonth()] : s; }


  // ---------- mises à jour ----------
  // v0.0.38 : un lien d'APK incomplet est toujours complété avec l'adresse du site
  function updApk(U) { return ADMIN_BUILD ? U.apkAdmin : U.apk; }
  // v0.0.61 : l'appli administrateur suit son propre canal « miseAJourAdmin » (versions de test), sans rien changer pour les fidèles
  function updRemote() { return REMOTE ? (ADMIN_BUILD && REMOTE.miseAJourAdmin && REMOTE.miseAJourAdmin.apkAdmin && verNum(REMOTE.miseAJourAdmin.version) >= verNum((REMOTE.miseAJour || {}).version) ? REMOTE.miseAJourAdmin : REMOTE.miseAJour) : null; }
  function apkUrl(u) { u = String(u || ''); return /^https?:\/\//.test(u) ? u : REMOTE_BASE + u.replace(/^\.?\/+/, ''); }
  // v0.0.60.1 : le nom affiché reste « 0.0.60 » ; le 4e chiffre sert seulement à faire voir la mise à jour aux téléphones
  function verLbl(v) { return String(v || '').split('.').slice(0, 3).join('.'); }
  function verNum(v) { return String(v || '0').split('.').reduce(function (a, x) { return a * 1000 + (+x || 0); }, 0); }
  function updateCardHtml() {
    var U = updRemote();
    if (!U || !updApk(U) || !NATIVE || !U.version || verNum(U.version) <= verNum(D.version)) return '';
    if (!U.importante || load('updDismiss', '') === U.version) return '';
    return '<div class="card updcard" id="updCard"><span class="upi">⬆️</span><div><b>Mise à jour de Mon ECC</b><small>' + esc(U.notes || 'Nouvelles fonctions et corrections.') + '</small>' +
      '<div class="pact"><a class="btn primary sm" href="' + esc(apkUrl(updApk(U))) + '" target="_blank" rel="noopener" id="updGo">Mettre à jour</a><button class="btn ghost sm" id="updLater">Plus tard</button></div></div></div>';
  }
  function bindUpdateCard() {
    var l = $('#updLater'); if (l) l.addEventListener('click', function () { save('updDismiss', (updRemote() || {}).version); var c = $('#updCard'); if (c) c.remove(); });
    var g = $('#updGo'); if (g) g.addEventListener('click', function () { toast('Téléchargement… puis touche « Installer »'); });
  }
  function watchWebUpdate() {
    if (NATIVE || !('serviceWorker' in navigator) || !/^https?:/.test(location.protocol)) return;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return;
      function show() {
        if ($('#webUpd')) return;
        var d = document.createElement('div'); d.id = 'webUpd'; d.className = 'webupd';
        d.innerHTML = '<span>✨ Nouvelle version de Mon ECC</span><button>Mettre à jour</button>';
        document.body.appendChild(d);
        d.querySelector('button').addEventListener('click', function () { if (reg.waiting) reg.waiting.postMessage('skip'); location.reload(); });
      }
      if (reg.waiting && navigator.serviceWorker.controller) show();
      reg.addEventListener('updatefound', function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) show(); });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 30 * 60000);
      reg.update().catch(function () {});
    });
  }
  // ---------- iPhone : installer sur l'écran d'accueil ----------
  function bindHomeTop() {
    bindUpdateCard(); bindStatuts();
    var x = $('#iosX'); if (x) x.addEventListener('click', function () { save('iosHint', true); var h = $('#iosHint'); if (h) h.remove(); });
  }
  function iosHintHtml() {
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios || navigator.standalone || NATIVE || load('iosHint', false)) return '';
    return '<div class="card ioshint" id="iosHint"><span>📲</span><div><b>Installe Mon ECC sur ton iPhone</b><small>Dans Safari, touche <b>Partager</b> <span class="ishare">⬆</span> puis <b>« Sur l’écran d’accueil »</b>. L’application s’ouvrira comme une vraie appli, même sans Internet.</small></div><button aria-label="Fermer" id="iosX">✕</button></div>';
  }


  // ================= v0.0.16 : PPF & SUCCESSEURS, STATUTS, ESPACE ADMINISTRATEUR =================
  function viewPPF(scrollSucc) {
    setTab('menu');
    setTop('Le PPF et ses successeurs', 'De 1947 à aujourd’hui', { back: true });
    var S = window.SUCCESSEURS, A = S.actuel;
    view.innerHTML = '<div class="ppf-hero"><img src="img/ppf.webp" alt="Le PPF"><div><span class="chip">Prophète Pasteur Fondateur</span><b>Révérend Samuel Biléou Joseph Oschoffa</b><small>1909 – 1985 · Porto-Novo</small></div></div>' +
      '<div class="gchips ppf-tabs"><button class="on" data-t="ppf">✝ Le PPF</button><button data-t="succ">🕊 Les successeurs</button></div>' +
      '<section id="ppf-ppf"><div class="card page timeline">' + storyHtml(E.bio) + '</div></section>' +
      '<section id="ppf-succ"><h2 class="section">Les successeurs du PPF</h2><div class="banner">' + esc(S.intro) + '</div>' +
      '<div class="succgrid">' + S.ordre.concat([A]).map(function (p, k) {
        var cur = p === A;
        return '<button class="succav' + (cur ? ' cur' : '') + '" data-sv="' + k + '" style="--i:' + k + '"><span class="savimg" style="background-image:url(\'' + p.photo + '\'),linear-gradient(160deg,#EDE9FE,#D9CEF5)"></span>' + (cur ? '<span class="chip gold">Actuel</span>' : '') + '<b>' + esc(p.court) + '</b><small>' + (p.pays || '🇧🇯') + ' ' + esc(p.dates.replace('depuis le 4 septembre ', 'depuis ')) + '</small></button>';
      }).join('') + '</div><p class="muted" style="font-size:12.5px;text-align:center">Touche une photo pour voir l’histoire du pasteur.</p>' +
      '<p class="muted" style="font-size:13px">' + esc(S.autres) + '</p>' +
      '<div class="card page" style="margin-top:12px"><h3>🤝 Vers l’unité</h3><p>' + esc(S.cst) + '</p></div></section>' +
      '<div class="banner warn" style="margin-top:12px">' + esc(S.avertissement) + '</div>' +
      '<p class="muted" style="font-size:12px">Sources : ' + esc(S.sources) + '</p>';
    function go(t) {
      $$('.ppf-tabs button', view).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t); });
      var el = $('#ppf-' + t); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    $$('.ppf-tabs button', view).forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-t')); }); });
    var ALL = S.ordre.concat([A]);
    $$('[data-sv]', view).forEach(function (b) { b.addEventListener('click', function () { succSheet(ALL[+b.getAttribute('data-sv')], ALL[+b.getAttribute('data-sv')] === A); }); });
    if (scrollSucc) setTimeout(function () { go('succ'); }, 300);
  }

  function succSheet(p, cur) {
    openSheet('<div class="succsheet"><div class="sphoto"><img src="' + p.portrait + '" alt=""></div>' +
      (cur ? '<span class="chip gold">Pasteur actuel</span>' : '') + '<b>' + esc(p.nom) + '</b><small>' + esc(p.titre) + ' · ' + esc(p.dates) + (p.lieu ? ' · ' + esc(p.lieu) : '') + '</small>' +
      (p.bio ? '<div class="abio">' + p.bio.map(function (x) { return '<div class="arow"><span>' + esc(x[0]) + '</span><p>' + esc(x[1]) + '</p></div>'; }).join('') + '</div>'
        : '<ul>' + p.points.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>') +
      '</div><button class="btn ghost" data-close style="margin-top:10px">Fermer</button>');
  }
  // ---------- actualiser : nouveau contenu et mises à jour ----------
  function updateInfo() {
    var U = updRemote();
    if (ADMIN_BUILD && !(U && U.apkAdmin)) return null;
    return (U && U.version && verNum(U.version) > verNum(D.version)) ? U : null;
  }
  function updateSheet(U) {
    openSheet('<div class="updsheet"><span class="upbig">⬆️</span><b>Mise à jour disponible</b><small>Amélioration de Mon ECC · version ' + esc(verLbl(D.version)) + '</small><p>' + esc(U.notes || 'Nouvelles fonctions et corrections.') + '</p></div>' +
      (NATIVE ? '<a class="btn primary" href="' + esc(apkUrl(updApk(U))) + '" target="_blank" rel="noopener">Télécharger la mise à jour</a><p class="hint" style="margin-top:8px">Quand le téléchargement est fini, ouvre le fichier et touche « Installer ». Tes favoris et ton profil sont conservés.</p>'
        : '<button class="btn primary" id="updWeb">Mettre à jour maintenant</button>') +
      '<button class="btn ghost" data-close style="margin-top:8px">Plus tard</button>');
    var w = $('#updWeb'); if (w) w.addEventListener('click', function () { webUpdateNow(true); });
  }
  function webUpdateNow(force) {
    if (!('serviceWorker' in navigator) || !/^https?:/.test(location.protocol)) { location.reload(); return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { location.reload(); return; }
      var done = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (!done) { done = true; location.reload(); } });
      reg.update().catch(function () {});
      setTimeout(function () { if (!done && force) location.reload(); }, 4000);
    });
  }
  var refreshing = false;
  function refreshAll() {
    if (refreshing) return;
    var btn = $('#refreshBtn'); refreshing = true; if (btn) btn.classList.add('spin');
    function end() { refreshing = false; if (btn) btn.classList.remove('spin'); }
    if (navigator.onLine === false) { toast('Pas de connexion Internet'); end(); return; }
    fetch(REMOTE_BASE + 'contenu.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j) { REMOTE = j; applySrv(load('srv', {})); save('remote', j); save('remoteAt', Date.now()); applyRemoteCss(); fetchServerContent(); }
      fetchParInfos();
      var U = updateInfo();
      end(); updateBell();
      if (U) { updateSheet(U); return; }
      if (!NATIVE) webUpdateNow(false);
      toast('Tout est à jour ✓');
      route();
    }).catch(function () { end(); toast('Actualisation impossible, réessaie'); });
  }
  // ---------- statuts (comme WhatsApp) ----------
  var seenSt = load('seenSt', []);
  function allStatuts() {
    var t = isoToday(), src = remoteTz();
    var own = ((REMOTE && REMOTE.statuts) || []).filter(function (x) { return x && (x.img || x.video || x.texte || x.titre); });
    var aff = ((REMOTE && REMOTE.affiches) || []).filter(function (x) { return x.img; }).map(function (x) { return { id: 'aff-' + x.id, titre: x.titre, texte: x.texte, img: x.img, du: x.from, au: x.to, lien: x.lien }; });
    var act = allActus().filter(function (x) { return x.date && x.date >= t; }).slice(0, 6).map(function (x) { return { id: 'act-' + x.date + '-' + x.t, titre: x.t, texte: x.d, date: x.date, tag: x.tag }; });
    return own.concat(aff).filter(function (x) { return (!x.du || x.du <= t) && (!x.au || t <= x.au); })
      .map(function (x) { return Object.assign({}, x, { titre: hShift(x.titre, src), texte: hShift(x.texte, src) }); })
      .concat(act);
  }
  function stThumb(s) {
    if (s.img) return '<span class="stimg" style="background-image:url(\'' + esc(remoteUrl(s.img)) + '\')"></span>';
    if (s.video) return '<span class="stimg vid">▶</span>';
    return '<span class="stimg txt">' + esc((s.titre || '•').slice(0, 1)) + '</span>';
  }
  function statutsHtml() {
    var L = allStatuts(); if (!L.length) return '';
    L.sort(function (a, b) { return (seenSt.indexOf(a.id) >= 0) - (seenSt.indexOf(b.id) >= 0); });
    return '<div id="stsec"><a class="section seclink" href="#flash">Flash info <span>Tout voir ›</span></a><div class="strow" id="strow">' + L.map(function (s, i) {
      return '<button class="stbub' + (seenSt.indexOf(s.id) >= 0 ? ' seen' : '') + '" data-st="' + i + '">' + stThumb(s) + '<small>' + esc((s.titre || 'Statut').slice(0, 14)) + '</small></button>';
    }).join('') + '<a class="stbub all" href="#flash"><span class="stimg txt">+</span><small>Tout voir</small></a></div></div>';
  }
  function bindStatuts() {
    var L = allStatuts();
    L.sort(function (a, b) { return (seenSt.indexOf(a.id) >= 0) - (seenSt.indexOf(b.id) >= 0); });
    $$('#strow [data-st]').forEach(function (b) { b.addEventListener('click', function () { openStatuts(L, +b.getAttribute('data-st')); }); });
  }
  function openStatuts(L, start) {
    var old = $('#stv'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'stv';
    el.innerHTML = '<div class="stbars">' + L.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
      '<div class="sthead"><img src="logo.png" alt=""><span><b>Mon ECC</b><small id="stWhen"></small></span><button id="stX" aria-label="Fermer">✕</button></div>' +
      '<div class="stmedia" id="stMedia"></div><div class="stcap" id="stCap"></div>' +
      '<button class="stnav prev" aria-label="Précédent"></button><button class="stnav next" aria-label="Suivant"></button>';
    document.body.appendChild(el);
    document.body.classList.add('stopen');
    var i = start, timer = null, t0 = 0, dur = 6000, paused = false, left = 0, vid = null;
    function bar(k, p) { var b = el.querySelectorAll('.stbars b')[k]; if (b) { b.style.transition = 'none'; b.style.width = p + '%'; } }
    function run(ms) {
      var b = el.querySelectorAll('.stbars b')[i];
      if (b) { void b.offsetWidth; b.style.transition = 'width ' + ms + 'ms linear'; b.style.width = '100%'; }
      clearTimeout(timer); t0 = Date.now(); left = ms; timer = setTimeout(next, ms);
    }
    function show() {
      clearTimeout(timer);
      for (var k = 0; k < L.length; k++) bar(k, k < i ? 100 : 0);
      var s = L[i];
      if (seenSt.indexOf(s.id) < 0) { seenSt.push(s.id); if (seenSt.length > 200) seenSt = seenSt.slice(-200); save('seenSt', seenSt); }
      $('#stWhen').textContent = s.date ? fmtIso(s.date) : (s.du ? fmtIso(s.du) : 'Actualité');
      var m = $('#stMedia'); vid = null;
      if (s.video) {
        m.innerHTML = '<video playsinline autoplay src="' + esc(remoteUrl(s.video)) + '"></video>';
        vid = m.querySelector('video');
        vid.addEventListener('loadedmetadata', function () { run(Math.min(60000, (vid.duration || 15) * 1000)); });
        vid.addEventListener('error', function () { run(4000); });
        vid.play().catch(function () {});
      } else if (s.img) {
        m.innerHTML = '<img src="' + esc(remoteUrl(s.img)) + '" alt="">';
        run(6500);
      } else {
        m.innerHTML = '<div class="sttext"><span>' + esc(s.tag || 'Actualité') + '</span><b>' + esc(s.titre || '') + '</b>' + (s.date ? '<small>' + esc(fmtIso(s.date)) + '</small>' : '') + '</div>';
        run(6000);
      }
      $('#stCap').innerHTML = (s.titre && (s.img || s.video) ? '<b>' + esc(s.titre) + '</b>' : '') + (s.texte ? '<p>' + esc(s.texte) + '</p>' : '') +
        (s.lien ? '<a class="btn primary sm" href="' + esc(s.lien) + '"' + (/^https?:/.test(s.lien) ? ' target="_blank" rel="noopener"' : '') + ' id="stGo">Voir plus</a>' : '') +
        sbarHtml('st:' + s.id, (s.titre || 'Mon ECC') + (s.texte ? '\n' + s.texte : '') + '\n\nVu dans Mon ECC : https://monecc.github.io/');
      bindSbars($('#stCap'), function (c) { close(); setTimeout(function () { openComments(c); }, 260); });
      fetchSocial(['st:' + s.id]);
      var g = $('#stGo'); if (g && !/^https?:/.test(s.lien)) g.addEventListener('click', close);
    }
    function next() { if (i < L.length - 1) { i++; show(); } else close(); }
    function prev() { if (i > 0) i--; show(); }
    function close() { clearTimeout(timer); if (vid) vid.pause(); el.classList.add('out'); document.body.classList.remove('stopen'); setTimeout(function () { el.remove(); var r = $('#stsec'); if (r) { r.outerHTML = statutsHtml(); bindStatuts(); } }, 220); }
    function pause(on) {
      if (on === paused) return; paused = on;
      var b = el.querySelectorAll('.stbars b')[i];
      if (on) { clearTimeout(timer); left -= Date.now() - t0; if (b) { var w = getComputedStyle(b).width; b.style.transition = 'none'; b.style.width = w; } if (vid) vid.pause(); }
      else { if (vid) vid.play().catch(function () {}); if (b) { void b.offsetWidth; b.style.transition = 'width ' + left + 'ms linear'; b.style.width = '100%'; } t0 = Date.now(); timer = setTimeout(next, Math.max(300, left)); }
    }
    el.querySelector('.next').addEventListener('click', next);
    el.querySelector('.prev').addEventListener('click', prev);
    $('#stX').addEventListener('click', close);
    var hold = null, sy = 0;
    el.addEventListener('pointerdown', function (e) { sy = e.clientY; hold = setTimeout(function () { pause(true); }, 220); });
    el.addEventListener('pointerup', function (e) { clearTimeout(hold); if (paused) { pause(false); e.stopPropagation(); } if (e.clientY - sy > 90) close(); });
    show();
  }

  // contenu publié depuis l'espace administrateur (script Google), ajouté à contenu.json
  function applySrv(j) {
    REMOTE = REMOTE || {};
    if (j.articles) REMOTE._srvArticles = j.articles;
    if (j.produits) REMOTE._srvProduits = j.produits;
    if (j.flash) REMOTE._srvFlash = j.flash;
    if (j.paroisses) REMOTE._srvParoisses = j.paroisses;
  }
  applySrv(load('srv', {}));
  // v0.0.62 : les nouveautés (chants, flash, publications) arrivent toutes seules : au retour dans l'appli et toutes les 3 minutes
  var lastSrvFetch = 0;
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - lastSrvFetch > 45000) fetchServerContent(); });
  setInterval(function () { if (!document.hidden) fetchServerContent(); }, 180000);
  function fetchServerContent() {
    if (!SYNC_URL || navigator.onLine === false) return;
    lastSrvFetch = Date.now();
    fetch(SYNC_URL + (SYNC_URL.indexOf('?') >= 0 ? '&' : '?') + 'action=contenu', { redirect: 'follow' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) return;
      REMOTE = REMOTE || {};
      var base = load('remote', {}) || {};
      REMOTE._srvStatuts = j.statuts || []; REMOTE._srvMusique = j.musique || []; REMOTE._srvPosts = j.publications || []; save('srvPosts', REMOTE._srvPosts); save('srvMus', REMOTE._srvMusique);
      REMOTE.statuts = (base.statuts || []).concat(REMOTE._srvStatuts);
      REMOTE.musique = (REMOTE._srvMusique).concat(base.musique || []);
      applySrv(j); save('srv', { articles: j.articles || [], produits: j.produits || [], flash: j.flash || [], paroisses: j.paroisses || [] });
      var hh = (location.hash || '').replace(/^#\/?/, '');
      if (hh === 'actualites' || hh === 'boutique' || hh === 'flash' || hh === 'communaute' || hh === 'musique' || /^(article|produit|musique)-/.test(hh)) route();
      else if (!hh || hh === 'accueil') { var mb2 = $('#musBox'); if (mb2) { mb2.outerHTML = musicBandHtml(); startMusBanner(); } var bx2 = $('#annonces'); if (bx2) { bx2.outerHTML = bannerHtml(); startBanner(); } var sb2 = $('#shopBan'); if (sb2) { sb2.outerHTML = shopHomeHtml(); startShopBanner(); } var pb2 = $('#parBox'); if (pb2) pb2.outerHTML = parBoxHtml(); var nb2 = document.querySelector('.newsbar'); if (nb2) nb2.outerHTML = newsBarHtml(); }
      updateBell();
      var r = $('#stsec'); if (r) { r.outerHTML = statutsHtml(); bindStatuts(); }
    }).catch(function () {});
  }


  // ---------- v0.0.26 : Actualités (articles façon page web), fiches boutique ----------
  var seenArt = load('seenArt', []);
  var ART_CATS = ['Communiqué', 'National', 'Diocèse', 'Paroisse', 'Fête', 'Jeunesse', 'Événement', 'Autre'];
  var artCat = 'tout';
  function cssUrl(u) { return "url('" + remoteUrl(u).replace(/'/g, '%27').replace(/"/g, '%22').replace(/\)/g, '%29') + "')"; }
  function fmtIsoY(s) { var d = isoDate(s); return d ? d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear() : s; }
  // v0.0.39 : actualités de Mon ECC intégrées à l'application (visibles même sans Internet)
  var ACTUS_ECC = [
    { id: 'ecc-stores', vis: 'stores', une: '2027-06-30', cat: 'Mon ECC', date: '2026-12-27', cover: 'img/actu-stores.webp',
      titre: 'Mon ECC arrive sur l’App Store et Google Play', resume: 'Bientôt, installe Mon ECC en un geste sur iPhone et Android.',
      texte: 'Bonne nouvelle : **Mon ECC sera bientôt disponible sur l’App Store et sur Google Play.**\n\nTu pourras installer l’application en un seul geste depuis la boutique de ton téléphone, et les mises à jour se feront toutes seules.\n\n## Sur quels téléphones ?\n- **iPhone et iPad** : sur l’App Store.\n- **Android** (Samsung, Tecno, Itel, Infinix…) : sur Google Play.\n\n## En attendant\n- **Android** : télécharge l’application sur https://monecc.github.io/telecharger.html\n- **iPhone** : ouvre https://monecc.github.io dans Safari, puis touche Partager et « Sur l’écran d’accueil ».\n\nLa cloche 🔔 te préviendra dès que Mon ECC sera en ligne sur les boutiques. Partage la nouvelle autour de toi !' },
    { id: 'ecc-site', vis: 'site', une: '2027-06-30', cat: 'Mon ECC', date: '2026-12-26', cover: 'img/actu-site.webp',
      titre: 'Mon ECC a son site web', resume: 'Cantiques, Bible et programme sur ordinateur, sans rien installer.',
      texte: 'Mon ECC est aussi un **site web** : https://monecc.github.io\n\nSans rien installer, tu y retrouves les cantiques, la Bible, le programme des cultes, l’agenda et les actualités de l’Église, sur ordinateur, tablette ou téléphone.\n\n## Ce que tu peux faire sur le site\n- Chercher un cantique par son numéro ou ses paroles.\n- Lire les textes du jour et le programme de l’année.\n- Télécharger l’application Android.\n\nLe site et l’application sont mis à jour en même temps.' },
    { id: 'ecc-tiktok', vis: 'tiktok', une: '2027-06-30', cat: 'Mon ECC', date: '2026-12-25', cover: 'img/actu-tiktok.webp',
      titre: 'Suis Mon ECC sur TikTok', resume: 'Nouveautés et cantiques en vidéo sur @monecc.tg.',
      texte: 'Mon ECC est sur **TikTok** : https://www.tiktok.com/@monecc.tg\n\nAbonne-toi pour voir les nouveautés de l’application, des cantiques en vidéo et la vie de l’Église.\n\nMon ECC est aussi sur **YouTube** : https://www.youtube.com/@MoneccOfficiel (tutoriels d’installation sur Android et iPhone), et sur **Facebook** : https://www.facebook.com/@moneccworld' }
  ];
  function allArticles() {
    // v0.0.60.3 : un exemple modifié par l'admin (même identifiant) remplace l'original ; sans titre = exemple retiré
    var srv = srvArts(), off = {};
    srv.forEach(function (x) { if (x && x.id && !x.titre) off[x.id] = 1; });
    var a = srv.concat((REMOTE && REMOTE.articles) || []).concat(ACTUS_ECC), seen = {};
    return a.filter(function (x) { if (!x || !x.id || off[x.id] || !x.titre || x.masque || seen[x.id]) return false; seen[x.id] = 1; return true; })
      .sort(function (x, y) { return String(y.date || '').localeCompare(String(x.date || '')); });
  }
  function srvArts() { return ((REMOTE && REMOTE._srvArticles) || []).map(function (x) { return x && /^srv-ex-/.test(x.id) ? Object.assign({}, x, { id: x.id.slice(7) }) : x; }); }
  function siteArts() { var a = ((REMOTE && REMOTE.articles) || []).concat(ACTUS_ECC), seen = {}; return a.filter(function (x) { if (!x || !x.id || !x.titre || seen[x.id]) return false; seen[x.id] = 1; return true; }); }
  function artById(id) { return allArticles().filter(function (x) { return String(x.id) === id; })[0]; }
  function artCover(a) { return a.cover || (a.photos && a.photos[0]) || ''; }
  function artExcerpt(a, n) {
    if (a.resume && n <= 150) return a.resume;
    var t = String(a.texte || '').replace(/\[photo\s*\d+\]/gi, ' ').replace(/^#+\s*/gm, '').replace(/^[-•]\s*/gm, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t;
  }
  function docExt(d) { var m = String(d.nom || d.url || '').toLowerCase().match(/\.([a-z0-9]{2,4})(?:$|\?)/); var e = m ? m[1] : 'fichier'; return /^(jpe?g|png|webp|gif)$/.test(e) ? 'img' : e; }
  function fmtSize(n) { n = +n || 0; return !n ? '' : n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' Ko' : (n / 1048576).toFixed(1).replace('.', ',') + ' Mo'; }
  function artMeta(a, isNew) {
    return '<span class="ameta">' + (a.cat ? '<span class="chip">' + esc(a.cat) + '</span>' : '') + (isNew ? '<span class="chip hot">Nouveau</span>' : '') +
      '<i>' + esc(a.date ? fmtIsoY(a.date) : '') + '</i>' + ((a.docs || []).length ? '<i class="dochint">📎 ' + a.docs.length + ' document' + (a.docs.length > 1 ? 's' : '') + '</i>' : '') + '</span>';
  }
  function artThumb(a) { var c = artCover(a); return c ? '<span class="aimg" style="background-image:' + esc(cssUrl(c)) + '"></span>' : '<span class="aimg none">📰</span>'; }
  function artRow(a) {
    return '<a class="card artrow" href="#article-' + esc(a.id) + '">' + artThumb(a) + '<span class="abody">' + artMeta(a, seenArt.indexOf(a.id) < 0) + '<b>' + esc(a.titre) + '</b><small>' + esc(artExcerpt(a, 90)) + '</small></span></a>';
  }
  function viewArticles() {
    setTab('home');
    setTop('Actualités', 'Vie de l’Église, communiqués, documents', { back: true });
    var all = allArticles();
    var cats = ART_CATS.filter(function (c) { return all.some(function (a) { return a.cat === c; }); });
    if (artCat !== 'tout' && cats.indexOf(artCat) < 0) artCat = 'tout';
    var list = all.filter(function (a) { return artCat === 'tout' || a.cat === artCat; });
    var html = cats.length > 1 ? '<div class="shopcats">' + ['tout'].concat(cats).map(function (c) { return '<button data-c="' + esc(c) + '" class="' + (artCat === c ? 'on' : '') + '">' + (c === 'tout' ? 'Tout' : esc(c)) + '</button>'; }).join('') + '</div>' : '';
    if (!list.length) html += '<div class="empty"><div class="ico">📰</div><b>Les actualités arrivent bientôt</b>Communiqués, nouvelles des diocèses et des paroisses, documents à télécharger : tout sera publié ici, et la cloche 🔔 te préviendra.</div>';
    list.forEach(function (a, i) {
      if (i) { html += artRow(a); return; }
      html += '<a class="card artfeat" href="#article-' + esc(a.id) + '">' + artThumb(a) + '<span class="abody">' + artMeta(a, seenArt.indexOf(a.id) < 0) +
        '<b>' + esc(a.titre) + '</b><small>' + esc(artExcerpt(a, 150)) + '</small><span class="aread">Lire l’article ›</span></span></a>';
    });
    html += '<a class="progline" href="#flash"><svg viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg><span>Flash info : annonces courtes, cultes et fêtes à venir</span>' + I.chev + '</a>';
    view.innerHTML = html;
    $$('.shopcats button', view).forEach(function (b) { b.addEventListener('click', function () { artCat = b.getAttribute('data-c'); viewArticles(); }); });
  }
  function artBody(a) {
    var photos = a.photos || [], used = {}, out = '', para = [], list = [];
    function inl(x) { return esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>'); }
    function fp() { if (para.length) { out += '<p>' + para.map(inl).join('<br>') + '</p>'; para = []; } }
    function fl() { if (list.length) { out += '<ul>' + list.map(function (x) { return '<li>' + inl(x) + '</li>'; }).join('') + '</ul>'; list = []; } }
    String(a.texte || '').replace(/\r/g, '').split('\n').forEach(function (l) {
      var t = l.trim(), m;
      if (!t) { fp(); fl(); return; }
      if ((m = t.match(/^\[photo\s*(\d+)\]$/i))) { fp(); fl(); var k = +m[1] - 1, p = photos[k]; if (p) { used[k] = 1; out += '<figure><img src="' + esc(remoteUrl(p)) + '" alt="" loading="lazy"></figure>'; } return; }
      if (/^#+\s+/.test(t)) { fp(); fl(); out += '<h3>' + inl(t.replace(/^#+\s+/, '')) + '</h3>'; return; }
      if (/^[-•]\s+/.test(t)) { fp(); list.push(t.replace(/^[-•]\s+/, '')); return; }
      fl(); para.push(t);
    });
    fp(); fl();
    var rest = photos.filter(function (p, i) { return !used[i] && p !== a.cover; });
    if (rest.length) out += '<div class="artgal' + (rest.length === 1 ? ' one' : '') + '">' + rest.map(function (p) { return '<img src="' + esc(remoteUrl(p)) + '" alt="" loading="lazy">'; }).join('') + '</div>';
    return out;
  }
  function viewArticle(id) {
    setTab('home');
    var a = artById(id);
    if (!a) {
      setTop('Actualités', '', { back: true });
      view.innerHTML = '<div class="empty"><div class="ico">📰</div><b>Article introuvable</b>Il a peut-être été retiré. Vérifie ta connexion Internet pour voir les dernières actualités.</div><div class="two-btn"><a class="btn primary" href="#actualites">Toutes les actualités</a></div>';
      return;
    }
    if (seenArt.indexOf(a.id) < 0) { seenArt.push(a.id); if (seenArt.length > 300) seenArt = seenArt.slice(-300); save('seenArt', seenArt); }
    setTop(a.cat || 'Actualité', a.date ? fmtIsoY(a.date) : 'Mon ECC', { back: true });
    var c = a.cover || '', docs = a.docs || [];
    var link = 'https://monecc.github.io/#article-' + encodeURIComponent(a.id);
    var share = a.titre + '\n\n' + artExcerpt(a, 160) + '\n\nÀ lire dans Mon ECC : ' + link;
    var html = (c ? '<div class="arthero"><img src="' + esc(remoteUrl(c)) + '" alt=""></div>' : '') +
      '<article class="artpage">' + artMeta(a, false) + '<h1>' + esc(a.titre) + '</h1>' + artBody(a) + '</article>';
    if (docs.length) html += '<h2 class="section">Documents à télécharger</h2>' + docs.map(function (d) {
      var e = docExt(d);
      return '<a class="card docrow" href="' + esc(remoteUrl(d.url)) + '" target="_blank" rel="noopener" download><span class="dext ' + esc(e) + '">' + esc(e === 'img' ? 'IMG' : e.toUpperCase()) + '</span><span class="dtx"><b>' + esc(d.nom || 'Document') + '</b><small>' + (d.taille ? fmtSize(d.taille) + ' · ' : '') + 'Toucher pour télécharger</small></span><span class="dl">⬇</span></a>';
    }).join('');
    html += sbarHtml('art:' + a.id, share);
    html += '<div class="two-btn artshare"><a class="btn primary wa" href="https://wa.me/?text=' + encodeURIComponent(share) + '" target="_blank" rel="noopener">Partager sur WhatsApp</a>' + (navigator.share ? '<button class="btn ghost" id="artShare">Partager…</button>' : '') + '</div>';
    var more = allArticles().filter(function (x) { return x.id !== a.id; }).slice(0, 3);
    if (more.length) html += '<h2 class="section">À lire aussi</h2>' + more.map(artRow).join('');
    html += '<a class="progline" href="#actualites" style="margin-top:12px"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="14" height="15" rx="2"/><path d="M17 9h3v9a2 2 0 0 1-2 2M7 9h6M7 13h6M7 16h4"/></svg><span>Toutes les actualités</span>' + I.chev + '</a>';
    view.innerHTML = html;
    var sb = $('#artShare'); if (sb) sb.addEventListener('click', function () { navigator.share({ title: a.titre, text: artExcerpt(a, 160), url: link }).catch(function () {}); });
    bindSbars(view); fetchSocial(['art:' + a.id]);
  }
  function catOf(k) { return SHOP_CATS.filter(function (c) { return c[0] === k; })[0] || ['autres', 'Article', '🛍']; }
  function allProduits() {
    var S = (REMOTE && REMOTE.boutique) || {}, seen = {}, srv = (REMOTE && REMOTE._srvProduits) || [], sid = {};
    srv.forEach(function (p) { if (p && p.id) sid[String(p.id).replace(/^srv-/, '')] = 1; });
    // un article du site modifié par l'administrateur (même identifiant) remplace l'original
    return srv.concat((S.produits || []).filter(function (p) { return !(p && p.id && sid[p.id]); })).map(function (p, i) { return p && !p.id ? Object.assign({ id: 'p' + i }, p) : p; })
      .filter(function (p) { if (!p || !p.nom || p.masque || seen[p.id]) return false; seen[p.id] = 1; return true; });
  }
  function prodPhotos(p) { return (p.photos && p.photos.length) ? p.photos : (p.photo ? [p.photo] : []); }
  function telShow(t) { t = String(t || '').trim(); var d = t.replace(/\D/g, ''); return !d ? '' : (t.charAt(0) === '+' ? t : '+' + d); }
  function viewProduit(id) {
    setTab('menu');
    var p = allProduits().filter(function (x) { return String(x.id) === id; })[0];
    if (!p) { setTop('Boutique', '', { back: true }); view.innerHTML = '<div class="empty"><div class="ico">🛍</div><b>Article introuvable</b>Il a peut-être été vendu ou retiré.</div><div class="two-btn"><a class="btn primary" href="#boutique">Voir la boutique</a></div>'; return; }
    var cat = catOf(p.cat), ph = prodPhotos(p), tel = String(p.whatsapp || '').replace(/\D/g, '');
    setTop('Boutique', cat[2] + ' ' + cat[1], { back: true });
    var wa = tel ? 'https://wa.me/' + tel + '?text=' + encodeURIComponent('Bonjour, je vous contacte depuis Mon ECC pour l’article « ' + p.nom + ' »' + (p.prix ? ' (' + p.prix + ')' : '') + '.') : '';
    var html = ph.length ? '<div class="pgal" id="pgal">' + ph.map(function (u) { return '<img src="' + esc(remoteUrl(u)) + '" alt="">'; }).join('') + '</div>' + (ph.length > 1 ? '<div class="pdots" id="pdots">' + ph.map(function (u, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '')
      : '<div class="pgal"><div class="noimg big">' + cat[2] + '</div></div>';
    html += '<div class="card page prodpage"><span class="chip">' + esc(cat[1]) + '</span><h1>' + esc(p.nom) + '</h1>' + (p.prix ? '<div class="price big">' + esc(p.prix) + '</div>' : '') +
      (p.desc ? '<p>' + esc(p.desc).replace(/\n/g, '<br>') + '</p>' : '') + '</div>';
    html += '<h2 class="section">Le vendeur</h2><div class="card seller"><span class="sav">' + esc((p.vendeur || '?').trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(p.vendeur || 'Vendeur') + '</b>' +
      '<small>' + esc([p.paroisse, p.ville].filter(Boolean).join(' · ')) + '</small>' + (wa ? '<a class="tel" href="' + wa + '" target="_blank" rel="noopener">📞 ' + esc(telShow(p.whatsapp)) + '</a>' : '') + '</div></div>';
    if (wa) html += '<a class="btn primary wa big" href="' + wa + '" target="_blank" rel="noopener">Contacter le vendeur sur WhatsApp</a>';
    html += '<p class="muted" style="font-size:12px;margin-top:12px">Article vérifié par Mon ECC. La commande, le paiement et la livraison se font directement avec le vendeur.</p>';
    view.innerHTML = html;
    var g = $('#pgal'), dots = $('#pdots');
    if (g && dots) g.addEventListener('scroll', function () { var k = Math.round(g.scrollLeft / g.clientWidth); $$('i', dots).forEach(function (d, i) { d.classList.toggle('on', i === k); }); }, { passive: true });
  }
  // vitrine de la boutique sur l'accueil (sous Flash info)
  function shopHomeHtml() {
    var L = allProduits().slice(0, 8);
    var BAG = '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/></svg>';
    if (!L.length) return '<a class="card shopcta" href="#boutique"><span class="sbi">' + BAG + '</span><span><b>Boutique des fidèles</b><small>Articles d’église vendus par des fidèles, contact par WhatsApp</small></span>' + I.chev + '</a>';
    // bandeau qui défile, comme la bande d'annonces ; un appui ouvre toute la boutique
    return '<div class="annonces shopban" id="shopBan">' + L.map(function (p, i) {
      var ph = prodPhotos(p)[0], cat = catOf(p.cat);
      return '<a class="annonce shopslide' + (i === 0 ? ' on' : '') + '" href="#boutique">' +
        (ph ? '<img class="simg" src="' + esc(remoteUrl(ph)) + '" alt="" loading="lazy">' : '<span class="simg noimg">' + cat[2] + '</span>') +
        '<span class="ak">🛍 Boutique · ' + esc(cat[1]) + '</span><b>' + esc(p.nom) + '</b><small><span class="sprice">' + esc(p.prix || '') + '</span>' + (p.ville ? ' · ' + esc(p.ville) : '') + '</small><span class="sgo">Voir toute la boutique ›</span></a>';
    }).join('') + (L.length > 1 ? '<div class="adots">' + L.map(function (p, i) { return '<i class="' + (i === 0 ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '') + '</div>';
  }
  var shopTimer = null;
  function startShopBanner() {
    clearInterval(shopTimer); clearTimeout(shopTimer);
    var box = $('#shopBan'); if (!box) return;
    var items = $$('.annonce', box), dots = $$('.adots i', box), k = 0;
    if (items.length < 2) return;
    shopTimer = setTimeout(function () {
      shopTimer = setInterval(function () {
        if (!document.body.contains(box)) { clearInterval(shopTimer); return; }
        if (document.hidden) return;
        items[k].classList.remove('on'); dots[k].classList.remove('on');
        k = (k + 1) % items.length;
        items[k].classList.add('on'); dots[k].classList.add('on');
      }, 4500);
    }, 2200);
  }
  function bindHrefCards() {
    $$('[data-href]', view).forEach(function (c) { c.addEventListener('click', function (e) { if (e.target.closest('a')) return; var h = c.getAttribute('data-href'); if (/^https?:/.test(h)) window.open(h, '_blank'); else location.hash = h; }); });
  }
  function discRowHtml() {
    var SV = function (p) { return '<svg viewBox="0 0 24 24">' + p + '</svg>'; };
    var L = [
      ['#livrets', '#7C3AED', SV('<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 18h3"/>'), 'Livrets'],
      ['#quiz', '#16A34A', SV('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/>'), 'Quiz'],
      ['#histoire', '#0EA5A0', SV('<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'), 'Historique'],
      ['#grades', '#E5A800', SV('<circle cx="12" cy="9" r="5"/><path d="M8.5 13l-1.5 8 5-3 5 3-1.5-8"/>'), 'Grades'],
      ['#galerie', '#E11D48', SV('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>'), 'Galerie']
    ];
    return '<div class="discgrid">' + L.map(function (m) { return '<a class="dtile" href="' + m[0] + '"><span class="dti" style="background:' + m[1] + '">' + m[2] + '</span><b>' + m[3] + '</b></a>'; }).join('') + '</div>';
  }


  // ---------- v0.0.31 : J'aime, commentaires et partage (comme sur Facebook) ----------
  var socialCnt = load('socialCnt', {}), myLikes = load('myLikes', {});
  var EMOJIS = ['🙏', '❤️', '🙌', '😊', '👏', '🔥', '✝️', '🕊️', 'Amen'];
  function myPhone() { try { return profile ? fullPhone(profile) : ''; } catch (e) { return ''; } }
  function sbarHtml(cible, share) {
    var c = socialCnt[cible] || {}, on = !!myLikes[cible];
    return '<div class="sbar" data-c="' + esc(cible) + '" data-share="' + esc(share || '') + '">' +
      '<button class="sl' + (on ? ' on' : '') + '" type="button"><span class="ic">' + (on ? '❤️' : '🤍') + '</span>J’aime<b>' + (c.l || '') + '</b></button>' +
      '<button class="sc" type="button"><span class="ic">💬</span>Commenter<b>' + (c.c || '') + '</b></button>' +
      '<button class="ss" type="button"><span class="ic">↗</span>Partager</button></div>';
  }
  function bindSbars(root, onComment) {
    $$('.sbar', root || view).forEach(function (bar) {
      if (bar._bound) return; bar._bound = 1;
      var cible = bar.getAttribute('data-c');
      bar.querySelector('.sl').addEventListener('click', function (e) { e.stopPropagation(); toggleLike(cible); });
      bar.querySelector('.sc').addEventListener('click', function (e) { e.stopPropagation(); if (onComment) onComment(cible); else openComments(cible); });
      bar.querySelector('.ss').addEventListener('click', function (e) { e.stopPropagation(); shareText(bar.getAttribute('data-share') || 'Mon ECC'); });
    });
  }
  function paintSbars(cible) {
    $$('.sbar').forEach(function (bar) {
      var k = bar.getAttribute('data-c'); if (cible && k !== cible) return;
      var c = socialCnt[k] || {}, on = !!myLikes[k], l = bar.querySelector('.sl');
      l.classList.toggle('on', on); l.querySelector('.ic').textContent = on ? '❤️' : '🤍'; l.querySelector('b').textContent = c.l || '';
      bar.querySelector('.sc b').textContent = c.c || '';
    });
    $$('.fbcount').forEach(function (el) {
      var k = el.getAttribute('data-c'); if (cible && k !== cible) return;
      var c = socialCnt[k] || {};
      el.innerHTML = (c.l ? '<span>❤️ ' + c.l + '</span>' : '<span></span>') + (c.c ? '<span>' + c.c + ' commentaire' + (c.c > 1 ? 's' : '') + '</span>' : '');
      el.hidden = !c.l && !c.c;
      var lc = el.parentNode.querySelector('.fblc');
      if (lc) lc.innerHTML = (c.lc || []).map(function (x) { return '<div class="fbc"><b>' + esc(x.nom) + '</b> ' + esc(x.texte) + '</div>'; }).join('') + (c.c > 2 ? '<button class="fbmore" type="button" data-cm="' + esc(k) + '">Voir les ' + c.c + ' commentaires</button>' : '');
    });
    $$('.fbmore').forEach(function (b) { if (b._b) return; b._b = 1; b.addEventListener('click', function () { openComments(b.getAttribute('data-cm')); }); });
  }
  // v0.0.56 : chaque publication vue compte une fois par téléphone
  var seenV = load('seenV', {});
  function markSeen(cibles) {
    var nw = cibles.filter(function (k) { return k && !seenV[k]; }).slice(0, 60);
    if (!nw.length || !SYNC_URL || navigator.onLine === false) return;
    nw.forEach(function (k) { seenV[k] = 1; }); save('seenV', seenV);
    fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ action: 'vue', cibles: nw }), redirect: 'follow' }).catch(function () { nw.forEach(function (k) { delete seenV[k]; }); save('seenV', seenV); });
  }
  function fetchSocial(cibles) {
    markSeen(cibles);
    if (!SYNC_URL || !cibles.length || navigator.onLine === false) return;
    fetch(SYNC_URL + (SYNC_URL.indexOf('?') >= 0 ? '&' : '?') + 'action=social&ids=' + encodeURIComponent(cibles.slice(0, 60).join(',')) + '&phone=' + encodeURIComponent(myPhone()), { redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok || !j.data) return;
        Object.keys(j.data).forEach(function (k) { var d = j.data[k]; socialCnt[k] = { l: d.l || 0, c: d.c || 0, lc: d.lc || [] }; if (d.me) myLikes[k] = 1; else if (d.me === false) delete myLikes[k]; });
        save('socialCnt', socialCnt); save('myLikes', myLikes); paintSbars();
      }).catch(function () {});
  }
  function toggleLike(cible) {
    if (!SYNC_URL || navigator.onLine === false) { toast('Connexion Internet nécessaire'); return; }
    var on = !myLikes[cible], c = socialCnt[cible] = socialCnt[cible] || {};
    if (on) { myLikes[cible] = 1; c.l = (c.l || 0) + 1; } else { delete myLikes[cible]; c.l = Math.max(0, (c.l || 1) - 1); }
    save('myLikes', myLikes); save('socialCnt', socialCnt); paintSbars(cible);
    fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ action: 'like', cible: cible, phone: myPhone(), on: on }), redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok && j.likes != null) { c.l = j.likes; save('socialCnt', socialCnt); paintSbars(cible); } }).catch(function () {});
  }
  function cmWhen(s) { var d = new Date(s); if (isNaN(d)) return ''; return d.getDate() + ' ' + MOIS[d.getMonth()].slice(0, 4) + '. ' + pad(d.getHours()) + 'h' + pad(d.getMinutes()); }
  function openComments(cible) {
    var adm = ADMIN_BUILD ? (load('admin', {}) || {}).code : '';
    openSheet('<div class="cmts"><b style="font-size:17px">Commentaires</b><div id="cmList" class="cmlist"><p class="muted">Chargement…</p></div>' +
      '<div class="emrow">' + EMOJIS.map(function (e) { return '<button type="button" data-em="' + e + '">' + e + '</button>'; }).join('') + '</div>' +
      '<div class="cmform"><textarea id="cmTx" rows="2" maxlength="500" placeholder="Écris un commentaire… Les émojis de ton clavier marchent aussi."></textarea><button class="btn primary" id="cmGo" type="button">Publier</button></div>' +
      '<p class="muted" style="font-size:11.5px;margin-top:6px">Ton nom et ta paroisse s’affichent avec ton commentaire. Reste respectueux : un commentaire déplacé est retiré.</p></div>');
    var box = $('#sheetBody'), tx = $('#cmTx');
    $$('[data-em]', box).forEach(function (b) {
      b.addEventListener('click', function () { var e = b.getAttribute('data-em'), a = tx.selectionStart || tx.value.length; tx.value = tx.value.slice(0, a) + e + ' ' + tx.value.slice(a); tx.focus(); tx.selectionStart = tx.selectionEnd = a + e.length + 1; });
    });
    function paint(list) {
      var c = socialCnt[cible] = socialCnt[cible] || {}; c.c = list.length; save('socialCnt', socialCnt); paintSbars(cible);
      $('#cmList').innerHTML = list.length ? list.map(function (m) {
        return '<div class="cm"><span class="cav">' + esc(String(m.nom || '?').trim().charAt(0).toUpperCase()) + '</span><div class="cmb"><b>' + esc(m.nom || 'Fidèle') + '</b><small>' + esc([m.paroisse, cmWhen(m.date)].filter(Boolean).join(' · ')) + '</small><p>' + esc(m.texte).replace(/\n/g, '<br>') + '</p>' +
          (adm ? '<button class="cmdel" data-del="' + esc(m.id) + '" type="button">Retirer</button>' : '') + '</div></div>';
      }).join('') : '<p class="muted">Aucun commentaire pour l’instant. Sois le premier !</p>';
      $$('#cmList [data-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!confirm('Retirer ce commentaire pour tout le monde ?')) return;
          fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ action: 'adminDelete', adminCode: adm, type: 'commentaire', id: b.getAttribute('data-del') }), redirect: 'follow' })
            .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { toast('Commentaire retiré'); reload(); } else toast('Impossible de retirer'); }).catch(function () { toast('Pas de connexion Internet'); });
        });
      });
    }
    function reload() {
      if (!SYNC_URL || navigator.onLine === false) { $('#cmList').innerHTML = '<p class="muted">Connexion Internet nécessaire pour voir les commentaires.</p>'; return; }
      fetch(SYNC_URL + (SYNC_URL.indexOf('?') >= 0 ? '&' : '?') + 'action=comments&id=' + encodeURIComponent(cible), { redirect: 'follow' })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) paint(j.comments || []); else $('#cmList').innerHTML = '<p class="muted">Les commentaires seront ouverts très bientôt : le serveur de Mon ECC est en cours de mise à jour.</p>'; })
        .catch(function () { $('#cmList').innerHTML = '<p class="muted">Pas de connexion Internet.</p>'; });
    }
    reload();
    $('#cmGo').addEventListener('click', function () {
      var t = tx.value.trim(); if (!t) { toast('Écris ton commentaire'); return; }
      if (!SYNC_URL || navigator.onLine === false) { toast('Connexion Internet nécessaire'); return; }
      var btn = $('#cmGo'); btn.disabled = true; btn.textContent = '…';
      fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ action: 'comment', cible: cible, phone: myPhone(), nom: (profile && profile.nom) || '', paroisse: (profile && profile.paroisse) || '', texte: t }), redirect: 'follow' })
        .then(function (r) { return r.json(); }).then(function (j) {
          btn.disabled = false; btn.textContent = 'Publier';
          if (j && j.ok) { tx.value = ''; reload(); }
          else toast(j && j.error === 'limite' ? 'Tu as beaucoup commenté aujourd’hui, réessaie demain' : 'Les commentaires seront ouverts très bientôt (serveur en cours de mise à jour)');
        }).catch(function () { btn.disabled = false; btn.textContent = 'Publier'; toast('Pas de connexion Internet'); });
    });
  }
  // fil de la communauté : articles et statuts, avec J'aime, commentaires et partage
  function ago(d) {
    if (!d) return '';
    var t = isoToday(), n = Math.round((isoDate(t) - isoDate(String(d).slice(0, 10))) / 86400000);
    return n <= 0 ? 'Aujourd’hui' : n === 1 ? 'Hier' : n < 7 ? 'Il y a ' + n + ' jours' : fmtIsoY(String(d).slice(0, 10));
  }
  function viewCommunaute() {
    setTab('menu');
    setTop('Communauté', 'Aime, commente et partage', { back: true });
    var t = isoToday();
    var posts = allArticles().map(function (a) { return { k: 'art:' + a.id, date: a.date || '', cat: a.cat || 'Actualité', titre: a.titre, texte: artExcerpt(a, 220), img: artCover(a), go: '#article-' + a.id, share: a.titre + '\n\nÀ lire dans Mon ECC : https://monecc.github.io/#article-' + encodeURIComponent(a.id) }; });
    ((REMOTE && REMOTE.statuts) || []).filter(function (x) { return x && x.id && (x.titre || x.texte || x.img) && (!x.au || x.au >= t); }).forEach(function (x) {
      posts.push({ k: 'st:' + x.id, date: x.du || '', cat: 'Statut', titre: x.titre || '', texte: x.texte || '', img: x.img || '', go: '', share: (x.titre || 'Mon ECC') + (x.texte ? '\n' + x.texte : '') + '\n\nVu dans Mon ECC : https://monecc.github.io/' });
    });
    ((REMOTE && REMOTE._srvPosts) || load('srvPosts', [])).forEach(function (x) {
      if (!x || !x.id) return;
      var d = String(x.date || '').slice(0, 10);
      posts.push({ k: 'pub:' + x.id, date: d, cat: x.paroisse || 'Fidèle', titre: '', texte: x.texte || '', img: x.img || '', go: '', author: x.nom || 'Fidèle', share: (x.nom || 'Un fidèle') + ' sur Mon ECC :\n' + (x.texte || '') + '\n\nhttps://monecc.github.io/' });
    });
    posts.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    view.innerHTML = '<div class="card comhead"><b>Le fil de la communauté</b><small>Les nouvelles de l’Église et des fidèles : publie, aime, commente et partage.</small></div>' +
      '<form class="card composer fb" id="cmpF"><div class="cmprow"><span class="pav">' + esc(((profile && profile.nom) || '?').trim().charAt(0).toUpperCase()) + '</span><textarea id="cmpT" rows="1" maxlength="1500" placeholder="' + esc('Quoi de neuf' + (profile && profile.nom ? ', ' + profile.nom.trim().split(/\s+/)[0] : '') + ' ?') + '"></textarea></div>' +
      '<div id="cmpPrev"></div><div class="cmpbar"><label class="cmpph">📷 Photo<input id="cmpI" type="file" accept="image/*" hidden></label><button class="btn primary sm" type="submit">Publier</button></div></form>' +
      (posts.length ? posts.map(function (p) {
        return '<div class="card post fbpost"><div class="phead">' + (p.author ? '<span class="pav">' + esc(p.author.trim().charAt(0).toUpperCase()) + '</span>' : '<img src="logo.png" alt="">') + '<span><b>' + esc(p.author || 'Mon ECC') + '</b><small>' + esc([p.cat, ago(p.date)].filter(Boolean).join(' · ')) + '</small></span></div>' +
          (p.go ? '<a class="pbody" href="' + p.go + '">' : '<div class="pbody">') + (p.titre ? '<b>' + esc(p.titre) + '</b>' : '') + (p.texte ? '<p>' + esc(p.texte) + '</p>' : '') +
          (p.img ? '<img class="pimg" src="' + esc(remoteUrl(p.img)) + '" alt="" loading="lazy">' : '') + (p.go ? '<span class="aread">Lire la suite ›</span></a>' : '</div>') + '<div class="fbcount" data-c="' + esc(p.k) + '" hidden></div>' + sbarHtml(p.k, p.share) + '<div class="fblc"></div></div>';
      }).join('') : '<div class="empty"><div class="ico">💬</div><b>Le fil arrive bientôt</b>Les articles et les statuts de l’Église apparaîtront ici. Tu pourras les aimer, les commenter et les partager.</div>') +
      '<div class="stack" style="margin-top:14px"><button class="btn ghost" id="shareApp">Inviter des fidèles à installer Mon ECC</button></div>';
    bindSbars(view);
    fetchSocial(posts.map(function (p) { return p.k; }));
    var cimg = null;
    $('#cmpI').addEventListener('change', function () { var f = this.files[0]; cimg = null; if (!f) return; compressImage(f, function (u) { cimg = u; $('#cmpPrev').innerHTML = u ? '<img class="aprev" src="' + u + '">' : ''; }); });
    $('#cmpF').addEventListener('submit', function (e) {
      e.preventDefault();
      var t = $('#cmpT').value.trim(), btn = $('#cmpF button[type=submit]');
      if (!t && !cimg) { toast('Écris un message ou ajoute une photo'); return; }
      if (!SYNC_URL || !myPhone()) { toast('Termine ton inscription pour publier'); return; }
      btn.disabled = true; btn.textContent = 'Envoi…';
      fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ action: 'memberPost', phone: myPhone(), nom: profile.nom || '', paroisse: profile.paroisse || '', texte: t, media: cimg || '' }), redirect: 'follow' })
        .then(function (r) { return r.json(); }).then(function (j) {
          btn.disabled = false; btn.textContent = 'Publier';
          if (j && j.ok) { toast('Publié ! Merci 🙏'); $('#cmpT').value = ''; $('#cmpPrev').innerHTML = ''; cimg = null; fetchServerContent(); }
          else toast(j && j.error === 'limite' ? 'Tu as beaucoup publié aujourd’hui : réessaie plus tard' : j && j.error === 'membre' ? 'Termine ton inscription pour publier' : 'Publication impossible pour le moment');
        }).catch(function () { btn.disabled = false; btn.textContent = 'Publier'; toast('Pas de connexion Internet'); });
    });
    $('#shareApp').addEventListener('click', function () { shareText('Rejoins-moi sur Mon ECC : cantiques en 5 langues, Bible et vie de l’Église. Télécharge-la ici : https://monecc.github.io/telecharger.html'); });
  }

  // ================= ROUTEUR =================
  function route() {
    closeSheet(); closeDrawer();
    swipeHandler = null;
    clearInterval(liveTimer);
    var hsh = (location.hash || '').replace(/^#\/?/, '');
    var m;
    document.body.classList.toggle('onboarding', !profile);
    document.body.classList.toggle('is-home', !!profile && (!hsh || hsh === 'accueil'));
    if (!profile) { viewInscription(false); window.scrollTo(0, 0); animateView(); return; }
    // v0.0.53 : les informations obligatoires manquantes sont demandées avant d'accéder à l'appli
    if (profileIncomplete()) { document.body.classList.add('onboarding'); viewInscription(false, { complete: true }); window.scrollTo(0, 0); animateView(); return; }
    if ((m = hsh.match(/^h-(.+)$/))) viewHymn(decodeURIComponent(m[1]));
    else if ((m = hsh.match(/^livre-(ewe|fr|goun|yo|en)$/))) viewBook(m[1]);
    else if ((m = hsh.match(/^theme-(.+)$/))) viewTheme(m[1]);
    else if ((m = hsh.match(/^bible-(\d+)-(\d+)(?:-(\d+))?$/))) viewChapter(+m[1], +m[2], m[3] ? +m[3] : null);
    else if ((m = hsh.match(/^bible-(\d+)$/))) viewBibleBook(+m[1]);
    else if ((m = hsh.match(/^note-(.+)$/))) viewNote(m[1]);
    else if ((m = hsh.match(/^t2-(\d+)$/))) viewT2Hymn(+m[1]);
    else if ((m = hsh.match(/^bv-([a-z]+)$/))) viewBibleVersion(m[1]);
    else if ((m = hsh.match(/^livret-(.+)$/))) viewLivret(m[1]);
    else if ((m = hsh.match(/^oc-(.+)$/))) viewOrdreChap(m[1]);
    else if (hsh === 'goun') viewGounTomes();
    else if (hsh === 'polices') viewPolices();
    else if (hsh === 'notifications') viewNotifications();
    else if (hsh === 'recents') viewRecents();
    else if (hsh === 'sauvegarde') viewSauvegarde();
    else if (hsh === 'conditions') viewConditions();
    else if (hsh === 'boutique') viewBoutique();
    else if (hsh === 'culte') viewCultes();
    else if (hsh === 'paroisses') viewParoisses();
    else if (hsh === 'successeurs') viewPPF(true);
    else if (hsh === 'versets') viewMarks();
    else if (hsh === 'musique') viewMusique();
    else if ((m = hsh.match(/^musique-(\d+)$/))) viewMusique(+m[1]);
    else if (hsh === 'ma-paroisse') viewMaParoisse();
    else if ((m = hsh.match(/^culte-(\w+)$/))) viewCulte(m[1]);
    else if (hsh === 'tome2') viewTome2();
    else if (hsh === 'recap') viewRecap();
    else if (hsh === 'livrets') viewLivrets();
    else if (hsh === 'decouvrir') viewDecouvrir();
    else if (hsh === 'histoire') viewHistoire();
    else if (hsh === 'equipe') viewEquipe();
    else if (hsh === 'inviter') { inviteFrere(); history.replaceState(null, '', '#menu'); viewMenu(); }
    else if (hsh === 'histoire-eglise') viewHistoireEglise();
    else if (hsh === 'ppf') viewPPF(false);
    else if (hsh === 'grades') viewGrades();
    else if (hsh === 'galerie') viewGalerie();
    else if (hsh === 'actualites') viewArticles();
    else if (hsh === 'flash') viewFlash();
    else if ((m = hsh.match(/^article-(.+)$/))) viewArticle(decodeURIComponent(m[1]));
    else if ((m = hsh.match(/^produit-(.+)$/))) viewProduit(decodeURIComponent(m[1]));
    else if (hsh === 'quiz') viewQuiz();
    else if (hsh === 'themes') viewThemes();
    else if (hsh === 'recueils') viewRecueils();
    else if (hsh === 'cantiques-jour') viewCantiquesJour();
    else if (hsh === 'favoris') viewFavs();
    else if (hsh === 'bible') viewBible();
    else if (hsh === 'agenda') viewAgenda();
    else if (hsh === 'programme') viewProgramme();
    else if (hsh === 'fetes') viewFetes();
    else if (hsh === 'programme-ecc') viewProgrammeEcc();
    else if (hsh === 'textes') viewTextes();
    else if (hsh === 'tb-pn') viewTbPn();
    else if (hsh === 'tb-im') viewTbIm();
    else if (hsh === 'menu') viewMenu();
    else if (hsh === 'soutenir') viewSoutenir();
    else if (hsh === 'apropos') viewApropos();
    else if (hsh === 'aide') viewAide();
    else if (hsh === 'parametres') viewParametres();
    else if (hsh === 'profil') viewInscription(true);
    else if (hsh === 'maj-dispo') { var UPd = updateInfo(); history.replaceState(null, '', '#accueil'); viewHome(); if (UPd) updateSheet(UPd); else toast('Tu as déjà la dernière version ✓'); }
    else if (hsh === 'communaute') viewCommunaute();
    else viewHome();
    if (!/^bible-\d+-\d+-\d+$/.test(hsh)) window.scrollTo(0, 0);
    animateView();
    updateBell();
  }
  // ---------- animations : apparition au défilement ----------
  var RV_SEL = '.card, .pt-day, .rc, .gcard, .step, h2.section, a.section, .gtable tbody tr, .hchip, .cultecard, .row, .lang-btn, .timeline > *';
  var rvObs = null, rvQueue = [], rvFlush = null;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rvShow(list) {
    list.forEach(function (el, i) { el.style.transitionDelay = Math.min(i * 55, 450) + 'ms'; el.classList.add('in'); });
  }
  function setupReveal() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    if (rvObs) rvObs.disconnect();
    rvObs = new IntersectionObserver(function (entries) {
      var vis = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { rvObs.unobserve(e.target); return e.target; });
      rvQueue = rvQueue.concat(vis);
      clearTimeout(rvFlush); rvFlush = setTimeout(function () { rvShow(rvQueue); rvQueue = []; }, 16);
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    var H = window.innerHeight, n = 0, pops = [];
    $$(RV_SEL, view).forEach(function (el) {
      if (n > 260 || el.closest('.lyrics, .scripture, #sheet, .drawer')) return;
      var top = el.getBoundingClientRect().top;
      if (top > H * 0.9) { el.style.animation = 'none'; el.classList.add('rv'); rvObs.observe(el); n++; }
      else if (el.matches('.pt-day, .hchip, .step, .gcard, .rc, .gtable tbody tr, .cultecard')) pops.push(el);
    });
    pops.forEach(function (el, i) { el.classList.add('pop'); el.style.animationDelay = (80 + Math.min(i * 45, 600)) + 'ms'; });
  }
  function countUp(root) {
    if (reduceMotion) return;
    $$('[data-count]', root || view).forEach(function (el) {
      var to = +el.getAttribute('data-count'), t0 = null, dur = 900;
      function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }
      requestAnimationFrame(f);
    });
  }
  function animateView() {
    view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
    setTimeout(function () { setupReveal(); countUp(); }, 0);
  }
  window.addEventListener('hashchange', route);
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    if (mq.addEventListener) mq.addEventListener('change', applySettings);
  }
  resyncReminders();
  setTimeout(retryPending, 1500);
  $('#notifBtn').addEventListener('click', function () { location.hash = '#notifications'; });
  $('#refreshBtn').addEventListener('click', refreshAll);
  // v0.0.24 : économie d'énergie. Les animations sans fin ne jouent que 2 fois
  // (sauf le point « En direct », le texte défilant et les indicateurs de chargement),
  // et tout se met en pause quand l'application n'est pas à l'écran.
  var CALM_KEEP = /^(liveDot|nowPulse|ticker|spin360|shimmer|vpulse)$/;
  function calmAnims() {
    if (!document.getAnimations || document.hidden) return;
    try {
      document.getAnimations().forEach(function (a) {
        var ef = a.effect; if (!ef || !ef.getTiming || !ef.updateTiming) return;
        if (ef.getTiming().iterations !== Infinity) return;
        if (a.animationName && CALM_KEEP.test(a.animationName)) return;
        var d = ef.getTiming().duration; ef.updateTiming({ iterations: (typeof d === 'number' && d > 5000) ? 1 : 2 });
      });
    } catch (e) {}
  }
  setInterval(calmAnims, 8000);
  window.addEventListener('hashchange', function () { setTimeout(calmAnims, 400); });
  document.addEventListener('visibilitychange', function () {
    document.documentElement.classList.toggle('paused', document.hidden);
  });
  route();
  setTimeout(calmAnims, 400);
  hideSplash();
  if (!load('introSeen', false)) showIntro();
  else if (lockOn()) showLock();
  // v0.0.60.5 : outils pour les améliorations envoyées à distance
  window.MonECC = { version: function () { return D.version; }, route: function () { route(); }, toast: function (t) { toast(t); }, share: function (t, ti) { shareText(t, ti); },
    remote: function () { return REMOTE; }, paroisses: function () { return allParoisses(); }, shareParoisse: function (p) { shareParoisse(p); }, refresh: function () { fetchServerContent(); }, admin: ADMIN_BUILD };
  try { applyRemoteCss(); } catch (e) {}
  setTimeout(fetchRemote, 600);
  setTimeout(function () { if (Date.now() - lastSrvFetch > 20000) fetchServerContent(); }, 900); // v0.0.62 : les chants arrivent sans attendre contenu.json
  setTimeout(fetchParInfos, 1500);
  watchWebUpdate();
  window.addEventListener('online', fetchRemote);
})();
