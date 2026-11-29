/* Ebeveyn araçları – tüm hesaplamalar tarayıcıda yapılır, hiçbir veri gönderilmez. */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function store(key, val) {
    try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { return null; }
  }
  function ageMonths(dateStr) {
    var d = new Date(dateStr); if (isNaN(d)) return null;
    var n = new Date(), m = (n.getFullYear() - d.getFullYear()) * 12 + (n.getMonth() - d.getMonth());
    if (n.getDate() < d.getDate()) m--; return m;
  }
  function ageText(m) { var y = Math.floor(m / 12), r = m % 12; return (y ? y + ' yaş ' : '') + (r || !y ? r + ' ay' : ''); }
  function readAge(prefix) {
    var bd = $(prefix + 'Dogum'), y = $(prefix + 'Yil'), a = $(prefix + 'Ay');
    if (bd && bd.value) return ageMonths(bd.value);
    var yy = parseInt(y && y.value, 10) || 0, aa = parseInt(a && a.value, 10) || 0;
    return (yy || aa) ? yy * 12 + aa : null;
  }
  function hm(min) { var h = Math.floor(min / 60), m = Math.round(min % 60); if (m === 60) { h++; m = 0; } return (h ? h + ' sa' : '') + (h && m ? ' ' : '') + (m || !h ? m + ' dk' : ''); }
  function toMin(t) { if (!t) return null; var p = t.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function fmtTime(min) { min = ((min % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = Math.round(min % 60); if (m === 60) { h++; m = 0; } return String(h % 24).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }

  /* ---------- 1. Uyku ihtiyacı ---------- */
  var SLEEP = [
    { max: 3, lo: 14, hi: 17, label: '0–3 ay', src: 'NSF (2015)', note: 'Bu dönemde uyku düzensizdir; gece–gündüz ayrımı yavaş yavaş oturur. Düzenli bir saat beklemek için erkendir.' },
    { max: 11, lo: 12, hi: 16, label: '4–12 ay', src: 'AASM / AAP (2016)', note: 'Gündüz genellikle 2–3 şekerleme yapılır. Uykulu ama uyanıkken yatağa koymak kendi kendine uykuya dalmayı destekler.' },
    { max: 35, lo: 11, hi: 14, label: '1–2 yaş', src: 'AASM / AAP (2016)', note: '15–18 ay civarında çoğu çocuk tek şekerlemeye geçer.' },
    { max: 71, lo: 10, hi: 13, label: '3–5 yaş', src: 'AASM / AAP (2016)', note: 'Gündüz uykusu bu dönemde azalır ve çoğu çocukta bırakılır; akşam yatma saati öne alınabilir.' },
    { max: 155, lo: 9, hi: 12, label: '6–12 yaş', src: 'AASM / AAP (2016)', note: 'Okul sabahlarına göre geriye doğru planlanan sabit bir yatma saati en önemli düzenleyicidir.' }
  ];
  var uf = $('uykuForm');
  if (uf) uf.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = readAge('u'), out = $('uykuSonuc');
    if (m === null || m < 0) { alert('Lütfen doğum tarihini veya yaşı girin.'); return; }
    var r = SLEEP.filter(function (s) { return m <= s.max; })[0] || SLEEP[SLEEP.length - 1];
    var html = '<h3>' + ageText(m) + ' · ' + r.label + '</h3><div class="big">' + r.lo + '–' + r.hi + ' saat</div>' +
      '<p class="muted small">24 saatte, gündüz şekerlemeleri dahil önerilen toplam uyku · Kaynak: ' + r.src + '.</p><p>' + r.note + '</p>';
    var wake = toMin($('uUyanis').value), bed = toMin($('uYatis').value), nap = (parseFloat($('uSekerleme').value) || 0) * 60;
    if (wake !== null && bed !== null) {
      var night = wake - bed; if (night <= 0) night += 1440;
      var total = night + nap, pct = Math.min(100, total / (r.hi * 60) * 100);
      var ok = total >= r.lo * 60 && total <= r.hi * 60;
      html += '<hr style="border:0;border-top:1px dashed var(--line);margin:16px 0"><p><strong>Çocuğunuzun şu anki uykusu:</strong> gece ' + hm(night) + (nap ? ' + gündüz ' + hm(nap) : '') + ' = <strong>' + hm(total) + '</strong></p>' +
        '<div class="meter' + (ok ? '' : ' warn') + '"><span style="width:' + pct + '%"></span></div>' +
        '<p>' + (ok ? '<i class="fa-solid fa-circle-check" style="color:var(--ok)"></i> Önerilen aralıkta.' :
          (total < r.lo * 60 ? '<i class="fa-solid fa-circle-exclamation" style="color:var(--coral-2)"></i> Önerilen aralığın yaklaşık ' + hm(r.lo * 60 - total) + ' altında.' :
            '<i class="fa-solid fa-circle-info" style="color:var(--teal)"></i> Önerilen aralığın üzerinde. Çocuk dinlenmiş ve enerjik görünüyorsa genellikle sorun değildir.')) + '</p>';
      var target = (r.lo + r.hi) / 2 * 60 - nap;
      html += '<p><strong>Öneri:</strong> ' + fmtTime(wake) + ' uyanış için yatakta uykuya dalma saati yaklaşık <strong>' + fmtTime(wake - target) + '</strong> olabilir. Yatma rutinine bundan 30 dakika önce (' + fmtTime(wake - target - 30) + ') başlayın.</p>';
      if (!ok) html += '<p class="small muted">Değişikliği tek seferde değil, birkaç gün arayla 15’er dakika kaydırarak yapın.</p>';
    }
    out.innerHTML = html; out.classList.add('show'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- 2. Ekran süresi ---------- */
  var SCREEN = [
    { max: 17, limit: 0, label: '0–18 ay', rec: 'Görüntülü aile görüşmeleri dışında ekran önerilmez (AAP). DSÖ, 1 yaş altında hiç ekran önermez.' },
    { max: 23, limit: 0, label: '18–24 ay', rec: 'Ekrana başlanacaksa yalnızca kaliteli içerik ve mutlaka bir yetişkinle birlikte izleme önerilir (AAP). DSÖ, 2 yaş altında hareketsiz ekran süresi önermez.' },
    { max: 59, limit: 60, label: '2–5 yaş', rec: 'Günde en fazla 1 saat, kaliteli içerik; ne kadar az o kadar iyi. Mümkünse birlikte izleyip konuşun (DSÖ 2019, AAP).' },
    { max: 155, limit: 60, label: '5–6 yaş', rec: 'Tutarlı, net sınırlar önerilir. Ekran; uyku, fiziksel aktivite, oyun ve aile zamanının yerini almamalıdır (AAP). Pratikte günde 1 saati geçmemesi iyi bir hedeftir.' }
  ];
  var ef = $('ekranForm');
  if (ef) ef.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = readAge('e'), out = $('ekranSonuc');
    if (m === null || m < 0) { alert('Lütfen çocuğunuzun yaşını girin.'); return; }
    var r = SCREEN.filter(function (s) { return m <= s.max; })[0] || SCREEN[SCREEN.length - 1];
    var mins = (parseFloat($('eSaat').value) || 0) * 60 + (parseFloat($('eDakika').value) || 0);
    var flags = Array.prototype.slice.call(ef.querySelectorAll('input[name=durum]:checked')).map(function (c) { return c.value; });
    var html = '<h3>' + ageText(m) + ' · ' + r.label + '</h3><p>' + r.rec + '</p>';
    if (mins > 0) {
      var over = r.limit === 0 ? mins : mins - r.limit, pct = r.limit ? Math.min(100, mins / r.limit * 100) : 100;
      html += '<div class="big">' + hm(mins) + ' / gün</div><div class="meter' + (over > 0 ? ' warn' : '') + '"><span style="width:' + pct + '%"></span></div>' +
        '<p>' + (over > 0 ? (r.limit ? 'Öneriden yaklaşık <strong>' + hm(over) + '</strong> fazla. Bu, haftada ' + hm(over * 7) + ' eder.' : 'Bu yaşta öneri, ekranın neredeyse hiç olmamasıdır.') : '<i class="fa-solid fa-circle-check" style="color:var(--ok)"></i> Önerilen sınırın içinde.') + '</p>';
      if (over > 0) html += '<p><strong>Azaltma planı:</strong> Her hafta günlük süreyi 10–15 dakika kısaltın. ' + (r.limit ? 'Yaklaşık ' + Math.ceil(over / 15) + ' haftada hedefe ulaşırsınız.' : '') + '</p>';
    }
    var tips = {
      yemek: 'Yemekte ekranı kaldırın: yemek sırasında konuşma, dil gelişimi ve tokluk sinyallerini fark etmek için en değerli zamandır.',
      yatma: 'Yatmadan en az 1 saat önce ekranı kapatın; mavi ışık ve uyarıcı içerik uykuya dalmayı geciktirir.',
      yalniz: 'Mümkün olduğunda birlikte izleyin ve izlediğiniz şey hakkında konuşun; pasif izlemeyi etkileşime çevirir.',
      kriz: 'Kapatma anı krizleri için 5 dakika önceden haber verin, kum saati veya zamanlayıcı kullanın ve ekrandan sonra yapılacak keyifli bir şeyi önceden söyleyin.',
      arka: 'Arka planda açık televizyon, çocuğun oyununu ve sizinle konuşmasını azaltır; kimse izlemiyorsa kapatın.'
    };
    if (flags.length) html += '<h3 style="margin-top:14px">Size özel öneriler</h3><ul>' + flags.map(function (f) { return '<li>' + tips[f] + '</li>'; }).join('') + '</ul>';
    html += '<p class="small muted">Ekran yerine: oyun hamuru, kutu-kâğıt inşaat, sesli kitap, mutfakta yardım, balkon/park yürüyüşü, "saklanan oyuncağı bul".</p>';
    out.innerHTML = html; out.classList.add('show'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- 3. Tuvalet eğitimine hazırlık ---------- */
  var tf = $('tuvaletForm');
  if (tf) tf.addEventListener('submit', function (e) {
    e.preventDefault();
    var boxes = tf.querySelectorAll('input[name=isaret]'), n = 0;
    boxes.forEach(function (b) { if (b.checked) n++; });
    var m = readAge('t'), pct = Math.round(n / boxes.length * 100), out = $('tuvaletSonuc'), msg, cls = '';
    if (n >= 8) msg = '<strong>Büyük olasılıkla hazır.</strong> Sakin bir dönem (taşınma, yeni kardeş, okula başlama gibi büyük değişikliklerden uzak) seçip başlayabilirsiniz.';
    else if (n >= 5) { msg = '<strong>Hazır olmaya yakın.</strong> Lazımlığı ortama tanıtın, giyinip soyunmayı oyunla çalışın ve 2–4 hafta sonra testi tekrarlayın.'; cls = ' warn'; }
    else { msg = '<strong>Henüz erken görünüyor.</strong> Zorlamak süreci uzatabilir. Bu dönemde vücut dili, "çiş-kaka" kelimeleri ve lazımlığa alışma üzerinde durun.'; cls = ' warn'; }
    var html = '<h3>' + n + ' / ' + boxes.length + ' işaret</h3><div class="meter' + cls + '"><span style="width:' + pct + '%"></span></div><p>' + msg + '</p>';
    if (m !== null && m < 18) html += '<p class="small muted">Çocuğunuz 18 aydan küçük. Mesane kontrolü genellikle 18–30 ay arasında olgunlaşır; acele etmeyin.</p>';
    if (m !== null && m >= 48 && n < 5) html += '<p class="small">4 yaş üzerinde gündüz kontrolü hâlâ zorluysa çocuk doktorunuzla konuşmanızı öneririm.</p>';
    out.innerHTML = html; out.classList.add('show'); out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- 4. Okula uyum kontrol listesi (cihazda saklanır) ---------- */
  var ol = $('uyumListe');
  if (ol) {
    var KEY = 'mk_uyum_v1', saved = store(KEY) || {};
    var boxes2 = ol.querySelectorAll('input[type=checkbox]');
    function upd() {
      var n = 0; boxes2.forEach(function (b) { if (b.checked) n++; });
      $('uyumBar').style.width = Math.round(n / boxes2.length * 100) + '%';
      $('uyumSay').textContent = n + ' / ' + boxes2.length;
    }
    boxes2.forEach(function (b) {
      b.checked = !!saved[b.id];
      b.addEventListener('change', function () { saved[b.id] = b.checked; store(KEY, saved); upd(); });
    });
    upd();
    $('uyumSifirla').addEventListener('click', function () { saved = {}; store(KEY, saved); boxes2.forEach(function (b) { b.checked = false; }); upd(); });
    $('uyumYazdir').addEventListener('click', function () { window.print(); });
  }

  /* ---------- 5. Gelişim rehberi sekmeleri ---------- */
  var tabs = document.querySelectorAll('.age-tabs button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
      document.querySelectorAll('.age-panel').forEach(function (p) { p.classList.toggle('active', p.id === b.getAttribute('data-panel')); });
    });
  });
  var gd = $('gDogum');
  if (gd) gd.addEventListener('change', function () {
    var m = ageMonths(gd.value); if (m === null || m < 0) return;
    var idx = m < 12 ? 0 : m < 24 ? 1 : m < 36 ? 2 : m < 48 ? 3 : m < 60 ? 4 : 5;
    tabs[idx].click(); $('gYasMetni').textContent = 'Çocuğunuz ' + ageText(m) + '.';
  });

  /* ---------- 6. Öfke nöbeti günlüğü (cihazda saklanır) ---------- */
  var gf = $('gunlukForm');
  if (gf) {
    var GK = 'mk_ofke_v1', list = store(GK) || [];
    var now = new Date(); $('gTarih').value = now.toISOString().slice(0, 10); $('gSaat').value = now.toTimeString().slice(0, 5);
    function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function render() {
      var tb = $('gunlukTablo');
      if (!list.length) { tb.innerHTML = '<tr><td colspan="6" class="muted">Henüz kayıt yok.</td></tr>'; $('gunlukOzet').innerHTML = ''; return; }
      tb.innerHTML = list.slice().reverse().map(function (r) {
        return '<tr><td>' + esc(r.tarih) + ' ' + esc(r.saat) + '</td><td>' + esc(r.tetik) + '</td><td>' + esc(r.sure) + ' dk</td><td>' + esc(r.siddet) + '/5</td><td>' + esc(r.ise) + (r.not ? '<br><span class="muted small">' + esc(r.not) + '</span>' : '') + '</td><td><button data-id="' + r.id + '" aria-label="Sil"><i class="fa-solid fa-trash"></i></button></td></tr>';
      }).join('');
      var cnt = {}, dil = { 'Sabah (06–12)': 0, 'Öğle (12–17)': 0, 'Akşam (17–22)': 0, 'Gece (22–06)': 0 }, tot = 0, last7 = 0, wk = Date.now() - 7 * 864e5;
      list.forEach(function (r) {
        cnt[r.tetik] = (cnt[r.tetik] || 0) + 1; tot += +r.sure || 0;
        var h = parseInt(r.saat, 10); dil[h >= 6 && h < 12 ? 'Sabah (06–12)' : h >= 12 && h < 17 ? 'Öğle (12–17)' : h >= 17 && h < 22 ? 'Akşam (17–22)' : 'Gece (22–06)']++;
        if (new Date(r.tarih).getTime() >= wk) last7++;
      });
      var topT = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      var topD = Object.keys(dil).sort(function (a, b) { return dil[b] - dil[a]; })[0];
      $('gunlukOzet').innerHTML = '<div class="stat-row"><div class="stat"><strong>' + last7 + '</strong><span>son 7 gündeki nöbet</span></div><div class="stat"><strong>' + Math.round(tot / list.length) + ' dk</strong><span>ortalama süre</span></div><div class="stat"><strong>' + esc(topT) + '</strong><span>en sık tetikleyici · en sık ' + topD.toLowerCase() + '</span></div></div>' +
        (list.length >= 5 ? '<p class="note small" style="margin-top:14px"><i class="fa-solid fa-lightbulb"></i> Nöbetler en çok <strong>' + esc(topT.toLowerCase()) + '</strong> ile ve <strong>' + topD.toLowerCase() + '</strong> saatlerinde başlıyor. Bu durumdan 10–15 dakika önce önleyici bir adım (atıştırmalık, haber verme, sakin bir geçiş oyunu) deneyebilirsiniz.</p>' : '<p class="small muted" style="margin-top:12px">Örüntüleri görebilmek için en az 5 kayıt girin.</p>');
    }
    gf.addEventListener('submit', function (e) {
      e.preventDefault();
      list.push({ id: Date.now(), tarih: $('gTarih').value, saat: $('gSaat').value, tetik: $('gTetik').value, sure: $('gSure').value || 0, siddet: $('gSiddet').value, ise: $('gIse').value, not: $('gNot').value.slice(0, 200) });
      store(GK, list); $('gNot').value = ''; $('gSure').value = ''; render();
    });
    $('gunlukTablo').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-id]'); if (!b) return;
      list = list.filter(function (r) { return String(r.id) !== b.getAttribute('data-id'); }); store(GK, list); render();
    });
    $('gunlukCsv').addEventListener('click', function () {
      var rows = [['Tarih', 'Saat', 'Tetikleyici', 'Süre (dk)', 'Şiddet', 'İşe yarayan', 'Not']].concat(list.map(function (r) { return [r.tarih, r.saat, r.tetik, r.sure, r.siddet, r.ise, r.not]; }));
      var csv = '﻿' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c || '').replace(/"/g, '""') + '"'; }).join(';'); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'ofke-gunlugu.csv'; a.click();
    });
    $('gunlukSil').addEventListener('click', function () { if (confirm('Tüm kayıtlar bu cihazdan silinsin mi?')) { list = []; store(GK, list); render(); } });
    $('gunlukYazdir').addEventListener('click', function () { window.print(); });
    render();
  }
})();
