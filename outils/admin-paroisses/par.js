  // ---------- v0.0.60.4 : ajouter, modifier ou retirer une paroisse ----------
  var parDraft = null;
  // position trouvée dans un lien Google Maps ou Plans d'Apple, ou écrite « 6.34, 1.71 »
  function parCoords(t) {
    t = String(t || ''); try { t = decodeURIComponent(t); } catch (e) {}
    var N = '(-?\\d{1,3}\\.\\d+)', m = t.match(new RegExp('!3d' + N + '!4d' + N)) ||
      t.match(new RegExp('[?&](?:ll|sll|q|query|destination|daddr|center|coordinate)=(?:loc:)?' + N + '\\s*,\\s*\\+?' + N)) ||
      t.match(new RegExp('@' + N + ',' + N)) || t.match(new RegExp('/(?:search|place|dir)/(?:[^?]*/)?' + N + ',\\s*\\+?' + N)) ||
      t.match(new RegExp('^\\s*' + N + '\\s*[,; ]\\s*' + N + '\\s*$'));
    if (!m) return null;
    var a = +m[1], o = +m[2];
    return Math.abs(a) <= 90 && Math.abs(o) <= 180 && (a || o) ? [a, o] : null;
  }
  // message WhatsApp « Bonjour, je veux ajouter ma paroisse… » → champs du formulaire
  function parFromMsg(t) {
    function g(k) { var m = String(t).match(new RegExp('^[\\s*>-]*' + k + '[ \\t]*:[ \\t*]*(.*)$', 'im')); return m ? m[1].replace(/\*/g, '').trim() : ''; }
    var link = String(t).match(/https?:\/\/\S+/), url = link ? link[0] : '';
    // un lien coupé sur plusieurs lignes par la copie est recollé
    if (link) { var rest = String(t).slice(link.index + url.length).match(/^(?:\r?\n[^\s:]+(?=\r?\n|$))+/); if (rest) url += rest[0].replace(/\s+/g, ''); }
    return { nom: g('Nom(?: de la paroisse)?'), pays: paysByName(g('Pays')), lieu: g('Quartier'), ville: g('Ville'), lien: url };
  }
  function parKm(a, o, p) {
    var r = Math.PI / 180, x = Math.pow(Math.sin((p.lat - a) * r / 2), 2) + Math.cos(a * r) * Math.cos(p.lat * r) * Math.pow(Math.sin((p.lon - o) * r / 2), 2);
    return 12742 * Math.asin(Math.sqrt(x));
  }
  function admParoisse(adm, go) {
    var D = parDraft || (parDraft = { id: '', v: { pays: 'TG' } }), v = D.v;
    function inp(id, k, lab, ph, x) { return '<label for="' + id + '">' + lab + '</label><input id="' + id + '" data-k="' + k + '" value="' + esc(v[k] || '') + '" placeholder="' + esc(ph) + '" ' + (x || 'maxlength="100"') + '>'; }
    view.innerHTML = admTabs('paroisse') + (D.id ? '<div class="admedit"><span>✏️ Tu modifies une paroisse</span><button type="button" id="edX">Annuler</button></div>' : '') +
      '<form class="card page form" id="parf"><label for="ac" style="margin-top:0">Code administrateur</label><input id="ac" type="password" autocomplete="off" value="' + esc(adm.code) + '">' +
      (D.id ? '' : '<label for="pmsg">Message WhatsApp reçu (facultatif)</label><textarea id="pmsg" rows="4" placeholder="Colle ici le message du fidèle : Nom, Pays, Quartier, Ville, lien Maps…"></textarea><button class="btn ghost sm" type="button" id="pfill" style="margin-top:8px">✨ Remplir les champs avec ce message</button>') +
      inp('pan', 'nom', 'Nom de la paroisse', 'Ex. Paroisse Mont Sinaï') +
      '<label for="pay">Pays</label><select id="pay" data-k="pays">' + PAYS.map(function (c) { return '<option value="' + c[0] + '"' + ((v.pays || 'TG') === c[0] ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select>' +
      inp('pal', 'lieu', 'Quartier', 'Ex. Aklakou') + inp('pav', 'ville', 'Ville', 'Ex. Aného') +
      inp('pam', 'lien', 'Position : lien Google Maps ou Plans', 'https://maps…  ou  6.3467, 1.7106', 'maxlength="1000" autocomplete="off"') +
      '<p class="hint" id="ppos" style="margin-top:4px"></p>' +
      inp('pat', 'tel', 'Téléphone de la paroisse (facultatif)', '+228 …', 'type="tel" maxlength="24"') +
      inp('pai', 'info', 'Précision (facultatif)', 'Ex. À côté du marché', 'maxlength="160"') +
      '<button class="btn primary" type="submit" style="margin-top:16px">' + (D.id ? 'Enregistrer les modifications' : 'Ajouter la paroisse') + '</button></form><div id="admlist"></div>';
    function grab() { $$('#parf [data-k]').forEach(function (e) { v[e.getAttribute('data-k')] = e.value.trim(); }); adm.code = $('#ac').value.trim(); }
    function pos() {
      var t = $('#pam').value.trim(), c = parCoords(t), h = $('#ppos');
      h.innerHTML = !t ? 'Sans position, « Y aller » cherchera la paroisse par son nom et sa ville.' :
        c ? '✅ Position trouvée : ' + c[0] + ', ' + c[1] + ' · <a href="https://www.google.com/maps/search/?api=1&query=' + c[0] + ',' + c[1] + '" target="_blank" rel="noopener">vérifier sur la carte</a>' :
        /^https:\/\//.test(t) ? '⚠️ Lien court : « Y aller » ouvrira ce lien. Pour le calcul des distances, ouvre-le puis copie les deux nombres de la position.' : '⚠️ Position non reconnue : colle un lien https:// ou deux nombres (ex. 6.3467, 1.7106).';
    }
    $$('[data-tab]', view).forEach(function (b) { b.addEventListener('click', function () { grab(); go(b.getAttribute('data-tab')); }); });
    if ($('#edX')) $('#edX').addEventListener('click', function () { grab(); parDraft = null; go('paroisse'); });
    $('#pam').addEventListener('input', pos); pos();
    if ($('#pfill')) $('#pfill').addEventListener('click', function () {
      var m = parFromMsg($('#pmsg').value), n = 0; grab();
      Object.keys(m).forEach(function (k) { if (m[k]) { v[k] = m[k]; n++; } });
      if (!n) { toast('Rien trouvé dans ce message'); return; }
      $$('#parf [data-k]').forEach(function (e) { e.value = v[e.getAttribute('data-k')] || ''; }); pos(); toast('Champs remplis : vérifie avant d’ajouter');
    });
    $('#parf').addEventListener('submit', function (e) {
      e.preventDefault(); grab(); save('admin', adm);
      if (!adm.code) { toast('Saisis ton code administrateur'); return; }
      if (!v.nom || !v.ville) { toast('Ajoute le nom et la ville de la paroisse'); return; }
      var c = parCoords(v.lien);
      if (v.lien && !c && !/^https:\/\//.test(v.lien)) { toast('Position non reconnue : corrige le lien ou vide la case'); return; }
      var k = fold(v.nom).replace(/^(la )?paroisse( de)? /, '').trim();
      var dup = allParoisses().filter(function (p) {
        if (p.id === D.id || (p.pays || 'TG') !== v.pays) return false;
        return (fold(p.nom).replace(/^(la )?paroisse( de)? /, '').trim() === k && fold(p.ville || '') === fold(v.ville)) || (c && p.lat != null && parKm(c[0], c[1], p) < 0.15);
      })[0];
      if (dup && !confirm('Cette paroisse est peut-être déjà dans la liste : « ' + dup.nom + ' » (' + [dup.lieu, dup.ville].filter(Boolean).join(', ') + ').\n\nContinuer quand même ?')) return;
      var P = { nom: v.nom, pays: v.pays, lieu: v.lieu || '', ville: v.ville, region: v.region || '' };
      if (v.tel) P.tel = v.tel; if (v.info) P.info = v.info;
      if (c) { P.lat = c[0]; P.lon = c[1]; } else if (v.lien) P.maps = v.lien;
      var btn = $('#parf button[type=submit]'), lab = btn.textContent; btn.disabled = true; btn.textContent = 'Envoi en cours…';
      admPost({ action: 'adminPost', adminCode: adm.code, type: 'article', id: D.id, titre: '', cat: 'paroisse', date: isoToday(), cover: '', texte: '#PAROISSE ' + JSON.stringify(P), photos: [], docs: [], notif: false }).then(function (r) {
        if (!r || !r.ok) throw r || {};
        toast(D.id ? 'Modifications enregistrées' : 'Paroisse ajoutée ⛪'); parDraft = null; fetchServerContent(); setTimeout(function () { if (/admin/.test(location.hash)) go('paroisse'); }, 1500);
      }).catch(function (err) { btn.disabled = false; btn.textContent = lab; toast(admErr(err && err.error ? err : null)); });
    });
    var L = ((REMOTE && REMOTE._srvParoisses) || []).slice();
    $('#admlist').innerHTML = L.length ? '<h2 class="section">Paroisses ajoutées (' + L.length + ')</h2>' + L.map(function (p, i) {
      return '<div class="card admrow"><span><b>' + esc(p.nom) + '</b><small>' + esc([p.lieu, p.ville, parPaysNom(p.pays || 'TG')].filter(Boolean).join(' · ')) + (p.lat != null || p.maps ? ' · 📍' : '') + '</small></span><span class="acts"><button class="btn ghost sm" data-ped="' + i + '">Modifier</button><button class="btn ghost sm" data-pdel="' + i + '">Retirer</button></span></div>';
    }).join('') : '';
    $$('[data-ped]', view).forEach(function (b) { b.addEventListener('click', function () {
      var p = L[+b.getAttribute('data-ped')]; grab();
      parDraft = { id: p.id, v: { nom: p.nom, pays: p.pays || 'TG', lieu: p.lieu, ville: p.ville, region: p.region, tel: p.tel, info: p.info, lien: p.lat != null ? p.lat + ', ' + p.lon : p.maps || '' } };
      go('paroisse'); window.scrollTo(0, 0);
    }); });
    $$('[data-pdel]', view).forEach(function (b) { b.addEventListener('click', function () {
      var p = L[+b.getAttribute('data-pdel')]; if (!confirm('Retirer « ' + p.nom + ' » de la liste ?')) return; grab();
      admPost({ action: 'adminDelete', adminCode: adm.code, type: 'article', id: p.id }).then(function (j) {
        if (j && j.ok) { toast('Paroisse retirée'); if (parDraft && parDraft.id === p.id) parDraft = null; fetchServerContent(); setTimeout(function () { if (/admin/.test(location.hash)) go('paroisse'); }, 1500); } else toast(admErr(j));
      }).catch(function () { toast('Pas de connexion Internet'); });
    }); });
  }
