/* Mon ECC — Communauté : message vocal, photos (jusqu'à 10 par publication) et vidéo dans les publications et les commentaires.
   Chargé par contenu.json (mise à jour discrète) et par la page envoyer.html. */
(function () {
  if (window.MonECCMedia) return;
  var API = (window.MONECC_CONFIG || {}).syncUrl || '';
  var MAXB = 50 * 1024 * 1024, CH = 4 * 1024 * 1024, MAXREC = 180, MAXPH = 10;
  var LABEL = { video: '🎬 Vidéo', audio: '🎤 Message vocal', image: '📷 Photo' };

  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(t) { try { window.MonECC.toast(t); } catch (e) { var m = document.getElementById('msg'); if (m) m.textContent = t; } }
  function mb(n) { return (n / 1048576).toFixed(n < 10485760 ? 1 : 0).replace('.', ',') + ' Mo'; }
  function post(o) { return fetch(API, { method: 'POST', body: JSON.stringify(o), redirect: 'follow' }).then(function (r) { return r.json(); }); }
  function b64(blob) {
    return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = ko; r.readAsDataURL(blob); });
  }
  function mimeOf(blob, kind) {
    var m = String(blob.type || '').split(';')[0].toLowerCase();
    if (m) return m;
    return kind === 'video' ? 'video/mp4' : kind === 'audio' ? 'audio/mp4' : 'image/jpeg';
  }
  // envoi par morceaux de 4 Mo ; chaque morceau est réessayé 3 fois
  function upload(blob, kind, phone, prog) {
    var size = blob.size, mime = mimeOf(blob, kind), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), i = 0;
    function part(off) {
      var tries = 0;
      function go() {
        return b64(blob.slice(off, off + CH)).then(function (data) {
          return post({ action: 'memberPost', part: 1, phone: phone, uploadId: id, index: i, offset: off, size: size, mime: mime, kind: kind, data: data });
        }).then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.error) || 'serveur');
          i++; if (prog) prog(Math.min(1, (off + CH) / size));
          if (j.url) return j.url;
          return part(off + CH);
        }, function (e) { if (++tries < 3 && !/membre|type|limite|trop_grand|autorisation/.test(String(e && e.message))) return new Promise(function (r) { setTimeout(r, 1500 * tries); }).then(go); throw e; });
      }
      return go();
    }
    return part(0);
  }
  function photo(file) {
    return new Promise(function (ok, ko) {
      var r = new FileReader();
      r.onload = function () {
        var img = new Image();
        img.onload = function () {
          var z = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.round(img.width * z); c.height = Math.round(img.height * z);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (b) { b ? ok(b) : ko(new Error('image')); }, 'image/jpeg', 0.86);
        };
        img.onerror = function () { ko(new Error('image')); }; img.src = r.result;
      };
      r.onerror = ko; r.readAsDataURL(file);
    });
  }
  function duration(file) {
    return new Promise(function (ok) {
      var v = document.createElement('video'), u = URL.createObjectURL(file), done = false;
      function fin(d) { if (done) return; done = true; URL.revokeObjectURL(u); ok(d); }
      v.preload = 'metadata'; v.muted = true; v.onloadedmetadata = function () { fin(isFinite(v.duration) ? v.duration : 0); }; v.onerror = function () { fin(0); };
      setTimeout(function () { fin(0); }, 8000); v.src = u;
    });
  }
  // vidéo de plus de 50 Mo : convertie sur le téléphone (lecture en temps réel), qualité gardée au mieux
  function canShrink() { return !!(window.MediaRecorder && (HTMLMediaElement.prototype.captureStream || HTMLMediaElement.prototype.mozCaptureStream) && (window.AudioContext || window.webkitAudioContext)); }
  function shrink(file, dur, prog) {
    return new Promise(function (ok, ko) {
      var rate = Math.min(2500000, Math.floor(45 * 1048576 * 8 / dur) - 96000);
      if (rate < 600000) { ko(new Error('longue')); return; }
      var v = document.createElement('video'), u = URL.createObjectURL(file), chunks = [], rec, ac;
      v.src = u; v.playsInline = true; v.setAttribute('playsinline', '');
      v.style.cssText = 'position:fixed;left:-9999px;top:0;width:2px;height:2px';
      document.body.appendChild(v);
      function clean() { try { ac && ac.close(); } catch (e) {} URL.revokeObjectURL(u); if (v.parentNode) v.parentNode.removeChild(v); }
      v.onloadedmetadata = function () {
        try {
          var vs = (v.captureStream || v.mozCaptureStream).call(v), AC = window.AudioContext || window.webkitAudioContext;
          ac = new AC(); var src = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); src.connect(dst);
          var st = new MediaStream(vs.getVideoTracks().concat(dst.stream.getAudioTracks()));
          var types = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'], type = '';
          for (var k = 0; k < types.length; k++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[k])) { type = types[k]; break; }
          rec = new MediaRecorder(st, { mimeType: type || undefined, videoBitsPerSecond: rate, audioBitsPerSecond: 96000 });
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = function () { clean(); var b = new Blob(chunks, { type: (type || 'video/webm').split(';')[0] }); b.size > MAXB ? ko(new Error('grande')) : ok(b); };
          v.ontimeupdate = function () { if (prog) prog(Math.min(1, v.currentTime / dur)); };
          v.onended = function () { if (rec.state !== 'inactive') rec.stop(); };
          rec.start(1000);
          var p = v.play(); if (p && p.catch) p.catch(function (e) { clean(); ko(e); });
        } catch (e) { clean(); ko(e); }
      };
      v.onerror = function () { clean(); ko(new Error('lecture')); };
    });
  }
  function video(file, prog) {
    if (file.size <= MAXB) return Promise.resolve(file);
    return duration(file).then(function (d) {
      if (!d) throw new Error('lecture');
      if (!canShrink()) throw new Error('grande');
      return shrink(file, d, prog);
    });
  }
  function why(e) {
    var m = String((e && e.message) || e || '');
    if (/longue/.test(m)) return 'Cette vidéo est trop longue : 8 minutes au maximum.';
    if (/grande|trop_grand/.test(m)) return 'Cette vidéo dépasse 50 Mo. Coupe-la ou choisis une vidéo plus courte.';
    if (/membre/.test(m)) return 'Termine ton inscription pour publier.';
    if (/limite/.test(m)) return 'Tu as beaucoup publié aujourd’hui : réessaie plus tard.';
    if (/autorisation/.test(m)) return 'Les grosses vidéos seront acceptées très bientôt. Essaie une vidéo de moins de 20 Mo.';
    if (/type/.test(m)) return 'Ce type de fichier n’est pas accepté.';
    if (/lecture|image/.test(m)) return 'Ce fichier ne peut pas être lu sur ce téléphone.';
    if (/NotAllowed|Permission|denied/i.test(m)) return 'Autorise le micro pour enregistrer un message vocal.';
    if (/Failed to fetch|NetworkError|network/i.test(m)) return 'Pas de connexion Internet, réessaie.';
    return 'L’envoi n’a pas marché : ' + m.slice(0, 80);
  }

  /* ---------- interface ---------- */
  function css() {
    if (document.getElementById('mmCss')) return;
    var st = document.createElement('style'); st.id = 'mmCss';
    st.textContent = '.mmbar{display:flex;gap:6px;flex-wrap:wrap;align-items:center}' +
      '.mmbar .mmb{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:99px;padding:8px 12px;font:inherit;font-size:13.5px;font-weight:800;background:var(--glass,#F1ECFF);color:var(--violet,#5B2FD0);cursor:pointer;text-decoration:none;line-height:1}' +
      '.mmbar .mmb:active{transform:scale(.96)}.cmts .mmbar{margin-top:8px}' +
      '.mmprev{position:relative;margin:8px 0 2px;border-radius:14px;overflow:hidden;background:#F4F0FF}' +
      '.mmprev img,.mmprev video{display:block;width:100%;max-height:260px;object-fit:contain;background:#000}' +
      '.mmprev audio{display:block;width:100%;padding:8px}.mmprev .mmx{position:absolute;top:6px;right:6px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:18px;line-height:30px;z-index:2}' +
      '.mmprev small{display:block;padding:6px 10px;font-size:12px;color:var(--muted,#7A6F9B);background:#F4F0FF}' +
      '.mmprog{height:6px;border-radius:9px;background:#E9E3FB;overflow:hidden;margin:8px 0}.mmprog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2F55E0,#6A2FD8);transition:width .3s}' +
      '#mmRec{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:var(--card,#fff);border-radius:22px 22px 0 0;box-shadow:0 -12px 40px rgba(20,8,60,.3);padding:22px 18px calc(22px + env(safe-area-inset-bottom));text-align:center}' +
      '#mmRec .dot{width:74px;height:74px;border-radius:50%;margin:0 auto 10px;background:#E11D48;box-shadow:0 0 0 0 rgba(225,29,72,.5);animation:mmp 1.3s infinite;display:grid;place-items:center;color:#fff;font-size:30px}' +
      '@keyframes mmp{70%{box-shadow:0 0 0 18px rgba(225,29,72,0)}100%{box-shadow:0 0 0 0 rgba(225,29,72,0)}}' +
      '#mmRec b{display:block;font-size:26px;font-variant-numeric:tabular-nums}#mmRec small{display:block;color:var(--muted,#7A6F9B);margin:4px 0 16px}' +
      '#mmRec .row{display:flex;gap:10px}#mmRec .row button{flex:1;border:0;border-radius:99px;padding:14px;font:inherit;font-weight:800;font-size:15px}' +
      '#mmRec .stop{background:#E11D48;color:#fff}#mmRec .cancel{background:#EEE9FB;color:#3B2A77}' +
      '.mmv{margin:8px 0 0;border-radius:14px;overflow:hidden;background:#000}.mmv video{display:block;width:100%;max-height:70vh}' +
      '.mmvoice{display:flex;align-items:center;gap:8px;margin:8px 0 0;padding:8px 10px;border-radius:16px;background:linear-gradient(140deg,#EDE9FE,#E0E7FF)}.mmvoice span{font-size:20px}.mmvoice audio{flex:1;min-width:0;height:40px}' +
      '.mmgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 2px}.mmth{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#EEE}.mmth img{width:100%;height:100%;object-fit:cover;display:block}.mmth .mmx{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:15px;line-height:24px;padding:0}' +
      '.mmadd{aspect-ratio:1;border-radius:10px;border:2px dashed #C9BDF3;background:#F6F3FF;color:#6A2FD8;font-size:26px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.mmadd small{font-size:11px;font-weight:800;margin-top:4px}.mmnote{display:block;font-size:12px;color:var(--muted,#7A6F9B)}' +
      '.mmpg{display:grid;gap:3px;margin:8px 0 0;border-radius:14px;overflow:hidden}.mmpg.n2{grid-template-columns:1fr 1fr}.mmpg.n3{grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr}.mmpg.n3 .mmc:first-child{grid-row:span 2}.mmpg.n4{grid-template-columns:1fr 1fr}' +
      '.mmpg .mmc{position:relative;aspect-ratio:1;background:#EEE;overflow:hidden;cursor:pointer}.mmpg.n3 .mmc:first-child{aspect-ratio:auto}.mmpg .mmc img{width:100%;height:100%;object-fit:cover;display:block}.mmpg .mmc b{position:absolute;inset:0;display:grid;place-items:center;background:rgba(20,8,60,.55);color:#fff;font-size:28px;font-weight:900}' +
      '#mmLb{position:fixed;inset:0;z-index:99999;background:#000;display:flex;flex-direction:column}#mmLb .lbh{display:flex;align-items:center;justify-content:space-between;color:#fff;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;font-weight:800}#mmLb .lbh button{border:0;background:rgba(255,255,255,.15);color:#fff;width:40px;height:40px;border-radius:50%;font-size:22px}' +
      '#mmLb .lbs{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}#mmLb .lbs div{flex:0 0 100%;scroll-snap-align:center;display:grid;place-items:center}#mmLb .lbs img{max-width:100%;max-height:100%;object-fit:contain}' +
      '.cm .mmv,.cm .mmvoice{margin-top:6px}.cm .mmimg{display:block;max-width:100%;border-radius:12px;margin-top:6px}';
    document.head.appendChild(st);
  }
  function pick(accept, cb, multi) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.style.display = 'none'; if (multi) i.multiple = true;
    i.addEventListener('change', function () { var L = [].slice.call(i.files || []); if (i.parentNode) i.parentNode.removeChild(i); if (L.length) cb(multi ? L : L[0]); });
    document.body.appendChild(i); i.click();
  }
  function record(cb) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { toast('L’enregistrement vocal ne marche pas sur ce navigateur'); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      css();
      var types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg;codecs=opus'], type = '';
      for (var k = 0; k < types.length; k++) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[k])) { type = types[k]; break; }
      var rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined), chunks = [], t0 = Date.now(), keep = true;
      var box = document.createElement('div'); box.id = 'mmRec';
      box.innerHTML = '<div class="dot">🎤</div><b id="mmT">0:00</b><small>Enregistrement… parle près du téléphone (3 minutes au plus)</small><div class="row"><button class="cancel" type="button">Annuler</button><button class="stop" type="button">■ Arrêter</button></div>';
      document.body.appendChild(box);
      var tm = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); var T = document.getElementById('mmT'); if (T) T.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= MAXREC) stop(); }, 250);
      function stop() { clearInterval(tm); if (rec.state !== 'inactive') rec.stop(); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); }); if (box.parentNode) box.parentNode.removeChild(box);
        if (keep && chunks.length && Date.now() - t0 > 800) cb(new Blob(chunks, { type: (rec.mimeType || type || 'audio/webm').split(';')[0] }));
      };
      box.querySelector('.stop').addEventListener('click', stop);
      box.querySelector('.cancel').addEventListener('click', function () { keep = false; stop(); });
      rec.start(1000);
    }).catch(function (e) { toast(why(e)); });
  }
  // choix d'un média : le fichier est préparé et gardé sur le formulaire jusqu'à « Publier »
  // plusieurs photos (10 au plus) : miniatures avec × et case « + » pour en ajouter
  function photosPrev(form, prevBox) {
    var L = (form._mm && form._mm.blobs) || [];
    if (!L.length) { form._mm = null; prevBox.innerHTML = ''; return; }
    prevBox.innerHTML = '<div class="mmgrid">' + L.map(function (b, i) { return '<div class="mmth"><img src="' + (b._u || (b._u = URL.createObjectURL(b))) + '" alt=""><button class="mmx" type="button" data-i="' + i + '" aria-label="Retirer">×</button></div>'; }).join('') +
      (L.length < MAXPH ? '<button class="mmadd" type="button" aria-label="Ajouter des photos">＋<small>' + L.length + '/' + MAXPH + '</small></button>' : '') + '</div>' +
      '<small class="mmnote">' + L.length + ' photo' + (L.length > 1 ? 's' : '') + ' — touche « Publier » pour les envoyer</small>';
    [].forEach.call(prevBox.querySelectorAll('.mmx'), function (x) { x.addEventListener('click', function () { L.splice(+x.getAttribute('data-i'), 1); photosPrev(form, prevBox); }); });
    var add = prevBox.querySelector('.mmadd'); if (add) add.addEventListener('click', function () { addPhotos(form, prevBox); });
  }
  function addPhotos(form, prevBox) {
    pick('image/*', function (files) {
      var cur = (form._mm && form._mm.blobs) || [], room = MAXPH - cur.length;
      if (files.length > room) toast(MAXPH + ' photos au maximum : les ' + (files.length - room) + ' dernières ne sont pas ajoutées');
      files = files.slice(0, Math.max(0, room));
      var out = cur.slice(), k = 0;
      (function next() {
        if (k >= files.length) { form._mm = { kind: 'image', blobs: out }; photosPrev(form, prevBox); return; }
        photo(files[k++]).then(function (b) { out.push(b); next(); }, function () { next(); });
      })();
    }, true);
  }
  function choose(kind, form, prevBox, multi) {
    if (kind === 'image' && multi) { if (!(form._mm && form._mm.blobs)) form._mm = null; addPhotos(form, prevBox); return; }
    function set(blob) {
      form._mm = { kind: kind, blob: blob };
      var u = URL.createObjectURL(blob);
      prevBox.innerHTML = '<div class="mmprev"><button class="mmx" type="button" aria-label="Retirer">×</button>' +
        (kind === 'image' ? '<img src="' + u + '" alt="">' : kind === 'video' ? '<video src="' + u + '" controls playsinline></video>' : '<audio src="' + u + '" controls></audio>') +
        '<small>' + LABEL[kind] + ' · ' + mb(blob.size) + ' — touche « Publier » pour l’envoyer</small></div>';
      prevBox.querySelector('.mmx').addEventListener('click', function () { form._mm = null; prevBox.innerHTML = ''; });
    }
    if (kind === 'audio') { record(set); return; }
    pick(kind === 'image' ? 'image/*' : 'video/*', function (f) {
      if (kind === 'image') { photo(f).then(set, function (e) { toast(why(e)); }); return; }
      if (f.size <= MAXB) { set(f); return; }
      prevBox.innerHTML = '<div class="mmprev"><small>Préparation de la vidéo (' + mb(f.size) + ' → moins de 50 Mo)… garde cette page ouverte.</small><div class="mmprog"><i></i></div></div>';
      video(f, function (p) { var b = prevBox.querySelector('.mmprog i'); if (b) b.style.width = Math.round(p * 100) + '%'; }).then(set, function (e) { prevBox.innerHTML = ''; toast(why(e)); });
    });
  }
  // envoi : fichier d'abord, puis la publication ou le commentaire avec son lien
  function send(form, o, btn, done) {
    var mm = form._mm, label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Envoi…';
    var job;
    if (mm.blobs) {
      var urls = [], n = mm.blobs.length;
      job = mm.blobs.reduce(function (p, b, i) {
        return p.then(function () { return upload(b, 'image', o.phone, function (q) { btn.textContent = 'Photo ' + (i + 1) + '/' + n + ' · ' + Math.round(q * 100) + ' %'; }).then(function (u) { urls.push(u); }); });
      }, Promise.resolve()).then(function () { o.url = urls[0]; if (urls.length > 1) o.urls = urls; o.mtype = 'image'; return post(o); });
    } else {
      job = upload(mm.blob, mm.kind, o.phone, function (p) { btn.textContent = 'Envoi ' + Math.round(p * 100) + ' %'; })
        .then(function (url) { o.url = url; o.mtype = mm.kind; return post(o); });
    }
    job
      .then(function (j) {
        btn.disabled = false; btn.textContent = label;
        if (!j || !j.ok) throw new Error((j && j.error) || 'serveur');
        form._mm = null; done();
      }).catch(function (e) { btn.disabled = false; btn.textContent = label; toast(why(e)); });
  }
  function bar(ext, href) {
    var b = document.createElement('div'); b.className = 'mmbar';
    b.innerHTML = [['audio', '🎤 Vocal'], ['image', '📷 Photo'], ['video', '🎬 Vidéo']].map(function (k) {
      return ext ? '<a class="mmb" data-k="' + k[0] + '" target="_blank" rel="noopener" href="' + esc(href(k[0])) + '">' + k[1] + '</a>' : '<button class="mmb" type="button" data-k="' + k[0] + '">' + k[1] + '</button>';
    }).join('');
    return b;
  }

  window.MonECCMedia = { MAXPH: MAXPH, upload: upload, photo: photo, video: video, record: record, choose: choose, send: send, bar: bar, css: css, why: why, esc: esc, post: post, LABEL: LABEL };

  /* ---------- dans l'application ---------- */
  if (!window.MonECC) return;
  var IN_APK = !!window.AndroidApp, ready = null, lastCible = '', lastList = [], MULTI = false;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function prof() { try { return JSON.parse(ls('cc.profile') || 'null'); } catch (e) { return null; } }
  function phone() {
    var p = prof(); if (!p || !p.tel) return '';
    var ind = String(p.indicatif || ((window.PAYS || []).filter(function (x) { return x[0] === p.cc; })[0] || [])[2] || '');
    var t = String(p.tel).replace(/[^\d]/g, '');
    if (ind && t.indexOf(ind) === 0 && t.length > ind.length + 7) t = t.slice(ind.length);
    if (ind === '229') { if (/^\d{8}$/.test(t)) t = '01' + t; else if (/^1\d{8}$/.test(t)) t = '0' + t; }
    else if (ind !== '225') t = t.replace(/^0+/, '');
    return ind && t ? '+' + ind + t : '';
  }
  function extHref(kind, cible) {
    var p = prof() || {};
    return 'https://monecc.github.io/envoyer.html#t=' + encodeURIComponent(btoa(phone())) + '&n=' + encodeURIComponent(String(p.nom || '').slice(0, 60)) +
      '&r=' + encodeURIComponent(String(p.paroisse || '').slice(0, 80)) + '&k=' + kind + (cible ? '&c=' + encodeURIComponent(cible) : '');
  }
  // le serveur doit avoir la nouvelle version (fichier « Medias ») pour afficher les boutons
  var failAt = 0;
  function check() {
    if (ready) return ready;
    if (Date.now() - failAt < 120000) return Promise.resolve(false);
    var s = null; try { s = sessionStorage.getItem('cc.mmV'); } catch (e) {}
    if (s) { MULTI = s !== 'medias1'; return (ready = Promise.resolve(true)); }
    ready = post({ action: 'memberPost', probe: 1 }).then(function (j) { var ok = !!(j && j.v); if (ok) { MULTI = j.v !== 'medias1'; try { sessionStorage.setItem('cc.mmV', j.v); } catch (e) {} } else { ready = null; failAt = Date.now(); } return ok; }, function () { ready = null; failAt = Date.now(); return false; });
    return ready;
  }
  // les commentaires sont lus par l'appli : on garde la liste pour ajouter les lecteurs vocal / vidéo / photo
  if (!window.__mmFetch) {
    window.__mmFetch = 1;
    var F = window.fetch;
    window.fetch = function (u, o) {
      var p = F.apply(this, arguments);
      try {
        var m = typeof u === 'string' && /[?&]action=comments&id=([^&]+)/.exec(u);
        if (m) {
          lastCible = decodeURIComponent(m[1]);
          p.then(function (r) { r.clone().json().then(function (j) { if (j && j.ok) { lastList = j.comments || []; setTimeout(decorateComments, 60); } }).catch(function () {}); }).catch(function () {});
        }
      } catch (e) {}
      return p;
    };
  }
  function player(kind, url, cls) {
    var d = document.createElement('div');
    if (kind === 'video') { d.className = 'mmv'; d.innerHTML = '<video src="' + esc(url) + '" controls playsinline preload="metadata"></video>'; }
    else if (kind === 'audio') { d.className = 'mmvoice'; d.innerHTML = '<span>🎤</span><audio src="' + esc(url) + '" controls preload="none"></audio>'; }
    else { d = document.createElement('img'); d.className = cls || 'mmimg'; d.src = url; d.alt = ''; d.loading = 'lazy'; }
    return d;
  }
  function decorateComments() {
    var L = document.getElementById('cmList'); if (!L) return;
    var cms = L.querySelectorAll('.cm');
    if (cms.length !== lastList.length) return;
    [].forEach.call(cms, function (c, i) {
      var x = lastList[i], b = c.querySelector('.cmb'); if (!x || !x.media || !b || b.querySelector('.mmv,.mmvoice,.mmimg')) return;
      var p = b.querySelector('p'), pl = player(x.mtype, x.media);
      if (!p) { p = document.createElement('p'); (b.querySelector('small') || b.firstChild).insertAdjacentElement('afterend', p); }
      if (p.textContent.trim() === LABEL[x.mtype]) p.textContent = '';
      p.appendChild(pl); // dans le paragraphe : le lecteur reste au-dessus de « Répondre »
    });
  }
  function posts() { var R = {}; try { R = window.MonECC.remote() || {}; } catch (e) {} var L = R._srvPosts; if (!L) { try { L = JSON.parse(ls('cc.srvPosts') || '[]'); } catch (e) { L = []; } } return L || []; }
  function lightbox(L, start) {
    var b = document.createElement('div'); b.id = 'mmLb';
    b.innerHTML = '<div class="lbh"><span id="mmLbN">' + (start + 1) + ' / ' + L.length + '</span><button type="button" aria-label="Fermer">×</button></div><div class="lbs">' + L.map(function (u) { return '<div><img src="' + esc(u) + '" alt=""></div>'; }).join('') + '</div>';
    document.body.appendChild(b);
    var s = b.querySelector('.lbs'); s.scrollLeft = start * s.clientWidth;
    s.addEventListener('scroll', function () { var n = document.getElementById('mmLbN'); if (n) n.textContent = (Math.round(s.scrollLeft / s.clientWidth) + 1) + ' / ' + L.length; });
    b.querySelector('button').onclick = function () { b.remove(); };
  }
  function grid(L) {
    var n = L.length, show = L.slice(0, 4), d = document.createElement('div');
    d.className = 'mmpg n' + Math.min(n, 4);
    d.innerHTML = show.map(function (u, i) { return '<div class="mmc" data-i="' + i + '"><img src="' + esc(u) + '" alt="" loading="lazy">' + (i === 3 && n > 4 ? '<b>+' + (n - 4) + '</b>' : '') + '</div>'; }).join('');
    [].forEach.call(d.querySelectorAll('.mmc'), function (c) { c.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); lightbox(L, +c.getAttribute('data-i')); }); });
    return d;
  }
  function decorateFeed() {
    var v = document.getElementById('view'); if (!v) return;
    var by = {}; posts().forEach(function (x) { if (x && x.id && (x.video || x.audio || (x.photos && x.photos.length > 1))) by[x.id] = x; });
    [].forEach.call(v.querySelectorAll('.fbpost'), function (c) {
      if (c._mm) return;
      var k = c.querySelector('[data-c]'); k = k ? k.getAttribute('data-c') || '' : '';
      var x = k.indexOf('pub:') === 0 ? by[k.slice(4)] : null; if (!x) return;
      c._mm = 1;
      if (x.photos && x.photos.length > 1) {
        var im = c.querySelector('img.pimg'), g = grid(x.photos);
        if (im) im.parentNode.replaceChild(g, im); else (c.querySelector('.pbody') || c.querySelector('.phead')).insertAdjacentElement('afterend', g);
        return;
      }
      var body = c.querySelector('.pbody'), kind = x.video ? 'video' : 'audio', p = body && body.querySelector('p');
      if (p && p.textContent.trim() === LABEL[kind]) p.style.display = 'none';
      (body || c.querySelector('.phead')).insertAdjacentElement('afterend', player(kind, x.video || x.audio));
    });
  }
  function composer() {
    var f = document.getElementById('cmpF'); if (!f || f._mmBar) return;
    f._mmBar = 1;
    var b = f.querySelector('.cmpbar'), prev = document.getElementById('cmpPrev'); if (!b || !prev) return;
    var own = f.querySelector('.cmpph'); if (own) own.style.display = 'none';
    var mmb = bar(IN_APK, function (k) { return extHref(k, ''); });
    b.insertBefore(mmb, b.firstChild);
    if (!IN_APK) [].forEach.call(mmb.querySelectorAll('button'), function (x) { x.addEventListener('click', function () { var i = f.querySelector('#cmpI'); if (i) i.value = ''; var k = x.getAttribute('data-k'); if (!(k === 'image' && f._mm && f._mm.blobs)) { prev.innerHTML = ''; f._mm = null; } choose(k, f, prev, MULTI); }); });
    else [].forEach.call(mmb.querySelectorAll('a'), function (a) { a.addEventListener('click', function (e) { if (!phone()) { e.preventDefault(); toast('Termine ton inscription pour publier'); } }); });
  }
  function commentBox() {
    var form = document.querySelector('#sheetBody .cmform'); if (!form || form._mmBar) return;
    form._mmBar = 1;
    var prev = document.createElement('div'); prev.id = 'cmPrev'; form.insertAdjacentElement('afterend', prev);
    var cible = lastCible, mmb = bar(IN_APK, function (k) { return extHref(k, cible); });
    prev.insertAdjacentElement('afterend', mmb);
    if (!IN_APK) [].forEach.call(mmb.querySelectorAll('button'), function (x) { x.addEventListener('click', function () { choose(x.getAttribute('data-k'), form, prev); }); });
    else [].forEach.call(mmb.querySelectorAll('a'), function (a) { a.addEventListener('click', function (e) { if (!phone()) { e.preventDefault(); toast('Termine ton inscription pour commenter'); } }); });
  }
  function reopenComments(cible) {
    var sc = null; try { sc = document.querySelector('.sbar[data-c="' + (window.CSS && CSS.escape ? CSS.escape(cible) : cible) + '"] .sc'); } catch (e) {}
    if (sc) sc.click(); else toast('Commentaire publié ✅');
  }
  // « Publier » : si un média est joint, c'est ce script qui envoie
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f || f.id !== 'cmpF' || !f._mm) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var p = prof() || {}, ta = document.getElementById('cmpT');
    if (!phone()) { toast('Termine ton inscription pour publier'); return; }
    send(f, { action: 'memberPost', phone: phone(), nom: p.nom || '', paroisse: p.paroisse || '', texte: (ta && ta.value.trim()) || '' }, f.querySelector('button[type=submit]'), function () {
      toast('Publié ! Merci 🙏'); if (ta) ta.value = ''; var pv = document.getElementById('cmpPrev'); if (pv) pv.innerHTML = '';
      try { window.MonECC.refresh(); } catch (er) {}
    });
  }, true);
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest && e.target.closest('#cmGo'); if (!btn) return;
    var form = btn.closest('.cmform'); if (!form || !form._mm) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var p = prof() || {}, tx = document.getElementById('cmTx'), cible = lastCible;
    if (!phone()) { toast('Termine ton inscription pour commenter'); return; }
    send(form, { action: 'comment', cible: cible, phone: phone(), nom: p.nom || '', paroisse: p.paroisse || '', texte: (tx && tx.value.trim()) || '' }, btn, function () {
      if (tx) tx.value = ''; var pv = document.getElementById('cmPrev'); if (pv) pv.innerHTML = '';
      reopenComments(cible);
    });
  }, true);
  // retour depuis le navigateur (appli Android) : on actualise
  var hidAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hidAt = Date.now(); return; }
    if (!IN_APK || !hidAt || Date.now() - hidAt < 4000) return;
    if (document.querySelector('#sheetBody .cmts') && lastCible) reopenComments(lastCible);
    try { window.MonECC.refresh(); } catch (e) {}
  });
  var pend = false;
  function run() {
    pend = false;
    var h = (location.hash || '').replace(/^#\/?/, '');
    if (h === 'communaute') decorateFeed();
    if (document.getElementById('cmList')) decorateComments();
    check().then(function (ok) {
      if (!ok) return; css();
      if (h === 'communaute') composer();
      commentBox();
    });
  }
  css();
  new MutationObserver(function () { if (!pend) { pend = true; setTimeout(run, 120); } }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { setTimeout(run, 80); });
  run();
})();
