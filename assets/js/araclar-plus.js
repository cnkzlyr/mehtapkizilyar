/* Ek ebeveyn araçları: rutin kartı, yıldız çizelgesi, nefes & duygu kartları, geçiş zamanlayıcısı, oyun fikirleri.
   Tüm veriler yalnızca tarayıcıda (localStorage) tutulur. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(m) { if (window.toast) window.toast(m); }
  var audioCtx;
  function tone(freq, dur, vol) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime;
      o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .15, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + (dur || .8));
      o.start(t); o.stop(t + (dur || .8) + .05);
    } catch (e) {}
  }
  function chime() { tone(659, 1.2, .18); setTimeout(function () { tone(784, 1.2, .16); }, 220); setTimeout(function () { tone(1047, 1.6, .14); }, 440); }

  /* ---------- Rutin kartı ---------- */
  var PALET = {
    sabah: [['🛏️', 'Uyan, gerin'], ['🚽', 'Tuvalet'], ['🧼', 'El-yüz yıka'], ['🪥', 'Diş fırçala'], ['👕', 'Giyin'], ['🥣', 'Kahvaltı'], ['💇', 'Saç tara'], ['🧦', 'Çorap & ayakkabı'], ['🎒', 'Çantanı al'], ['🧥', 'Montunu giy'], ['🤗', 'Sarılma & veda'], ['💧', 'Su iç']],
    aksam: [['🧸', 'Oyuncakları topla'], ['🍽️', 'Akşam yemeği'], ['📵', 'Ekran kapanır'], ['🛁', 'Banyo'], ['🩲', 'Pijama giy'], ['🪥', 'Diş fırçala'], ['🚽', 'Tuvalet'], ['📖', 'Kitap oku'], ['💬', 'Günü konuş'], ['🤗', 'Sarılma'], ['🌙', 'Işıklar kapanır'], ['💧', 'Su iç']],
    yemek: [['🧼', 'Ellerini yıka'], ['🍴', 'Sofrayı kur'], ['🪑', 'Sandalyene otur'], ['🥗', 'Tadına bak'], ['🗣️', 'Sohbet et'], ['🙏', 'Teşekkür et'], ['🍽️', 'Tabağını götür'], ['🧽', 'Masayı sil']],
    okul: [['👟', 'Ayakkabıları çıkar'], ['🧥', 'Montu as'], ['🧼', 'Ellerini yıka'], ['🍎', 'Ara öğün'], ['🎒', 'Çantayı boşalt'], ['💬', 'Okulu anlat'], ['🧩', 'Serbest oyun'], ['🌳', 'Dışarı çık']]
  };
  var VARSAYILAN = {
    sabah: ['Uyan, gerin', 'Tuvalet', 'El-yüz yıka', 'Giyin', 'Kahvaltı', 'Diş fırçala', 'Çantanı al'],
    aksam: ['Oyuncakları topla', 'Banyo', 'Pijama giy', 'Diş fırçala', 'Kitap oku', 'Sarılma', 'Işıklar kapanır'],
    yemek: ['Ellerini yıka', 'Sandalyene otur', 'Tadına bak', 'Sohbet et', 'Tabağını götür'],
    okul: ['Ayakkabıları çıkar', 'Ellerini yıka', 'Ara öğün', 'Okulu anlat', 'Serbest oyun']
  };
  var BASLIK = { sabah: 'Sabah Rutinim ☀️', aksam: 'Akşam Rutinim 🌙', yemek: 'Yemek Zamanı 🍽️', okul: 'Okuldan Dönünce 🎒' };
  var rk = $('rutinKart');
  if (rk) {
    var RK = 'mk_rutin_v1', st = store(RK) || { tur: 'sabah', ad: '', liste: {} }, uygulama = false;
    var find = function (tur, l) { var all = PALET[tur]; for (var k in PALET) all = all.concat(PALET[k]); for (var i = 0; i < all.length; i++) if (all[i][1] === l) return all[i]; return ['⭐', l]; };
    var liste = function () { if (!st.liste[st.tur]) st.liste[st.tur] = VARSAYILAN[st.tur].map(function (l) { return find(st.tur, l); }); return st.liste[st.tur]; };
    var save = function () { store(RK, st); };
    var draw = function () {
      $$('#rutinTur button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-t') === st.tur); });
      $('rutinAd').value = st.ad || '';
      $('rutinBaslik').textContent = (st.ad ? st.ad + '’in ' : '') + BASLIK[st.tur];
      $('rutinPalet').innerHTML = PALET[st.tur].map(function (p, i) { return '<button type="button" data-i="' + i + '"><span class="emo">' + p[0] + '</span>' + esc(p[1]) + '</button>'; }).join('');
      var L = liste();
      $('rutinAdimlar').innerHTML = L.map(function (s, i) {
        return '<li data-i="' + i + '"><i class="fa-solid fa-circle-check tick"></i><span class="emo">' + s[0] + '</span>' + esc(s[1]) +
          '<div class="ctrl no-print"><button type="button" data-a="up" aria-label="Yukarı">◀</button><button type="button" data-a="del" aria-label="Sil">✕</button><button type="button" data-a="down" aria-label="Aşağı">▶</button></div></li>';
      }).join('') || '<li style="grid-column:1/-1;border-style:dashed">Yukarıdan adım ekleyin</li>';
      $('rutinBilgi').textContent = L.length + ' adım' + (L.length > 8 ? ' · biraz uzun olabilir' : '');
      $$('#rutinAdimlar .ctrl').forEach(function (c) { c.style.display = uygulama ? 'none' : ''; });
    };
    $$('#rutinTur button').forEach(function (b) { b.addEventListener('click', function () { st.tur = b.getAttribute('data-t'); save(); draw(); }); });
    $('rutinAd').addEventListener('input', function () { st.ad = this.value.trim(); save(); draw(); });
    $('rutinPalet').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var L = liste(); if (L.length >= 12) { toast('En fazla 12 adım ekleyebilirsiniz'); return; }
      L.push(PALET[st.tur][+b.getAttribute('data-i')]); save(); draw();
    });
    var ozel = function () {
      var v = $('rutinOzel').value.trim(); if (!v) return;
      liste().push(['⭐', v]); $('rutinOzel').value = ''; save(); draw();
    };
    $('rutinOzelEkle').addEventListener('click', ozel);
    $('rutinOzel').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ozel(); } });
    $('rutinAdimlar').addEventListener('click', function (e) {
      var li = e.target.closest('li[data-i]'); if (!li) return;
      var i = +li.getAttribute('data-i'), L = liste(), b = e.target.closest('button');
      if (uygulama) {
        li.classList.toggle('done');
        if ($$('#rutinAdimlar li.done').length === L.length) { window.confetti && window.confetti(); chime(); toast('Harika! Rutini tamamladın 🎉'); }
        return;
      }
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'del') L.splice(i, 1);
      else if (a === 'up' && i > 0) L.splice(i - 1, 0, L.splice(i, 1)[0]);
      else if (a === 'down' && i < L.length - 1) L.splice(i + 1, 0, L.splice(i, 1)[0]);
      save(); draw();
    });
    $('rutinMod').addEventListener('click', function () {
      uygulama = !uygulama;
      this.innerHTML = uygulama ? '<i class="fa-solid fa-pen"></i> Düzenleme modu' : '<i class="fa-solid fa-hand-pointer"></i> Uygulama modu';
      $('rutinAlt').textContent = uygulama ? 'Yaptığın adıma dokun!' : 'Sırayla yapıyorum, bitince işaretliyorum!';
      draw(); if (uygulama) rk.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('rutinSifirla').addEventListener('click', function () { delete st.liste[st.tur]; save(); draw(); toast('Varsayılan adımlar yüklendi'); });
    $('rutinYazdir').addEventListener('click', function () { print(); });
    draw();
  }

  /* ---------- Yıldız çizelgesi ---------- */
  var yt = $('yTablo');
  if (yt) {
    var YK = 'mk_yildiz_v1', y = store(YK) || { ad: '', odul: '', hedef: 10, ikon: '⭐', goals: ['', '', ''], cells: {}, kutlandi: false };
    var ysave = function () { store(YK, y); };
    ['yAd', 'yOdul', 'yHedef', 'yIkon'].forEach(function (id) {
      var k = { yAd: 'ad', yOdul: 'odul', yHedef: 'hedef', yIkon: 'ikon' }[id];
      $(id).value = y[k]; $(id).addEventListener('input', function () { y[k] = id === 'yHedef' ? +this.value : this.value; ysave(); ydraw(); });
    });
    var ytotal = function () { var n = 0; for (var k in y.cells) if (y.cells[k]) n++; return n; };
    var ydraw = function (pulse) {
      $('yBaslik').textContent = (y.ad ? y.ad + '’in ' : '') + 'Yıldız Çizelgesi';
      var tb = yt.tBodies[0];
      tb.innerHTML = y.goals.map(function (g, gi) {
        var row = '<td class="goal"><input type="text" maxlength="40" data-g="' + gi + '" value="' + esc(g) + '" placeholder="Davranış ' + (gi + 1) + '" aria-label="Davranış ' + (gi + 1) + '"></td>';
        for (var d = 0; d < 7; d++) {
          var on = y.cells[gi + '-' + d];
          row += '<td><button type="button" class="star-cell' + (on ? ' on' : '') + (pulse === gi + '-' + d ? '' : '') + '" data-c="' + gi + '-' + d + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'][d] + '">' + (on ? y.ikon : '') + '</button></td>';
        }
        return '<tr>' + row + '</tr>';
      }).join('');
      var n = ytotal();
      $('yToplam').textContent = y.ikon + ' ' + n + ' / ' + y.hedef;
      $('yBar').style.width = Math.min(100, n / y.hedef * 100) + '%';
      $('yOdulMetin').textContent = n >= y.hedef ? '🎉 Hedefe ulaşıldı! ' + (y.odul || '') : (y.odul ? 'Ödül: ' + y.odul : '');
    };
    yt.addEventListener('click', function (e) {
      var b = e.target.closest('.star-cell'); if (!b) return;
      var c = b.getAttribute('data-c'); y.cells[c] = !y.cells[c];
      if (y.cells[c]) tone(880, .35, .08);
      ysave(); ydraw();
      if (ytotal() >= y.hedef && !y.kutlandi) { y.kutlandi = true; ysave(); window.confetti && window.confetti(); chime(); toast('Hedefe ulaştınız, kutlama zamanı! 🎉'); }
      if (ytotal() < y.hedef) { y.kutlandi = false; ysave(); }
    });
    yt.addEventListener('input', function (e) { var g = e.target.getAttribute('data-g'); if (g !== null) { y.goals[+g] = e.target.value; ysave(); } });
    $$('[data-ornek]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = y.goals.indexOf(''); if (i < 0) { toast('Üç davranış dolu; birini silip tekrar deneyin'); return; }
        y.goals[i] = b.getAttribute('data-ornek'); ysave(); ydraw();
      });
    });
    $('yYeniHafta').addEventListener('click', function () {
      if (!confirm('Bu haftanın yıldızları silinsin mi? Davranışlar ve ödül korunur.')) return;
      y.cells = {}; y.kutlandi = false; ysave(); ydraw(); toast('Yeni hafta başladı');
    });
    ydraw();
  }

  /* ---------- Nefes egzersizi ---------- */
  var nd = $('nefesDaire');
  if (nd) {
    var MODES = {
      balon: { d: 'Karnına bir balon hayal et. Burnundan nefes alıp balonu şişir, ağzından yavaşça söndür.', p: [['Balonu şişir…', 4, 'in'], ['Yavaşça söndür…', 5, 'out']] },
      kutu: { d: 'Parmağınla havada bir kare çiz: her kenarda 4’e kadar say. 5–6 yaş için uygundur.', p: [['Nefes al', 4, 'in'], ['Tut', 4, 'hold'], ['Nefes ver', 4, 'out'], ['Bekle', 4, 'rest']] },
      mum: { d: 'Bir elin çiçek, öbür elin mum. Önce çiçeği kokla, sonra mumu söndürmeden yavaşça üfle.', p: [['🌸 Çiçeği kokla', 3, 'in'], ['🕯️ Mumu üfle', 5, 'out']] }
    };
    var mode = 'balon', running = false, timers = [], ROUNDS = 5;
    var setMode = function (m) {
      mode = m; $$('#nefesTur button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-m') === m); });
      $('nefesAciklama').textContent = MODES[m].d;
    };
    var stop = function () {
      running = false; timers.forEach(clearTimeout); timers = [];
      nd.className = 'breath-circle'; nd.style.transitionDuration = ''; nd.textContent = 'Hazır mısın?';
      $('nefesSayac').innerHTML = '&nbsp;'; $('nefesBasla').innerHTML = '<i class="fa-solid fa-play"></i> Başla'; $('nefesTur2').textContent = '';
    };
    var run = function () {
      running = true; $('nefesBasla').innerHTML = '<i class="fa-solid fa-stop"></i> Durdur';
      var P = MODES[mode].p, t = 0, sound = $('nefesSes').checked;
      for (var r = 0; r < ROUNDS; r++) {
        P.forEach(function (ph, pi) {
          (function (round, ph, at) {
            timers.push(setTimeout(function () {
              nd.textContent = ph[0]; nd.style.transitionDuration = ph[1] + 's';
              nd.className = 'breath-circle' + (ph[2] === 'in' || ph[2] === 'hold' ? ' in' : '');
              $('nefesTur2').textContent = 'Tur ' + (round + 1) + ' / ' + ROUNDS;
              if (sound) tone(ph[2] === 'in' ? 440 : ph[2] === 'out' ? 330 : 392, .5, .06);
              for (var s = 0; s < ph[1]; s++) (function (s) { timers.push(setTimeout(function () { $('nefesSayac').textContent = s + 1; }, s * 1000)); })(s);
            }, at * 1000));
          })(r, ph, t);
          t += ph[1];
        });
      }
      timers.push(setTimeout(function () { stop(); nd.textContent = 'Aferin, çok sakinsin 💛'; chime(); }, t * 1000));
    };
    $$('#nefesTur button').forEach(function (b) { b.addEventListener('click', function () { stop(); setMode(b.getAttribute('data-m')); }); });
    $('nefesBasla').addEventListener('click', function () { running ? stop() : run(); });
    setMode('balon');
  }

  /* ---------- Duygu kartları ---------- */
  var dg = $('duyguGrid');
  if (dg) {
    var DUYGU = [
      ['😊', 'Mutlu', 'Yüzüm gülüyor, içim kıpır kıpır.', 'Bu duyguyu birlikte fark edin: “Çok mutlu görünüyorsun, ne oldu anlatır mısın?”', ['Mutluluğu paylaş: birine sarıl', 'Ne iyi geldiğini resmini çiz']],
      ['😢', 'Üzgün', 'Gözlerim doluyor, sarılmak istiyorum.', '“Üzüldün. Buradayım.” Hemen neşelendirmeye çalışmadan yanında kalın.', ['Sarılmak ister misin?', 'Sevdiğin oyuncağına sarıl', 'Ağlamak da iyi gelir']],
      ['😠', 'Kızgın', 'Yüzüm ısınıyor, yumruklarım sıkılıyor.', '“Çok kızdın. Kızmak olur, vurmak olmaz.” Önce bedeni sakinleştirin, sonra konuşun.', ['Balon nefesi yap', 'Yastığı sık', 'Ayaklarını yere vur', 'Kızgınlığını çiz']],
      ['😨', 'Korkmuş', 'Kalbim hızlı atıyor, saklanmak istiyorum.', 'Korkuyu küçümsemeyin: “Korktun. Ben yanındayım, güvendesin.”', ['Elimi tut', 'Yavaş nefes al', 'Korkuya bir isim ver']],
      ['😟', 'Endişeli', 'Karnım kasılıyor, aklım hep o şeyde.', '“Ne olacağını merak ediyorsun.” Neler olacağını basitçe, sırasıyla anlatın.', ['Ne olacağını resimle anlat', 'Kum saatini izle', 'Güvendiğin oyuncağı yanına al']],
      ['😤', 'Hayal kırıklığı', 'İstediğim olmadı, her şey zor geliyor.', '“Çok istemiştin, olmadı. Bu çok zor.” Çözümden önce duyguyu kabul edin.', ['Mola ver, sonra tekrar dene', '“Yardım eder misin?” de', 'Başka bir yol bul']],
      ['😳', 'Utanmış', 'Yüzüm kızarıyor, kimse bakmasın istiyorum.', 'Kalabalıktan uzaklaştırın, sonra sessizce konuşun. Utancı başkalarının önünde dile getirmeyin.', ['Biraz kenara çekil', 'Ebeveyninin kulağına fısılda']],
      ['😒', 'Kıskanç', 'Benim de olsun istiyorum, içim sızlıyor.', '“Kardeşinle çok ilgilendiğimi görünce kıskandın.” Duygu kabul edilir, davranış yönlendirilir.', ['Anneyle/babayla özel 10 dakika', 'Duygunu sözle anlat']],
      ['😴', 'Yorgun', 'Gözlerim kapanıyor, her şey sinirimi bozuyor.', 'Yorgunken çatışmalar artar. Sorunları çözmeye çalışmadan önce dinlenmeyi öncelikleyin.', ['Sessiz köşede uzan', 'Su iç', 'Erken yatmayı dene']],
      ['😮', 'Şaşırmış', 'Gözlerim kocaman oldu, ağzım açık kaldı.', 'Merakı destekleyin: “Bunu hiç beklemiyordun, değil mi?”', ['Ne olduğunu birlikte keşfet', 'Soru sor']],
      ['🥰', 'Sevilmiş', 'İçim sıcacık, güvende hissediyorum.', 'Bu anları adlandırın: “Sarıldığımızda içim ısınıyor, seninki de mi?”', ['Teşekkür et', 'Sen de birine iyilik yap']],
      ['😌', 'Sakin', 'Bedenim yumuşak, nefesim yavaş.', 'Sakin anlarda sakinleşme becerilerini çalışın; kriz anında kullanılabilir hale gelir.', ['Nefes oyununu prova et', 'Kitap oku']]
    ];
    dg.innerHTML = DUYGU.map(function (d, i) { return '<button type="button" class="emo-card" data-i="' + i + '"><span class="emo">' + d[0] + '</span><strong>' + d[1] + '</strong></button>'; }).join('');
    dg.addEventListener('click', function (e) {
      var b = e.target.closest('.emo-card'); if (!b) return;
      $$('.emo-card', dg).forEach(function (x) { x.classList.toggle('active', x === b); });
      var d = DUYGU[+b.getAttribute('data-i')], out = $('duyguDetay');
      out.innerHTML = '<h3>' + d[0] + ' ' + d[1] + '</h3><p><strong>Bedenimde:</strong> ' + d[2] + '</p><p><strong>Ebeveyn için:</strong> ' + d[3] + '</p><p style="margin-bottom:6px"><strong>Ne yapabilirim?</strong></p>' +
        d[4].map(function (x) { return '<span class="tag">' + x + '</span>'; }).join('');
      out.classList.add('show');
    });
  }

  /* ---------- Geçiş zamanlayıcısı ---------- */
  var ring = $('zRing');
  if (ring) {
    var C = 2 * Math.PI * 88, fg = $('zFg'), dur = 300, left = 300, endAt = 0, tick = null, warned = false;
    fg.style.strokeDasharray = C;
    var fmt = function (s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    var paint = function () {
      $('zKalan').textContent = fmt(left);
      fg.style.strokeDashoffset = C * (1 - left / dur);
      fg.style.stroke = left / dur < .2 ? 'var(--coral)' : left / dur < .5 ? 'var(--peach)' : 'var(--teal-3)';
      document.title = (tick ? fmt(left) + ' · ' : '') + 'Geçiş Zamanlayıcısı';
    };
    var stopT = function () { clearInterval(tick); tick = null; $('zBasla').innerHTML = '<i class="fa-solid fa-play"></i> ' + (left < dur && left > 0 ? 'Devam' : 'Başlat'); };
    var setDur = function (m) { stopT(); dur = left = m * 60; warned = false; ring.classList.remove('done'); paint(); $('zBasla').innerHTML = '<i class="fa-solid fa-play"></i> Başlat';
      $$('#zSureler button').forEach(function (b) { b.classList.toggle('active', +b.getAttribute('data-m') === m); }); };
    $$('#zEtiketler button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#zEtiketler button').forEach(function (x) { x.classList.toggle('active', x === b); });
        $('zEtiket').textContent = b.getAttribute('data-l'); setDur(+b.getAttribute('data-m'));
      });
    });
    $$('#zSureler button').forEach(function (b) { b.addEventListener('click', function () { setDur(+b.getAttribute('data-m')); }); });
    $('zBasla').addEventListener('click', function () {
      if (tick) { stopT(); return; }
      if (left <= 0) setDur(dur / 60);
      try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume && audioCtx.resume(); } catch (e) {}
      endAt = Date.now() + left * 1000; $('zBasla').innerHTML = '<i class="fa-solid fa-pause"></i> Duraklat';
      tick = setInterval(function () {
        left = (endAt - Date.now()) / 1000;
        if (!warned && left <= 60 && dur > 90 && $('zUyari').checked) { warned = true; tone(587, .6, .1); toast('1 dakika kaldı'); }
        if (left <= 0) { left = 0; stopT(); ring.classList.add('done'); $('zBasla').innerHTML = '<i class="fa-solid fa-play"></i> Yeniden'; if ($('zSes').checked) chime(); toast('Süre doldu: ' + $('zEtiket').textContent); }
        paint();
      }, 200);
    });
    $('zSifirla').addEventListener('click', function () { setDur(dur / 60); });
    $('zTam').addEventListener('click', function () {
      if (ring.requestFullscreen && !document.fullscreenElement) ring.requestFullscreen().catch(function () { ring.classList.toggle('timer-full'); });
      else if (document.fullscreenElement) document.exitFullscreen();
      else ring.classList.toggle('timer-full');
    });
    ring.addEventListener('click', function (e) { if (ring.classList.contains('timer-full') && e.target === ring) ring.classList.remove('timer-full'); });
    paint();
  }

  /* ---------- Oyun fikirleri ---------- */
  var ol = $('oListe');
  if (ol) {
    // [emoji, ad, açıklama, yaşlar (1=1–2, 3=3–4, 5=5–6), yer (ev/dis/her), enerji, malzeme, süre]
    var OYUN = [
      ['🫧', 'Köpük avı', 'Sabun köpüğü üfleyin; çocuk patlatsın, sonra rolleri değiştirin.', [1, 3], 'her', 'hareketli', 'Köpük', '10 dk'],
      ['📦', 'Kutu treni', 'Karton kutuları birbirine bağlayıp oyuncakları yolculuğa çıkarın.', [1, 3], 'ev', 'sakin', 'Karton kutu, ip', '20 dk'],
      ['🧺', 'Çamaşır eşleştirme', 'Çorapları renk ve desene göre eşleştirin. Hem yardım hem oyun!', [1, 3], 'ev', 'sakin', 'Çoraplar', '10 dk'],
      ['🫙', 'Ses kutuları', 'Kapaklı kaplara pirinç, nohut, makarna koyun; sesleri tahmin edin.', [1, 3], 'ev', 'sakin', 'Kavanoz, bakliyat', '10 dk'],
      ['🧽', 'Su transferi', 'Sünger ile bir kaptaki suyu diğerine taşıyın. Küçük kas becerisi için harika.', [1, 3], 'her', 'sakin', 'İki kap, sünger', '15 dk'],
      ['🙈', 'Cee-ee kutusu', 'Bir örtünün altına oyuncak saklayın: “Nerede? İşte burada!”', [1], 'ev', 'sakin', 'Örtü, oyuncak', '5 dk'],
      ['🐻', 'Hayvan yürüyüşü', 'Ayı gibi dört ayak, tavşan gibi zıpla, yengeç gibi yan yürü.', [1, 3, 5], 'her', 'hareketli', 'Yok', '10 dk'],
      ['🎵', 'Dans et – donakal', 'Müzik çalarken dans, durunca heykel olun. Öz denetimi de çalıştırır.', [3, 5], 'ev', 'hareketli', 'Müzik', '10 dk'],
      ['🔦', 'Fener avı', 'Odayı karartın, fenerle duvara gölge hayvanlar yapın veya saklı oyuncak arayın.', [3, 5], 'ev', 'sakin', 'El feneri', '15 dk'],
      ['🧸', 'Oyuncak doktoru', 'Oyuncaklar hasta! Muayene edin, bandaj sarın. Doktor korkusuna da iyi gelir.', [3, 5], 'ev', 'sakin', 'Peçete, bant', '20 dk'],
      ['🍳', 'Mutfak yardımcısı', 'Salata yırtma, hamur yoğurma, sebze yıkama… Yemek seçen çocuklar için de birebir.', [3, 5], 'ev', 'sakin', 'Mutfak malzemesi', '20 dk'],
      ['🏰', 'Battaniye kalesi', 'Sandalyeler ve battaniyeyle kale kurun; içeride fenerle kitap okuyun.', [3, 5], 'ev', 'sakin', 'Battaniye, sandalye', '30 dk'],
      ['🧩', 'Hazine avı', 'Resimli ipuçlarıyla evde saklı bir “hazineye” ulaşın.', [3, 5], 'ev', 'hareketli', 'Kâğıt, kalem', '20 dk'],
      ['🎨', 'Kocaman resim', 'Yere büyük kâğıt serin, çocuğun vücut hatlarını çizip birlikte boyayın.', [3, 5], 'ev', 'sakin', 'Büyük kâğıt, boya', '30 dk'],
      ['🍃', 'Doğa koleksiyonu', 'Yaprak, taş, dal toplayın; büyükten küçüğe dizin veya kolaj yapın.', [1, 3, 5], 'dis', 'hareketli', 'Poşet', '30 dk'],
      ['🖍️', 'Tebeşir yolu', 'Yere tebeşirle yol, seksek, labirent çizin; arabalar yolda yarışsın.', [3, 5], 'dis', 'hareketli', 'Tebeşir', '20 dk'],
      ['🐜', 'Böcek dedektifi', 'Bir büyüteçle bahçede böcek arayın; ne gördüğünüzü çizin.', [3, 5], 'dis', 'sakin', 'Büyüteç (isteğe bağlı)', '20 dk'],
      ['🎯', 'Hedef atışı', 'Kovaya top, sepete çorap topu atın. Her sayıda bir adım geri.', [1, 3, 5], 'her', 'hareketli', 'Kova, top', '15 dk'],
      ['🧘', 'Hayvan yogası', 'Kedi, köpek, kelebek, ağaç pozları. Akşam sakinleşmesi için iyi.', [3, 5], 'ev', 'sakin', 'Yok', '10 dk'],
      ['📚', 'Hikâyeyi sen bitir', 'Bir masal başlatın, kritik anda durun: “Sonra ne oldu sence?”', [3, 5], 'her', 'sakin', 'Yok', '15 dk'],
      ['🎭', 'Kukla tiyatrosu', 'Çoraplardan kukla yapın; zor durumları (okula gitmek, paylaşmak) canlandırın.', [3, 5], 'ev', 'sakin', 'Çorap, kalem', '30 dk'],
      ['🔤', 'Ses avı', '“Evde /m/ ile başlayan neler var?” Okuma öncesi ses farkındalığı.', [5], 'ev', 'hareketli', 'Yok', '10 dk'],
      ['🔢', 'Market oyunu', 'Oyuncak market kurun, kâğıt paralarla alışveriş yapın.', [3, 5], 'ev', 'sakin', 'Kâğıt para, ürünler', '25 dk'],
      ['🌱', 'Fasulye filizlendir', 'Islak pamukta fasulye çimlendirin, her gün boyunu ölçün.', [3, 5], 'ev', 'sakin', 'Fasulye, pamuk, kap', '5 dk / gün'],
      ['🧊', 'Buzdan kurtarma', 'Küçük oyuncakları suyla dondurun; ılık su ve kaşıkla kurtarın.', [3, 5], 'her', 'sakin', 'Buz kalıbı', '20 dk'],
      ['🎲', 'Renk avı', 'Zar yerine renk kartı çekin; o renkte bir şey bulup getirin.', [1, 3], 'ev', 'hareketli', 'Renkli kâğıtlar', '10 dk'],
      ['🦶', 'Duyu yolu', 'Yere havlu, yastık, alüminyum folyo serin; çıplak ayakla yürüyün.', [1, 3], 'ev', 'hareketli', 'Evdeki kumaşlar', '10 dk'],
      ['🗣️', 'Ben kimim?', 'Bir hayvanı taklit edin, diğerleri tahmin etsin.', [3, 5], 'her', 'hareketli', 'Yok', '10 dk'],
      ['🧱', 'En yüksek kule', 'Bloklarla kule yapın, yıkılınca gülün. Kaybetmeyle baş etmeyi de öğretir.', [1, 3, 5], 'ev', 'sakin', 'Blok / bardak', '15 dk'],
      ['🛝', 'Parkta engel parkuru', 'Kaydıraktan kay, banka dokun, ağaca koş: sırayı çocuk belirlesin.', [3, 5], 'dis', 'hareketli', 'Yok', '20 dk'],
      ['🎈', 'Balon voleybolu', 'Balonu yere düşürmeden havada tutun. Evde güvenli hareket.', [1, 3, 5], 'ev', 'hareketli', 'Balon', '10 dk'],
      ['✂️', 'Makas atölyesi', 'Eski dergilerden resim kesip kendi kitabınızı yapın.', [5], 'ev', 'sakin', 'Çocuk makası, dergi', '30 dk'],
      ['🕵️', 'Ben görüyorum', '“Gözüm kırmızı ve yuvarlak bir şey görüyor…” Bekleme anları için ideal.', [3, 5], 'her', 'sakin', 'Yok', '5 dk'],
      ['🌧️', 'Yağmur çizmesi', 'Yağmur sonrası su birikintilerinde zıplayın, yaprak kayıkları yüzdürün.', [1, 3, 5], 'dis', 'hareketli', 'Çizme', '20 dk'],
      ['🧺', 'Piknik oyunu', 'Salona örtü serin; oyuncaklarla piknik yapın, sırayla “ikram” edin.', [1, 3], 'ev', 'sakin', 'Örtü, oyuncak tabak', '20 dk'],
      ['🎤', 'Röportaj', 'Kaşığı mikrofon yapın: “Bugün en sevdiğin an neydi?” Sonra rol değiştirin.', [3, 5], 'ev', 'sakin', 'Kaşık', '10 dk']
    ];
    var FK = 'mk_oyun_fav', fav = store(FK) || [];
    var yasTxt = function (a) { return a.map(function (x) { return { 1: '1–2', 3: '3–4', 5: '5–6' }[x]; }).join(', ') + ' yaş'; };
    var filtered = function () {
      var ya = $('oYas').value, ye = $('oYer').value, en = $('oEnerji').value, fo = $('oFav').checked;
      return OYUN.map(function (o, i) { return [o, i]; }).filter(function (p) {
        var o = p[0];
        return (!ya || o[3].indexOf(+ya) > -1) && (!ye || o[4] === ye || o[4] === 'her') && (!en || o[5] === en) && (!fo || fav.indexOf(p[1]) > -1);
      });
    };
    var card = function (o, i) {
      var f = fav.indexOf(i) > -1;
      return '<article class="card game-card"><div class="top"><span class="emo">' + o[0] + '</span><button type="button" class="fav' + (f ? ' on' : '') + '" data-f="' + i + '" aria-pressed="' + f + '" aria-label="Favorilere ekle"><i class="fa-' + (f ? 'solid' : 'regular') + ' fa-heart"></i></button></div>' +
        '<h3 style="margin-top:10px">' + o[1] + '</h3><p>' + o[2] + '</p><div class="tags"><span class="tag">' + yasTxt(o[3]) + '</span><span class="tag">' + ({ ev: 'Evde', dis: 'Dışarıda', her: 'Her yerde' })[o[4]] + '</span><span class="tag">' + (o[5] === 'sakin' ? 'Sakin' : 'Hareketli') + '</span><span class="tag">⏱ ' + o[7] + '</span></div><p class="small muted" style="margin:6px 0 0">Malzeme: ' + o[6] + '</p></article>';
    };
    var odraw = function () {
      var L = filtered();
      ol.innerHTML = L.map(function (p) { return card(p[0], p[1]); }).join('');
      $('oBos').classList.toggle('is-hidden', L.length > 0);
      $('oSay').textContent = L.length + ' oyun';
    };
    ['oYas', 'oYer', 'oEnerji', 'oFav'].forEach(function (id) { $(id).addEventListener('change', odraw); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.fav'); if (!b) return;
      var i = +b.getAttribute('data-f'), k = fav.indexOf(i);
      if (k > -1) fav.splice(k, 1); else { fav.push(i); toast('Favorilere eklendi'); }
      store(FK, fav); odraw();
      var sp = $('oSecim'); if (sp.classList.contains('show')) { var cur = sp.getAttribute('data-i'); if (cur) sp.querySelector('.fav') && pick(+cur); }
    });
    var pick = function (i) {
      var o = OYUN[i], f = fav.indexOf(i) > -1, sp = $('oSecim');
      sp.setAttribute('data-i', i);
      sp.innerHTML = '<div class="emo">' + o[0] + '</div><h3>' + o[1] + '</h3><p style="max-width:520px;margin:0 auto 10px">' + o[2] + '</p><p class="small muted">Malzeme: ' + o[6] + ' · ⏱ ' + o[7] + ' · ' + yasTxt(o[3]) + '</p>' +
        '<div class="cta-actions" style="justify-content:center"><button type="button" class="btn btn-teal btn-sm" id="oTekrar"><i class="fa-solid fa-dice"></i> Başka öner</button><button type="button" class="btn btn-outline btn-sm fav' + (f ? ' on' : '') + '" data-f="' + i + '"><i class="fa-' + (f ? 'solid' : 'regular') + ' fa-heart"></i> ' + (f ? 'Favorilerde' : 'Favorilere ekle') + '</button></div>';
      sp.classList.remove('show'); void sp.offsetWidth; sp.classList.add('show');
      $('oTekrar').addEventListener('click', rnd);
    };
    var last = -1;
    var rnd = function () {
      var L = filtered(); if (!L.length) { toast('Filtrelere uyan oyun yok'); return; }
      var p; do { p = L[Math.floor(Math.random() * L.length)]; } while (L.length > 1 && p[1] === last);
      last = p[1]; pick(p[1]); $('oSecim').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    $('oOner').addEventListener('click', rnd);
    odraw();
  }
})();
