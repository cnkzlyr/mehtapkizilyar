# Mehtap Kızılyar – Ebeveyn & Çocuk Danışmanlığı

0–6 yaş çocuğu olan ebeveynlere online psikolojik danışmanlık için tanıtım sitesi.
[Hayfa Hukuk](https://github.com/cnkzlyr/hayfahukuk) sitesinin iskeletinden uyarlanmıştır; PHP veya veritabanı gerektirmez, tamamen statiktir.

**Yayın:** https://cnkzlyr.github.io/mehtapkizilyar

## İçerik

| Bölüm | Sayfalar |
| --- | --- |
| Tanıtım | Ana sayfa, Hakkımda, Hizmetler ve Ücretler, Seminerler & Okullar, SSS |
| Randevu | Tanışma formu (bilgileri sunucuya kaydetmez, WhatsApp mesajı hazırlar) |
| Araçlar | Uyku ihtiyacı hesaplayıcı, ekran süresi rehberi, tuvalet eğitimine hazırlık testi, anaokuluna uyum kontrol listesi, 0–6 yaş gelişim rehberi, öfke nöbeti günlüğü (CSV dışa aktarım) |
| Yazılar | Okula uyum, öfke nöbetleri, uyku rutini, kardeş kıskançlığı, tuvalet eğitimi, ekran süresi |
| Hukuki | KVKK aydınlatma metni, online danışmanlık sözleşmesi (taslak) |

Araçlar yalnızca tarayıcıda çalışır; günlük ve kontrol listesi kayıtları kullanıcının kendi cihazında (localStorage) tutulur. Site çerez veya analiz aracı kullanmaz.

## Düzenleme

Sayfaların kaynağı `src/pages/`, ortak üst/alt bölüm `src/partials/layout.html` dosyasındadır. **Kök dizindeki `.html` dosyalarını elle düzenlemeyin**; her değişiklikten sonra yeniden oluşturun:

```bash
python3 build.py
```

Telefon, WhatsApp, e-posta, Instagram ve ücretler yalnızca `build.py` içindeki `SITE` sözlüğünden değiştirilir.

### Yayından önce doldurulacaklar

- [ ] `SITE["phone"]`, `SITE["phone_link"]`, `SITE["wa"]` (WhatsApp, `905XXXXXXXXX` biçiminde)
- [ ] `SITE["email"]`
- [ ] `SITE["instagram"]` kullanıcı adı
- [ ] `SITE["fiyat_tek"]`, `SITE["fiyat_paket"]`, `SITE["fiyat_atolye"]` (boşsa "Bilgi alın" yazar)
- [ ] `src/pages/kvkk.html` ve `src/pages/danismanlik-sozlesmesi.html` hukuki kontrolü ("Taslak" uyarılarını kaldırın)
- [ ] Seminer tarihleri (`src/pages/seminerler.html`)
- [ ] İsteğe bağlı: profesyonel portre fotoğrafı (`assets/img/`) ve ana sayfadaki illüstrasyonun yerine kullanımı

## Plesk'e taşıma

1. Plesk'te alan adını açın, **Git** eklentisiyle bu repoyu bağlayın (veya dosyaları `httpdocs` içine yükleyin; `src/`, `build.py`, `README.md` yüklenmese de olur).
2. `build.py` içindeki `SITE["url"]` değerini alan adınızla değiştirip `python3 build.py` çalıştırın (canonical, sitemap ve robots güncellenir).
3. `.htaccess` uzantısız adresleri (`/hakkimda`), 404 sayfasını ve önbelleği ayarlar.
4. SSL için Plesk'te Let's Encrypt'i açın.
