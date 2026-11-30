/* Service worker – build.py tarafından oluşturulur. Sayfalar: önce ağ, sonra önbellek; dosyalar: önce önbellek. */
var CACHE = 'mk-ee12c4e1f5';
var ASSETS = ["./", "index.html", "404.html", "araclar.html", "danismanlik-sozlesmesi.html", "ekran-suresi.html", "gecis-zamanlayici.html", "gelisim-rehberi.html", "hakkimda.html", "hizmetler.html", "index.html", "kvkk.html", "ofke-gunlugu.html", "okula-uyum-listesi.html", "oyun-onerileri.html", "randevu.html", "rutin-karti.html", "sakinlesme-kosesi.html", "seminerler.html", "sss.html", "tuvalet-egitimi-hazirlik.html", "uyku-ihtiyaci.html", "yazi-anaokuluna-uyum.html", "yazi-duygulari-tanima.html", "yazi-ekran-suresi.html", "yazi-kardes-kiskancligi.html", "yazi-ofke-nobetleri.html", "yazi-sinir-koymak.html", "yazi-tuvalet-egitimi.html", "yazi-uyku-rutini.html", "yazi-yemek-secme.html", "yazilar.html", "yildiz-cizelgesi.html", "assets/css/site.css", "assets/img/logo.svg", "assets/js/araclar-plus.js", "assets/js/araclar.js", "assets/js/search-index.js", "assets/js/site.js"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mk-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) {
    return r || fetch(req).then(function (res) {
      if (res.ok && (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(url.host))) {
        var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    });
  }));
});
