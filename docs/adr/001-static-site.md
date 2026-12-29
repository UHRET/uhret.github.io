# ADR-001 — Eleventy ile statik üretim

[English](#english)

**Durum** · Uygulanıyor.

Eleventy, JSON kayıtlarını Nunjucks şablonlarıyla birleştirip statik HTML üretir. Örneğin bir proje kaydından iki katalog satırı ve iki ayrıntı sayfası oluşur. Ortak düzenler başlıkları, dil bağlantılarını ve arama motorlarına sunulan sayfa verilerini üretir. Tarayıcı, HTML ve yerel varlıkları doğrudan GitHub Pages’ten alır. Tema betiği tüm rotalarda, işaretçi tepkisi ana sayfalarda, filtreler katalogda ve oyun yükleyicisi 404 sayfasında çalışır.

Kar efekti için yalnız ziyaretçinin açık seçimi `uhret-snow` anahtarına `on` veya `off` olarak yazılır. Tercih tarayıcıda kalır. Dönem dışında efekt çalışmaz. Azaltılmış hareket açıkken animasyon ancak o sayfada elle başlatılır.

Tema tercihi tarayıcının `localStorage` alanında `uhret-theme` anahtarıyla saklanır. Değer `light` veya `dark` olur. Sistem seçimi anahtarı siler. Değer aynı origin içinde kalır, otomatik son kullanma süresi yoktur ve sunucuya gönderilmez. Depolama engelliyse açık sayfada seçim kullanılabilir.

| Yol | Sorumluluk |
|---|---|
| `eleventy.config.cjs` | Tek giriş, çıktı, veri yükleme ve statik kopyalama sınırı |
| `src/_data/site.json` | Kurum adı, canonical origin, yerel gezinme ve ortak etiketler |
| `src/_includes/` | Ortak düzen, masthead, footer ve proje özeti |
| `src/*.njk` | Temel sayfalar, iki dilin dizinleri ve proje ayrıntıları |
| `src/assets/` | CSS ve kullanıma alındıkça `brand/`, `projects/`, `fonts/` veya özellik bazında `js/` |
| `content/` | Proje, etkinlik, takım, üye, rol ve istatistik kayıtları |
| `scripts/` · `tests/` | Temiz derleme, içerik sözleşmesi, çıktı ve izole sınama |
| `_site/` · `_preview/` | Sürümlenmeyen üretim ve geliştirme çıktıları |

Yalnız `src/` şablonları işlenir. Ortak web varlıkları `scripts/public-assets.json` listesinde tanımlanır. Eleventy ayrıca gösterilen kayıtların onaylı proje görsellerini ve üretimde `CNAME` ile `src/.nojekyll` dosyalarını kopyalar. Dosya bağları çıktı denetiminden geçmez. `.github/workflows/validate.yml` dal ve PR denetimlerini çalıştırır. `.github/workflows/pages-release.yml`, doğrulanmış `main` commit’inden yalnız `_site/` dizinini GitHub Pages’e gönderir. [Yayın kılavuzu](../pages-release.md) Kök fragment’ları ve eski İngilizce içeriğin geçişi [ürün tanımında](../../PRODUCT.md#eski-bağlantıların-geçişi) kayıtlıdır.

Üye ve takım sayfaları için ilişki verisi derleme sırasında `catalog.organization` altında üretilir. Yayıma uygun veriler ve ters ilişkiler aynı kaynaklardan türetilir. [İçerik sözleşmesi](../content.md#üyeler-takımlar-ve-ilişkiler)

Etkinlik arşivi ve galeri için `catalog.archivePages`, aynı kataloğu dil ve rota bazında sunar. Yalnız dolu kategoriler sayfa üretir. Albümde ilk küçük resim ve galeri dizinindeki ilk kapak öncelikli yüklenir. İkisi de mevcut ilk yük bütçesine dahildir. Diğer küçük resimler ve kapaklar gecikmeli yüklenir. Büyük türev yalnız bağlantı açıldığında istenir. Filtreler ve görüntüleyici ilgili rotalarda çalışır. [Arşiv içerik sözleşmesi](../content.md#etkinlik-arşivi-ve-galeri)

## Performans bütçesi

Soğuk ilk yük, üstbilgiler hariç. JS sınırı rotadaki ilk çalıştırılabilir dosyaların toplamına uygulanır. HTML, CSS, JS ve metinsel SVG için dosya başına yerel gzip seviye 6 kullanılır. WOFF2 ve sıkıştırılmış medya dosya boyutuyla sayılır.

| Ölçüm | Üst sınır |
|---|---:|
| HTML · CSS · ilk yük JS | 15 · 12 · 8 KiB |
| HTML + CSS + JS | 30 KiB |
| Fontlar | 30 KiB |
| İlk ekran medyası | 120 KiB |
| Toplam soğuk ilk yük | 180 KiB |
| Fenix Snake, oyun açıldıktan sonra | 10 KiB |

`scripts/check.py`, belgedeki ilk yük kaynaklarını ve CSS dosya referanslarını yerel çıktıdan ölçer. Açıkça tembel yüklenen görseller transfer toplamı dışında kalır. Araç, responsive kaynak adaylarının her birini muhafazakâr biçimde sayar. Tarayıcının gerçek kaynak seçimi dar ve geniş ekranlarda ayrıca ölçülür. Haricî gezinme bağlantıları yerel doğrulamanın kapsamı dışındadır. 404’teki oyun başlatıcısı ilk yükte sayılır. Başlatma sonrasında gelen oyun modülü, stil dosyası ve maskot görseli birlikte ölçülür. Ses efektleri oyun modülünde sentezlenir.

Sabit mobil ağ ve CPU profiliyle önbelleksiz üç çalıştırmanın medyanını değerlendirin. LCP ≤2,5 sn, CLS ≤0,10, Lighthouse performans ≥90. İlk portföyde üç sıcak derlemenin medyan hedefi ≤5 sn, CI kurulum/derleme/doğrulama başlangıç hedefi ≤90 sn. Erişilebilirlikte klavye, ekran okuyucu ve reflow ayrıca doğrulanır.

## English

Eleventy builds static HTML from Nunjucks templates and JSON records. See the directory table above for file locations. In particular, `content/` holds projects, teams, events, members, roles and statistics, `src/_data/` holds navigation and localized copy, and `src/_includes/` holds shared layouts and components. `scripts/public-assets.json` lists shared files copied into the output. Approved project images are copied from their records.

The build exposes approved organization records and their derived relationships through `catalog.organization`. [Content contract](../content.md#members-teams-and-relationships)

Archive pages use the same static catalog projection and shared localized layout. Populated categories have their own pages. The first album thumbnail and first gallery-directory cover are prioritized within the existing initial-load budget. Later thumbnails and covers are lazy loaded. Display derivatives load when explicitly opened. [Archive content contract](../content.md#event-archive-and-gallery)

The generated pages work with JavaScript disabled. Theme, homepage orbit, catalog filters and Snake load at their respective entry points. Light and dark choices are stored under `uhret-theme` in the browser. System mode clears the preference. Explicit snow choices persist locally under `uhret-snow` as `on` or `off`. Animation stops outside the season. Reduced motion requires opting in on the current page.

GitHub Actions validates branch and PR changes. A maintainer dispatches the Pages workflow for a verified `main` commit. Only `_site/` is deployed. See [the Pages guide](../pages-release.md#english).

Use the transfer limits in the table above. Test three cold mobile runs and report the median. The targets are Lighthouse performance ≥90, LCP ≤2.5 s and CLS ≤0.10. Test keyboard navigation, reflow and screen-reader behavior separately where applicable.
