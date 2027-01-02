/* Appli administrateur : espace plus compact — « Télécharger les contacts » en un seul bouton, et toutes les icônes visibles d'un coup (grille, sans glisser)
   + boutons WhatsApp des inscrits et de l'équipe : le téléphone propose WhatsApp ou WhatsApp Business (lien whatsapp://) */
(function () {
  if (window.__admCompact || !(window.MonECC && window.MonECC.admin)) return; window.__admCompact = 1;
  var st = document.createElement('style'); st.id = 'admCompactCss';
  st.textContent =
    '.card.admc{padding:0!important;margin:0 0 10px!important;background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    '.card.admc>b,.card.admc>p{display:none!important}' +
    '.card.admc #admVcf{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0;padding:11px 14px;border-radius:14px;font-weight:800;font-size:14.5px;background:var(--glass,#fff);border:1px solid var(--glass-line,#E5E0F5);color:var(--violet,#6A2FD8);box-shadow:var(--glass-shadow,none)}' +
    'html.dark .card.admc #admVcf{color:#CBBEFF}' +
    '.card.admc #admVcf:before{content:"";width:18px;height:18px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272.2%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M12 4v11M7 10l5 5 5-5M5 20h14%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27black%27 stroke-width=%272.2%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M12 4v11M7 10l5 5 5-5M5 20h14%27/%3E%3C/svg%3E") center/contain no-repeat}' +
    '.admtabs{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px!important;overflow:visible!important;scroll-snap-type:none!important;padding:2px 0 6px!important;margin:0 0 12px!important}' +
    '.admtabs button{width:auto!important;min-width:0;padding:9px 3px 8px!important}' +
    '.admtabs button span{white-space:normal!important;text-align:center;font-size:11px;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '@media (min-width:560px){.admtabs{grid-template-columns:repeat(6,minmax(0,1fr))}}';
  document.head.appendChild(st);

  // WhatsApp des inscrits / de l'équipe : lien « whatsapp:// » pour que le téléphone demande quelle appli utiliser (WhatsApp Business)
  function toScheme(href) {
    var m = /^https:\/\/wa\.me\/(\d*)\/?(?:\?text=(.*))?$/.exec(href || ''); if (!m) return '';
    return 'whatsapp://send?' + (m[1] ? 'phone=' + m[1] : '') + (m[2] ? (m[1] ? '&' : '') + 'text=' + m[2] : '');
  }
  document.addEventListener('click', function (e) {
    if (location.hash !== '#admin') return;
    var a = e.target && e.target.closest && e.target.closest('.insrow a.btn.wa, .statrow a.btn.wa'); if (!a) return;
    var u = toScheme(a.getAttribute('href')); if (!u) return;
    e.preventDefault(); e.stopPropagation();
    window.__admWaLast = u;
    try { if (!localStorage.getItem('cc.admWaTip')) { localStorage.setItem('cc.admWaTip', '1'); window.MonECC.toast('Choisis « WA Business », puis « Toujours »'); } } catch (er) {}
    var x = document.createElement('a'); x.href = u; x.target = '_blank'; x.rel = 'noopener'; document.body.appendChild(x); x.click(); x.remove();
  }, true);
})();
