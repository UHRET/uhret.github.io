# ADR-001 — Eleventy ile statik üretim

**Durum:** W2’de kabul edildi. Üretim tabanı `main@9a9bd3a683c648961a208679810035f71cb0c810`.

Eleventy 3.1.8, Nunjucks, JSON içerik ve GitHub Pages uyumlu statik HTML kullanılır. W1’de bir kayıt değişikliğinin iki liste ve iki ayrıntıya tek derlemede yansıdığı gösterildi. Bu yaklaşım, derlemesiz HTML’deki ortak düzen ve metadata kopyalarını azaltır. Eleventy’nin derleme bağımlılığı ve lockfile bakımının karşılığında site çalışma zamanı bağımlılıksız kalır. İstemci JavaScript’i gerektiğinde bağımsız özelliklere eklenir. W8R1’de tema tercihi her sayfada, açılış çiziminin işaretçi tepkisi yalnız ana sayfalarda yüklenir. Çalıştırılabilir betikler çıktı doğrulamasında rota ve tam öznitelik eşleşmesiyle ayrı ayrı denetlenir. JSON-LD için mevcut içerik ve indeksleme denetimi uygulanır.

Tema tercihi tarayıcının `localStorage` alanında `uhret-theme` anahtarıyla saklanır. Değer `light` veya `dark` olur. Sistem seçimi anahtarı siler. Değer aynı origin içinde kalır, otomatik son kullanma süresi yoktur ve sunucuya gönderilmez. Depolama engelliyse açık sayfada seçim kullanılabilir. Bu kayıt gizlilik envanterine aktarılır.

| Yol | Sorumluluk |
|---|---|
| `eleventy.config.cjs` | Tek giriş, çıktı, veri yükleme ve statik kopyalama sınırı |
| `src/_data/site.json` | Kurum adı, canonical origin, yerel gezinme ve ortak etiketler |
| `src/_includes/` | Ortak düzen, masthead, footer ve proje özeti |
| `src/*.njk` | Temel sayfalar, iki dilin dizinleri ve proje ayrıntıları |
| `src/assets/` | CSS ve kullanıma alındıkça `brand/`, `projects/`, `fonts/` veya özellik bazında `js/` |
| `content/` | Proje kayıtları ve takım/etkinlik ilişkileri |
| `scripts/` · `tests/` | Temiz derleme, içerik sözleşmesi, çıktı ve izole sınama |
| `_site/` · `_preview/` | Sürümlenmeyen üretim ve geliştirme çıktıları |

Yalnız `src/` şablonları işlenir. Ortak web varlıkları `scripts/public-assets.json` listesinde tanımlanır. Eleventy ayrıca gösterilen kayıtların onaylı proje görsellerini ve üretimde `CNAME` ile `src/.nojekyll` dosyalarını kopyalar. Dosya bağları çıktı denetiminden geçmez. Özel alan adı ve [Pages geçişi](../pages-release.md) W8 işletim işlemleridir. Kök fragment’ları ve eski İngilizce içeriğin geçişi [ürün tanımında](../../PRODUCT.md#eski-bağlantıların-geçişi) kayıtlıdır.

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

`scripts/check.py`, belgedeki ilk yük kaynaklarını ve CSS dosya referanslarını yerel çıktıdan ölçer. Açıkça tembel yüklenen görseller transfer toplamı dışında kalır. Araç, responsive kaynak adaylarının her birini muhafazakâr biçimde sayar. Ekran boyutuna veya tarayıcı seçimine göre nihai transfer W7’de ölçülür. Haricî gezinme bağlantıları yerel doğrulamanın kapsamı dışındadır. 404’teki oyun başlatıcısı ilk yükte sayılır. Başlatma sonrasında gelen oyun modülü, stil dosyası ve maskot görseli birlikte ölçülür. Ses efektleri oyun modülünde sentezlenir.

W7’de sabit mobil ağ ve CPU profiliyle üç soğuk çalıştırmanın medyanı değerlendirilir. LCP ≤2,5 sn, CLS ≤0,10, Lighthouse performans ≥90. İlk portföyde üç sıcak derlemenin medyan hedefi ≤5 sn, CI kurulum/derleme/doğrulama başlangıç hedefi ≤90 sn. Erişilebilirlikte klavye, ekran okuyucu ve reflow ayrıca doğrulanır.
