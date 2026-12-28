(function () {
  var WA = '22899847382';
  // menu mobile
  var tete = document.querySelector('.entete'), burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var o = tete.classList.toggle('ouvert');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  // apparition au défilement
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
  } else els.forEach(function (e) { e.classList.add('vu'); });
  // formulaires → message WhatsApp déjà rempli
  function val(f, n) { var e = f.querySelector('[name="' + n + '"]'); return e ? e.value.trim() : ''; }
  var fe = document.getElementById('form-equipe');
  if (fe) fe.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var roles = Array.prototype.map.call(fe.querySelectorAll('input[name="role"]:checked'), function (c) { return c.value; });
    var t = 'ALLÉLUIA ! Je veux rejoindre l’équipe Mon ECC.\n\n' +
      'Nom : ' + val(fe, 'nom') + '\nTéléphone : ' + val(fe, 'tel') + '\nParoisse : ' + val(fe, 'paroisse') +
      '\nVille / pays : ' + val(fe, 'ville') + (roles.length ? '\nJe peux aider pour : ' + roles.join(', ') : '') +
      (val(fe, 'message') ? '\n\n' + val(fe, 'message') : '');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  var fc = document.getElementById('form-contact');
  if (fc) fc.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var t = 'ALLÉLUIA ! ' + (val(fc, 'nom') ? 'Je suis ' + val(fc, 'nom') + '. ' : '') + '(' + val(fc, 'sujet') + ')\n\n' + val(fc, 'message');
    if (ev.submitter && ev.submitter.value === 'mail') location.href = 'mailto:monecctogo@gmail.com?subject=' + encodeURIComponent('Mon ECC — ' + val(fc, 'sujet')) + '&body=' + encodeURIComponent(t);
    else window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  // copier un code
  document.querySelectorAll('[data-copier]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copier'), old = b.textContent;
      try { navigator.clipboard.writeText(t); } catch (e) {}
      b.textContent = 'Copié !'; setTimeout(function () { b.textContent = old; }, 1500);
    });
  });
  var an = document.getElementById('annee'); if (an) an.textContent = new Date().getFullYear();
})();
