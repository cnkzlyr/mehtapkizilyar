#!/usr/bin/env python3
"""Statik site oluşturucu (bağımlılık yok).

src/pages/*.html dosyalarını ortak üst/alt bölümle birleştirip kök dizine yazar.
Her sayfanın ilk satırı JSON bir yorumdur:
<!--{"title": "...", "desc": "...", "nav": "araclar", "h1": "...", "lead": "...", "crumb": "Araçlar"}-->

Kullanım:  python3 build.py
İletişim bilgileri ve adres yalnızca aşağıdaki SITE sözlüğünden değiştirilir.
"""
import json, re, pathlib, html, datetime, hashlib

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
        ("rutin-karti.html", "Rutin Kartı Oluşturucu", "fa-list-check"),
        ("yildiz-cizelgesi.html", "Yıldız Çizelgesi", "fa-star"),
        ("sakinlesme-kosesi.html", "Sakinleşme Köşesi", "fa-wind"),
        ("gecis-zamanlayici.html", "Geçiş Zamanlayıcısı", "fa-hourglass-half"),
        ("oyun-onerileri.html", "Ekransız Oyun Fikirleri", "fa-puzzle-piece"),
    ]),
    ("yazilar", "yazilar.html", "Yazılar", None),
    ("sss", "sss.html", "SSS", None),
]


# Yazıların okunma sırası (önceki / sonraki bağlantıları bu sıraya göre oluşturulur)
ARTICLES = [
    "yazi-anaokuluna-uyum.html", "yazi-ofke-nobetleri.html", "yazi-uyku-rutini.html",
    "yazi-kardes-kiskancligi.html", "yazi-tuvalet-egitimi.html", "yazi-ekran-suresi.html",
    "yazi-sinir-koymak.html", "yazi-yemek-secme.html", "yazi-duygulari-tanima.html",
]


def strip_tags(s):
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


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
    index = []
    today = datetime.date.today().isoformat()
    metas = {}
    for p in pages:
        raw = p.read_text(encoding="utf-8")
        m = re.match(r"<!--(\{.*?\})-->\s*", raw, re.S)
        metas[p.name] = json.loads(m.group(1)) if m else {}
    for p in pages:
        raw = p.read_text(encoding="utf-8")
        m = re.match(r"<!--(\{.*?\})-->\s*", raw, re.S)
        meta = json.loads(m.group(1)) if m else {}
        body = raw[m.end():] if m else raw
        extra_head = ""
        if p.name in ARTICLES:
            i = ARTICLES.index(p.name)
            nav_html = '<nav class="article-nav" aria-label="Diğer yazılar">'
            if i > 0:
                pv = ARTICLES[i - 1]
                nav_html += f'<a class="prev" href="{pv}"><small>← Önceki yazı</small>{e(metas.get(pv, {}).get("h1", ""))}</a>'
            else:
                nav_html += '<span></span>'
            if i < len(ARTICLES) - 1:
                nx = ARTICLES[i + 1]
                nav_html += f'<a class="next" href="{nx}"><small>Sonraki yazı →</small>{e(metas.get(nx, {}).get("h1", ""))}</a>'
            nav_html += '</nav>'
            body = body.replace("</article>", nav_html + "\n    </article>", 1)
            ld = {"@context": "https://schema.org", "@type": "Article", "headline": meta.get("h1", ""),
                  "description": meta.get("desc", ""), "inLanguage": "tr",
                  "author": {"@type": "Person", "name": SITE["name"], "jobTitle": "Psikolojik Danışman"},
                  "mainEntityOfPage": f'{SITE["url"]}/{p.name}'}
            extra_head += '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
        if p.name == "sss.html":
            n = [0]
            def _id(mm):
                n[0] += 1
                return f'<details id="soru-{n[0]}"' + mm.group(1)
            body = re.sub(r"<details(\s|>)", _id, body)
            qa = re.findall(r'<details id="(soru-\d+)"[^>]*><summary>(.*?)</summary><div>(.*?)</div></details>', body, re.S)
            ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": strip_tags(q), "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}}
                for _, q, a in qa]}
            extra_head += '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
            for qid, q, a in qa:
                index.append({"t": strip_tags(q), "d": strip_tags(a)[:180], "u": f"sss.html#{qid}", "k": "Soru", "i": "fa-circle-question", "x": strip_tags(a)[:400].lower()})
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
            "site_json": json.dumps({"wa": SITE["wa"], "name": SITE["name"], "email": SITE["email"]}),
            "extra_head": extra_head,
        })
        body = fill(body, ctx)
        ctx["content"] = body
        (ROOT / p.name).write_text(fill(layout, ctx), encoding="utf-8")
        if not meta.get("noindex"):
            kind = "Yazı" if p.name.startswith("yazi-") else ("Araç" if meta.get("nav") == "araclar" and p.name != "araclar.html" else "Sayfa")
            icon = meta.get("icon") or {"Yazı": "fa-newspaper", "Araç": "fa-toolbox"}.get(kind, "fa-file-lines")
            index.append({"t": meta.get("h1") or title or SITE["name"], "d": meta.get("desc", ""), "u": p.name, "k": kind, "i": icon,
                          "x": strip_tags(body)[:1500].lower()})
            sitemap.append(f'  <url><loc>{ctx["canonical"]}</loc><lastmod>{today}</lastmod></url>')
        print("✓", p.name)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(sitemap) + "\n</urlset>\n", encoding="utf-8")
    order = {"Araç": 0, "Yazı": 1, "Sayfa": 2, "Soru": 3}
    index.sort(key=lambda r: order.get(r["k"], 9))
    (ROOT / "assets" / "js" / "search-index.js").write_text(
        "/* build.py tarafından oluşturulur, elle düzenlemeyin */\nwindow.SEARCH_INDEX=" + json.dumps(index, ensure_ascii=False) + ";\n", encoding="utf-8")
    # PWA: manifest + service worker (çevrimdışı kullanım)
    (ROOT / "manifest.webmanifest").write_text(json.dumps({
        "name": f'{SITE["name"]} – {SITE["tagline"]}', "short_name": "Mehtap K.", "lang": "tr",
        "description": "0–6 yaş ebeveynleri için ücretsiz araçlar ve yazılar.",
        "start_url": "./index.html", "scope": "./", "display": "standalone",
        "background_color": "#fbf7f1", "theme_color": "#2c6e68",
        "icons": [{"src": "assets/img/logo.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any"}],
        "shortcuts": [{"name": t, "url": h} for h, t, _ in NAV[4][3][1:6]],
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    assets = ["./", "index.html"] + [p.name for p in pages] + sorted(
        str(f.relative_to(ROOT)) for f in (ROOT / "assets").rglob("*") if f.is_file())
    ver = hashlib.sha1("".join((ROOT / a).read_text(encoding="utf-8", errors="ignore") if (ROOT / a).is_file() else a
                               for a in assets).encode()).hexdigest()[:10]
    sw = (SRC / "partials" / "sw.js").read_text(encoding="utf-8")
    (ROOT / "sw.js").write_text(sw.replace("__VERSION__", ver).replace("__ASSETS__", json.dumps(assets)), encoding="utf-8")
    (ROOT / "robots.txt").write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE["url"]}/sitemap.xml\n', encoding="utf-8")
    print(f"{len(pages)} sayfa oluşturuldu.")


if __name__ == "__main__":
    main()
