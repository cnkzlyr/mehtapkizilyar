#!/usr/bin/env python3
"""Statik site oluşturucu (bağımlılık yok).

src/pages/*.html dosyalarını ortak üst/alt bölümle birleştirip kök dizine yazar.
Her sayfanın ilk satırı JSON bir yorumdur:
<!--{"title": "...", "desc": "...", "nav": "araclar", "h1": "...", "lead": "...", "crumb": "Araçlar"}-->

Kullanım:  python3 build.py
İletişim bilgileri ve adres yalnızca aşağıdaki SITE sözlüğünden değiştirilir.
"""
import json, re, pathlib, html, datetime

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"

SITE = {
    "name": "Mehtap Kızılyar",
    "tagline": "Ebeveyn & Çocuk Danışmanlığı",
    "title_suffix": "Mehtap Kızılyar | 0–6 Yaş Ebeveyn Danışmanlığı",
    # Yayın adresi: GitHub Pages için; Plesk'e geçince alan adınızla değiştirin.
    "url": "https://cnkzlyr.github.io/mehtapkizilyar",
    # ↓↓↓ BUNLARI DOLDURUN ↓↓↓
    "phone": "0 (5XX) XXX XX XX",
    "phone_link": "+905XXXXXXXXX",
    "wa": "905XXXXXXXXX",            # WhatsApp: ülke koduyla, boşluksuz
    "email": "iletisim@ornek.com",
    "instagram": "https://instagram.com/mehtapkizilyar.pd",
    "linkedin": "https://www.linkedin.com/in/mehtapmedeni",
    "city": "Ankara (online, tüm Türkiye)",
    "hours": "Hafta içi 10:00–17:00 · Randevu ile",
    # Ücretler: boş bırakılırsa sitede "Bilgi alın" yazar. Örn: "1.500 ₺"
    "fiyat_tek": "",
    "fiyat_paket": "",
    "fiyat_atolye": "",
}
for _k in ("fiyat_tek", "fiyat_paket", "fiyat_atolye"):
    SITE[_k] = SITE[_k] or "Bilgi alın"

NAV = [
    ("anasayfa", "index.html", "Ana Sayfa", None),
    ("hakkimda", "hakkimda.html", "Hakkımda", None),
    ("hizmetler", "hizmetler.html", "Hizmetler", None),
    ("seminerler", "seminerler.html", "Seminerler", None),
    ("araclar", "araclar.html", "Araçlar", [
        ("araclar.html", "Tüm Ebeveyn Araçları", "fa-toolbox"),
        ("uyku-ihtiyaci.html", "Uyku İhtiyacı Hesaplayıcı", "fa-moon"),
        ("ekran-suresi.html", "Ekran Süresi Rehberi", "fa-tablet-screen-button"),
        ("tuvalet-egitimi-hazirlik.html", "Tuvalet Eğitimine Hazırlık Testi", "fa-check-double"),
        ("okula-uyum-listesi.html", "Anaokuluna Uyum Kontrol Listesi", "fa-school"),
        ("gelisim-rehberi.html", "0–6 Yaş Gelişim Rehberi", "fa-seedling"),
        ("ofke-gunlugu.html", "Öfke Nöbeti Günlüğü", "fa-book"),
    ]),
    ("yazilar", "yazilar.html", "Yazılar", None),
    ("sss", "sss.html", "SSS", None),
]


def e(s):
    return html.escape(str(s), quote=True)


def render_nav(active):
    out = []
    for key, href, label, sub in NAV:
        cls = ' class="active"' if key == active else ""
        if sub:
            items = "".join(
                f'<li><a href="{h}"><i class="fa-solid {ic}"></i> {e(t)}</a></li>' for h, t, ic in sub)
            out.append(
                f'<li class="has-dropdown{" active" if key == active else ""}">'
                f'<button class="dropdown-toggle" aria-expanded="false">{e(label)} <i class="fa-solid fa-chevron-down"></i></button>'
                f'<ul class="dropdown">{items}</ul></li>')
        else:
            out.append(f'<li{cls}><a href="{href}">{e(label)}</a></li>')
    return "".join(out)


def fill(tpl, ctx):
    return re.sub(r"\{\{(\w+)\}\}", lambda m: str(ctx.get(m.group(1), "")), tpl)


def main():
    layout = (SRC / "partials" / "layout.html").read_text(encoding="utf-8")
    pages = sorted((SRC / "pages").glob("*.html"))
    sitemap = []
    today = datetime.date.today().isoformat()
    for p in pages:
        raw = p.read_text(encoding="utf-8")
        m = re.match(r"<!--(\{.*?\})-->\s*", raw, re.S)
        meta = json.loads(m.group(1)) if m else {}
        body = raw[m.end():] if m else raw
        title = meta.get("title", "")
        full_title = f'{title} | {SITE["name"]}' if title else SITE["title_suffix"]
        hero = ""
        if meta.get("h1"):
            crumb = meta.get("crumb", title)
            parent = ""
            if meta.get("parent"):
                ph, pl = meta["parent"]
                parent = f' / <a href="{ph}">{e(pl)}</a>'
            hero = (f'<section class="page-hero"><div class="container">'
                    f'<div class="breadcrumb"><a href="index.html">Ana Sayfa</a>{parent} / {e(crumb)}</div>'
                    f'<h1>{e(meta["h1"])}</h1>'
                    + (f'<p>{e(meta["lead"])}</p>' if meta.get("lead") else "")
                    + '</div></section>')
        ctx = dict(SITE)
        ctx.update({
            "page_title": e(full_title),
            "desc": e(meta.get("desc", "0–6 yaş çocuğu olan ebeveynlere online psikolojik danışmanlık: okula uyum, öfke nöbetleri, uyku, kardeş kıskançlığı, tuvalet eğitimi ve ekran kullanımı.")),
            "canonical": f'{SITE["url"]}/{"" if p.name == "index.html" else p.name}',
            "nav": render_nav(meta.get("nav", "")),
            "page_hero": hero,
            "robots": "noindex, follow" if meta.get("noindex") else "index, follow",
            "extra_js": "".join(f'<script src="assets/js/{s}" defer></script>' for s in meta.get("js", [])),
            "site_json": json.dumps({"wa": SITE["wa"], "name": SITE["name"]}),
        })
        body = fill(body, ctx)
        ctx["content"] = body
        (ROOT / p.name).write_text(fill(layout, ctx), encoding="utf-8")
        if not meta.get("noindex"):
            sitemap.append(f'  <url><loc>{ctx["canonical"]}</loc><lastmod>{today}</lastmod></url>')
        print("✓", p.name)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sitemap) + "\n</urlset>\n", encoding="utf-8")
    (ROOT / "robots.txt").write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE["url"]}/sitemap.xml\n', encoding="utf-8")
    print(f"{len(pages)} sayfa oluşturuldu.")


if __name__ == "__main__":
    main()
