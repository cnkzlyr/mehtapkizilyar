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

/* ===== v2: tema, arama, makale araçları, filtreler, PWA ===== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* Toast */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }
  window.toast = toast;

  /* Tema */
  var tt = $('#themeToggle');
  if (tt) tt.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next); ls('mk_theme', next);
    toast(next === 'dark' ? 'Gece modu açık' : 'Gündüz modu açık');
  });

  /* Arama */
  var modal = $('#searchModal'), input = $('#searchInput'), list = $('#searchResults'), sel = 0, items = [];
  function norm(s) {
    return (s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var n = norm(out), i = n.indexOf(t);
      if (i > -1 && n.length === out.length) out = out.slice(0, i) + '<mark>' + out.slice(i, i + t.length) + '</mark>' + out.slice(i + t.length);
    });
    return out;
  }
  function search(q) {
    var data = window.SEARCH_INDEX || [], terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return data.filter(function (r) { return r.k === 'Araç'; }).slice(0, 7).concat(data.filter(function (r) { return r.k === 'Yazı'; }).slice(0, 3));
    return data.map(function (r) {
      var t = norm(r.t), d = norm(r.d), x = norm(r.x), score = 0;
      for (var i = 0; i < terms.length; i++) {
        var w = terms[i], s = 0;
        if (t.indexOf(w) > -1) s += 10 + (t.indexOf(w) === 0 ? 4 : 0);
        if (d.indexOf(w) > -1) s += 4;
        if (x.indexOf(w) > -1) s += 1;
        if (!s) return null; score += s;
      }
      if (r.k === 'Soru') score -= 2;
      return { r: r, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 12).map(function (o) { return o.r; });
  }
  function render() {
    var q = input.value.trim(), terms = norm(q).split(/\s+/).filter(Boolean);
    items = search(q); sel = 0;
    if (!items.length) { list.innerHTML = '<li class="search-empty">Sonuç bulunamadı. Farklı bir kelime deneyin ya da <a href="randevu.html">bana yazın</a>.</li>'; return; }
    list.innerHTML = items.map(function (r, i) {
      return '<li role="option"' + (i === 0 ? ' class="sel"' : '') + '><a href="' + r.u + '"><span class="ic"><i class="fa-solid ' + r.i + '"></i></span><span><strong>' + hl(r.t, terms) + '</strong><span>' + r.k + ' · ' + hl(r.d.length > 120 ? r.d.slice(0, 120) + '…' : r.d, terms) + '</span></span></a></li>';
    }).join('');
  }
  function openSearch() { if (!modal) return; modal.classList.add('open'); document.body.style.overflow = 'hidden'; input.value = ''; render(); setTimeout(function () { input.focus(); }, 30); }
  function closeSearch() { if (!modal) return; modal.classList.remove('open'); document.body.style.overflow = ''; }
  if (modal) {
    $('#searchOpen').addEventListener('click', openSearch);
    $('#searchClose').addEventListener('click', closeSearch);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeSearch(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      var lis = $$('li[role=option]', list);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); if (!lis.length) return;
        lis[sel] && lis[sel].classList.remove('sel');
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + lis.length) % lis.length;
        lis[sel].classList.add('sel'); lis[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && items[sel]) { location.href = items[sel].u; }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.classList.contains('open') ? closeSearch() : openSearch(); }
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
      else if (e.key === 'Escape' && modal.classList.contains('open')) closeSearch();
    });
  }

  /* Makale: ilerleme çubuğu, içindekiler, yazı boyutu, paylaşım */
  var prose = $('article.prose');
  var bar = $('#readProgress');
  if (prose && bar) {
    var onS = function () {
      var r = prose.getBoundingClientRect(), total = prose.offsetHeight - innerHeight * .6;
      bar.style.width = Math.max(0, Math.min(100, (-r.top + 100) / total * 100)) + '%';
    };
    addEventListener('scroll', onS, { passive: true }); onS();
  }
  if (prose) {
    var hs = $$('h2', prose), side = $('.sidebar');
    if (hs.length >= 2 && side) {
      var box = document.createElement('div'); box.className = 'side-box toc';
      box.innerHTML = '<h4>Bu yazıda</h4><ol>' + hs.map(function (h, i) {
        h.id = h.id || 'b' + (i + 1); return '<li><a href="#' + h.id + '">' + esc(h.textContent) + '</a></li>';
      }).join('') + '</ol>';
      side.insertBefore(box, side.children[1] || null);
      if ('IntersectionObserver' in window) {
        var links = $$('a', box);
        var io = new IntersectionObserver(function (en) {
          en.forEach(function (x) {
            if (x.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + x.target.id); });
          });
        }, { rootMargin: '-20% 0px -70% 0px' });
        hs.forEach(function (h) { io.observe(h); });
      }
    }
    var meta = $('.meta', prose);
    if (meta) {
      var fc = document.createElement('span'); fc.className = 'font-ctrl no-print';
      fc.innerHTML = '<button type="button" aria-label="Yazıyı küçült">A−</button><button type="button" aria-label="Yazıyı büyüt">A+</button>';
      meta.appendChild(fc);
      var fs = +(ls('mk_fs') || 0);
      var applyFs = function () { prose.classList.remove('fs-1', 'fs-2'); if (fs) prose.classList.add('fs-' + fs); ls('mk_fs', fs); };
      applyFs();
      fc.children[0].addEventListener('click', function () { fs = Math.max(0, fs - 1); applyFs(); });
      fc.children[1].addEventListener('click', function () { fs = Math.min(2, fs + 1); applyFs(); });
    }
    var nav = $('.article-nav', prose);
    var sh = document.createElement('div'); sh.className = 'share-row no-print';
    var title = (document.querySelector('h1') || {}).textContent || document.title, url = location.href.split('#')[0];
    sh.innerHTML = '<strong>Paylaş:</strong>' +
      '<a href="https://wa.me/?text=' + encodeURIComponent(title + ' – ' + url) + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>' +
      '<button type="button" data-act="copy"><i class="fa-solid fa-link"></i> Bağlantıyı kopyala</button>' +
      (navigator.share ? '<button type="button" data-act="share"><i class="fa-solid fa-share-nodes"></i> Diğer</button>' : '') +
      '<button type="button" data-act="print"><i class="fa-solid fa-print"></i> Yazdır</button>';
    prose.insertBefore(sh, nav || null);
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-act');
      if (a === 'print') print();
      else if (a === 'share') navigator.share({ title: title, url: url }).catch(function () {});
      else if (a === 'copy') {
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('Bağlantı kopyalandı'); }, function () { prompt('Bağlantıyı kopyalayın:', url); });
      }
    });
  }

  /* SSS: adresle açılma + filtre */
  function openHash() {
    if (!location.hash) return;
    var d = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (d && d.tagName === 'DETAILS') { d.open = true; setTimeout(function () { d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); }
  }
  openHash(); addEventListener('hashchange', openHash);
  var ff = $('#faqFilter');
  if (ff) ff.addEventListener('input', function () {
    var q = norm(ff.value.trim()), shown = 0;
    $$('.faq details').forEach(function (d) {
      var ok = !q || norm(d.textContent).indexOf(q) > -1; d.classList.toggle('is-hidden', !ok); if (ok) shown++;
      if (q && ok) d.open = true;
    });
    $$('.faq h2').forEach(function (h) {
      var n = h.nextElementSibling, any = false;
      while (n && n.tagName === 'DETAILS') { if (!n.classList.contains('is-hidden')) any = true; n = n.nextElementSibling; }
      h.classList.toggle('is-hidden', !any);
    });
    $('#faqEmpty').classList.toggle('is-hidden', shown > 0);
  });

  /* Yazılar: kategori + arama filtresi */
  var pf = $('#postFilter');
  if (pf) {
    var cat = 'all', q2 = '';
    var apply = function () {
      var shown = 0;
      $$('[data-cat]', $('#postGrid')).forEach(function (c) {
        var ok = (cat === 'all' || c.getAttribute('data-cat') === cat) && (!q2 || norm(c.textContent).indexOf(q2) > -1);
        c.classList.toggle('is-hidden', !ok); if (ok) shown++;
      });
      $('#postEmpty').classList.toggle('is-hidden', shown > 0);
    };
    $$('#postChips button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#postChips button').forEach(function (x) { x.classList.remove('active'); }); b.classList.add('active');
        cat = b.getAttribute('data-f'); apply();
      });
    });
    pf.addEventListener('input', function () { q2 = norm(pf.value.trim()); apply(); });
  }

  /* Ana sayfa: günün ipucu */
  var TIPS = [
    ['Seçenek sunun', '“Mavi bardak mı, yeşil mi?” Küçük seçimler, “hayır” dönemindeki güç savaşlarını azaltır.', 'yazi-sinir-koymak.html'],
    ['Geçişlerden önce haber verin', '“5 dakika sonra parktan çıkıyoruz.” Bir zamanlayıcı, sınırı sizin yerinize hatırlatır.', 'gecis-zamanlayici.html'],
    ['Duyguyu adlandırın', '“Çok kızdın, çünkü kule yıkıldı.” Adı konan duygu daha hızlı yatışır.', 'yazi-duygulari-tanima.html'],
    ['Rutin resimli olsun', 'Sabah ve akşam rutinlerini resimli bir karta dökün; komut vermek yerine “Kartta sırada ne var?” diye sorun.', 'rutin-karti.html'],
    ['Davranışı övün, çocuğu değil', '“Aferin” yerine “Oyuncaklarını kutuya koydun, oda ferahladı.” Tarif eden övgü davranışı pekiştirir.', 'yildiz-cizelgesi.html'],
    ['Önce bağ, sonra yön', 'Göz hizasına inin, dokunun, sonra yönergeyi verin. Uzaktan bağırılan cümleler çoğu zaman duyulmaz.', 'yazi-ofke-nobetleri.html'],
    ['Yemekte baskı yok', 'Siz ne ve ne zaman yeneceğine, çocuk ne kadar yiyeceğine karar verir. Israr, seçiciliği artırır.', 'yazi-yemek-secme.html'],
    ['Birlikte nefes alın', 'Sakin anlarda “balon nefesi” çalışın; kriz anında çocuğunuz bu beceriyi kullanabilir hale gelir.', 'sakinlesme-kosesi.html'],
    ['Günde 10 dakika özel zaman', 'Telefonsuz, yönlendirmesiz, oyunu çocuğun seçtiği 10 dakika; kardeş kıskançlığına ve davranış sorunlarına iyi gelir.', 'oyun-onerileri.html'],
    ['Uyku saatini sabitleyin', 'Hafta sonu dahil, yatma saatinin bir saatten fazla oynamaması uykuya dalmayı kolaylaştırır.', 'uyku-ihtiyaci.html']
  ];
  var tip = $('#dailyTip');
  if (tip) {
    var day = Math.floor(Date.now() / 864e5), ti = day % TIPS.length;
    var showTip = function () {
      var t = TIPS[ti]; $('#tipTitle', tip).textContent = t[0]; $('#tipText', tip).textContent = t[1]; $('#tipLink', tip).href = t[2];
    };
    showTip();
    $('#tipNext', tip).addEventListener('click', function () { ti = (ti + 1) % TIPS.length; showTip(); });
  }

  /* Ana sayfa: "size uygun yol" bulucu */
  var finder = $('#finder');
  if (finder) {
    var MAP = {
      okul: [['Yazı', 'Anaokuluna uyumda 3 altın kural', 'yazi-anaokuluna-uyum.html'], ['Araç', 'Anaokuluna uyum kontrol listesi', 'okula-uyum-listesi.html'], ['Araç', 'Vedalaşma için geçiş zamanlayıcısı', 'gecis-zamanlayici.html']],
      ofke: [['Yazı', 'Öfke nöbeti anında ne yapmalı?', 'yazi-ofke-nobetleri.html'], ['Araç', 'Öfke nöbeti günlüğü', 'ofke-gunlugu.html'], ['Araç', 'Sakinleşme köşesi: nefes ve duygu kartları', 'sakinlesme-kosesi.html']],
      uyku: [['Yazı', 'Sakin bir yatma rutini nasıl kurulur?', 'yazi-uyku-rutini.html'], ['Araç', 'Uyku ihtiyacı hesaplayıcı', 'uyku-ihtiyaci.html'], ['Araç', 'Resimli akşam rutini kartı', 'rutin-karti.html']],
      kardes: [['Yazı', 'Yeni kardeş geliyor: kıskançlığa hazırlık', 'yazi-kardes-kiskancligi.html'], ['Araç', 'Birlikte oynanacak oyun fikirleri', 'oyun-onerileri.html'], ['Araç', 'Duygu kartları', 'sakinlesme-kosesi.html']],
      tuvalet: [['Yazı', 'Tuvalet eğitimi: doğru zaman, doğru yaklaşım', 'yazi-tuvalet-egitimi.html'], ['Araç', 'Tuvalet eğitimine hazırlık testi', 'tuvalet-egitimi-hazirlik.html'], ['Araç', 'Yıldız çizelgesi', 'yildiz-cizelgesi.html']],
      ekran: [['Yazı', 'Ekranı azaltırken kriz yaşamamak', 'yazi-ekran-suresi.html'], ['Araç', 'Ekran süresi rehberi', 'ekran-suresi.html'], ['Araç', 'Ekransız oyun fikirleri', 'oyun-onerileri.html']],
      sinir: [['Yazı', 'Sınır koymak: kararlı ve şefkatli', 'yazi-sinir-koymak.html'], ['Araç', 'Yıldız çizelgesi', 'yildiz-cizelgesi.html'], ['Araç', 'Geçiş zamanlayıcısı', 'gecis-zamanlayici.html']],
      yemek: [['Yazı', 'Yemek seçen çocuk: baskısız sofra', 'yazi-yemek-secme.html'], ['Araç', 'Resimli yemek rutini kartı', 'rutin-karti.html'], ['Araç', '0–6 yaş gelişim rehberi', 'gelisim-rehberi.html']]
    };
    $$('#finderChips button', finder).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#finderChips button', finder).forEach(function (x) { x.classList.remove('active'); }); b.classList.add('active');
        var res = $('#finderResult', finder), arr = MAP[b.getAttribute('data-k')];
        res.innerHTML = arr.map(function (a) { return '<a href="' + a[2] + '"><small>' + a[0] + '</small><strong>' + a[1] + '</strong></a>'; }).join('') ;
        res.classList.remove('show'); void res.offsetWidth; res.classList.add('show');
        $('#finderCta', finder).classList.remove('is-hidden');
      });
    });
  }

  /* Ana sayfa: mit / gerçek kartları */
  $$('.myth').forEach(function (m) {
    m.setAttribute('tabindex', '0'); m.setAttribute('role', 'button');
    var f = function () { m.classList.toggle('flipped'); };
    m.addEventListener('click', f); m.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
  });

  /* Sayaçlar */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; co.unobserve(x.target);
        var el = x.target, end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', t0 = performance.now();
        (function step(t) { var p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
      });
    });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* Randevu formu: doğrulama, taslak, e-posta alternatifi */
  var form = $('#tanismaForm');
  if (form) {
    var DK = 'mk_form_taslak';
    try {
      var d = JSON.parse(ls(DK) || 'null');
      if (d) { ['ad', 'yas', 'not', 'kaynak'].forEach(function (k) { if (d[k] && form[k]) form[k].value = d[k]; });
        $$('input[name=konu],input[name=zaman]', form).forEach(function (c) { c.checked = (d.c || []).indexOf(c.name + ':' + c.value) > -1; }); }
    } catch (e) {}
    form.addEventListener('input', function () {
      ls(DK, JSON.stringify({ ad: form.ad.value, yas: form.yas.value, not: form.not.value, kaynak: form.kaynak.value,
        c: $$('input[name=konu]:checked,input[name=zaman]:checked', form).map(function (c) { return c.name + ':' + c.value; }) }));
      var n = $('#notSay'); if (n) n.textContent = form.not.value.length + ' / 500';
    });
    form.addEventListener('submit', function (e) {
      var bad = ['ad', 'yas'].filter(function (k) { return !form[k].value.trim(); });
      bad.forEach(function (k) { form[k].setAttribute('aria-invalid', 'true'); });
      if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); form[bad[0]].focus(); toast('Lütfen adınızı ve çocuğunuzun yaşını yazın.'); }
    }, true);
    var mb = $('#mailGonder');
    if (mb) mb.addEventListener('click', function () {
      if (!form.ad.value.trim() || !form.yas.value.trim()) { toast('Lütfen adınızı ve çocuğunuzun yaşını yazın.'); return; }
      if (!form.kvkk.checked) { toast('Lütfen KVKK onay kutusunu işaretleyin.'); return; }
      var konular = $$('input[name=konu]:checked', form).map(function (c) { return c.value; });
      var zaman = $$('input[name=zaman]:checked', form).map(function (c) { return c.value; });
      var body = 'Merhaba Mehtap Hanım,\n\nÜcretsiz tanışma görüşmesi almak istiyorum.\n\nAd Soyad: ' + form.ad.value.trim() + '\nÇocuğumun yaşı: ' + form.yas.value.trim() +
        '\nKonu: ' + (konular.join(', ') || '-') + '\nUygun zaman: ' + (zaman.join(', ') || '-') + (form.not.value.trim() ? '\nKısaca: ' + form.not.value.trim() : '') + '\nBeni nereden duydunuz: ' + form.kaynak.value;
      location.href = 'mailto:' + ((window.SITE || {}).email || '') + '?subject=' + encodeURIComponent('Tanışma görüşmesi talebi') + '&body=' + encodeURIComponent(body);
    });
    $$('input', form).forEach(function (i) { i.addEventListener('input', function () { i.removeAttribute('aria-invalid'); }); });
  }

  /* PWA: service worker + ana ekrana ekleme */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  var deferred, ib = $('#installBanner');
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (ib && !ls('mk_install_x') && /araclar|rutin|yildiz|sakin|gecis|oyun|ofke|uyku|ekran/.test(location.pathname)) ib.classList.add('show');
  });
  if (ib) {
    $('#installBtn').addEventListener('click', function () { if (deferred) { deferred.prompt(); deferred = null; } ib.classList.remove('show'); });
    $('#installClose').addEventListener('click', function () { ib.classList.remove('show'); ls('mk_install_x', '1'); });
  }

  /* Konfeti (araçlarda kullanılır) */
  window.confetti = function () {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('div'), cols = ['#d9714f', '#f4b58c', '#2c6e68', '#a9c8bb', '#f6d365'];
    c.className = 'confetti';
    for (var i = 0; i < 70; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * .6 + 's'; p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
      c.appendChild(p);
    }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 3600);
  };
})();
