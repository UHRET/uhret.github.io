# UHRET web sitesi tasarım sistemi

[English](#english)

Görsel Kimlik 2.1. Tasarımın lacivert, krem ve turuncu renk ailesi, özgün UHRET logosu, Fenix ve Bricolage Grotesque korunur. Görsel yönün onayı ile içerik yayını ayrı kararlardır.

## Ana sayfa ve temsil

İlk ekranda topluluk adı, okul bağı, Projeler ve Hakkımızda bağlantıları bulunur. Fenix ve yörüngeler ortak bir merkezde durur. Hassas işaretçinin merkeze göre açısı yalnızca altı teknoloji simgesinin konumunu değiştirir. Simgeler dik kalır. Maskotun silueti ve eşmerkezli halkalar sabit kalır. Dokunma, azaltılmış hareket ve JavaScript’siz kullanım çizimi sabit gösterir. Maskot görselinin anlamlı alt metni vardır. Fenix etiketi işaretçi, klavye veya dokunmayla açılabilir.

İki dil aynı bölüm yapısını kullanır. Ölçülü sayı bandını çalışma alanları, belgelenmiş Bursa etkinliği ve portföy izler. Çalışma alanları editoryal satırlarda faaliyet durumunu açıkça belirtir. Ana sayfa ve proje dizini aynı yerelleştirilmiş kataloğu, aynı satır bileşenini ve artan ASCII slug sırasını kullanır. Dizin satırında varsa izinli küçük görsel yer alır. Ayrıntı sayfasında özet, takım, dönem ve doğrulanmış durum bilgisi başlıca bağlantıyla birlikte anlatının önünde durur. Yazı sütunu kısa tutulur ve teknik bilgileri, ikincil bağlantıları bir kenar bölümü toplar. İngilizce özette çevirisi bulunmayan ayrıntı Türkçe olarak etiketlenir. Belirli bir proje açılış kompozisyonunda ayrıcalık kazanmaz.

## Tema, renk ve tipografi

| Rol | Açık | Koyu |
|---|---|---|
| Sayfa ve ana metin | `#FFF9E9` / `#0A1E3C` | `#10243F` / `#FFF9E9` |
| İkincil yüzey / açılış | `#F7EEDB` / `#F8EED9` | `#172F4D` / `#112847` |
| Bağlantı / ikincil metin | `#1C488A` / `#435269` | `#FFCC94` / `#CAD6E5` |
| Odak / denetim kenarı | `#963B17` / `#807461` | `#FFE0B2` / `#7791B4` |
| Birincil eylem | `#DE6B2C` zemin, `#0A1E3C` metin | `#DE6B2C` zemin, `#0A1E3C` metin |

Anlamsal renkler [ortak stil dosyasında](src/assets/css/site.css) çiftler hâlinde tanımlanır. Sistem seçimi işletim sistemi değişikliğine CSS ile yanıt verir ve açık bir tercih bilgisi bulunmadığında koyu renkleri kullanır. Açık ve Koyu tercihleri ilk ekran çiziminden önce uygulanır. Logo ve Fenix, aynı kayıpsız WebP varlıklarıyla kendi oranlarında gösterilir.

Başlıklar yerel Bricolage Grotesque 650 WOFF2 (28.260 B, SIL OFL), gövde ve gezinme sistem yazı tipini kullanır. Masaüstünde ana başlık en çok 66 px, iç sayfa başlığı en çok 76 px. Gövde satır yüksekliği 1,55. Altı çizili bağlantılar, 3 px görünür klavye odağı ve yerel form kontrolleri kullanılır.

## Ortak düzen

İçerik en çok 1280 px genişliğe ulaşır. Başlık, sayfa içinde geçişi sağlayan atlama bağlantısı, logo, ortak gezinme, dil bağlantısı ve 44 px hedefli Sistem/Açık/Koyu radyo denetimlerini barındırır. Mobilde gezinme `details/summary` ile açılır. Dil, tema ve menü birbirinden bağımsız erişilebilir. Dar başlıklarda menü bir simgeye sığar. Hakkımızda ve İletişim, geniş ekranda okunabilir bir metin sütunu ve ilgili bağlantılar için yan alan kullanır. Alt bilgi kurum tanıtımını, topluluk ve keşif bağlantılarını, geçerli temas kanallarını gruplar.

Ortak rota ve kanal tanımı [site verisinde](src/_data/site.json), açılış metni [ana sayfa verisinde](src/_data/home.json), metrikler [istatistik kayıtlarında](content/statistics.json) tutulur. Ana sayfa ve alt bilgi metinleri yayın durumuna bağlıdır. Daha fazla bilgi [içerik bakımında](docs/content.md) yer alır.

## English

Use the color pairs in the table above and the semantic tokens in [site.css](src/assets/css/site.css). Headings use the local Bricolage Grotesque subset. Body text and navigation use system fonts. Keep underlined links, a visible 3 px keyboard focus indicator and 44 px theme targets.

The shared page layout is capped at 1280 px. Navigation collapses into an accessible disclosure on small screens. About and Contact use a readable text column with a sidebar when space allows. Catalog rows, detail pages and the footer reuse common templates. Preserve bilingual labels and test at 320 px, 200% zoom and in all three theme settings.

The homepage orbit responds to fine pointer input. Fenix and the rings stay centered. The illustration remains still with touch input, reduced motion or JavaScript disabled. Use the original [approved brand assets](docs/en/BRAND.md) for the header, homepage and the optional 404 game.
