/* Mehtap Kızılyar – genel site betiği (menü, kaydırma, beliren bölümler, randevu formu) */
(function () {
  'use strict';
  var CFG = window.SITE || {};
  var header = document.getElementById('site-header');
  var toTop = document.getElementById('toTop');
  var navToggle = document.getElementById('navToggle');
  var nav = document.getElementById('mainNav');

  function onScroll() {
    var y = window.scrollY || 0;
    if (header) header.classList.toggle('scrolled', y > 10);
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('open'); navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false'); document.body.classList.remove('nav-open');
  }
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = !nav.classList.contains('open');
      nav.classList.toggle('open', open); navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-open', open);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
    document.addEventListener('click', function (e) {
      if (document.body.classList.contains('nav-open') && !nav.contains(e.target) && !navToggle.contains(e.target)) closeNav();
    });
  }

  document.querySelectorAll('.has-dropdown').forEach(function (li) {
    var btn = li.querySelector('.dropdown-toggle');
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var open = !li.classList.contains('open');
      document.querySelectorAll('.has-dropdown.open').forEach(function (o) { o.classList.remove('open'); });
      li.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.has-dropdown.open').forEach(function (o) { if (!o.contains(e.target)) o.classList.remove('open'); });
  });

  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('visible'); }); }

  // WhatsApp bağlantıları: data-wa="ön mesaj"
  function waLink(text) {
    return 'https://wa.me/' + (CFG.wa || '') + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  window.waLink = waLink;
  document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });

  // Tanışma formu → veriyi sunucuya göndermeden WhatsApp mesajı hazırlar
  var form = document.getElementById('tanismaForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.kvkk.checked) { alert('Lütfen KVKK aydınlatma metnini okuduğunuzu onaylayın.'); return; }
      var konular = Array.prototype.slice.call(form.querySelectorAll('input[name=konu]:checked')).map(function (c) { return c.value; });
      var zaman = Array.prototype.slice.call(form.querySelectorAll('input[name=zaman]:checked')).map(function (c) { return c.value; });
      var msg = 'Merhaba Mehtap Hanım, ücretsiz tanışma görüşmesi almak istiyorum.\n\n' +
        'Ad Soyad: ' + form.ad.value.trim() + '\n' +
        'Çocuğumun yaşı: ' + form.yas.value.trim() + '\n' +
        'Konu: ' + (konular.join(', ') || '-') + '\n' +
        'Uygun zaman: ' + (zaman.join(', ') || '-') + '\n' +
        (form.not.value.trim() ? 'Kısaca: ' + form.not.value.trim() + '\n' : '') +
        'Beni nereden duydunuz: ' + form.kaynak.value;
      window.open(waLink(msg), '_blank', 'noopener');
    });
  }
  var y = document.getElementById('yil'); if (y) y.textContent = new Date().getFullYear();
})();
