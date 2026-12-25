# UHRET web sitesi — Ürün tanımı

[English](#english)

Aşağıdaki site haritası v2.2.6 kapsamını gösterir. İçerik ve medya için [yayın koşulları](docs/publication.md) geçerlidir.

## Platform

web

## Kullanıcılar ve amaç

Öğrenciler nasıl katılabileceklerini, öğretmenler ve okul yönetimi topluluğun bağlılığını ve tarihli çıktılarını, organizatörler ve teknoloji toplulukları doğru proje ve kaynak kaydını bulur. Mentorlar ve iş birliği adayları kurumla hangi kanaldan ve hangi konuda iletişim kurabileceklerini öğrenir. Ana başarı ölçütü, bir ziyaretçinin ana sayfadan bir proje kaynağına veya kurumsal temas bilgisine en çok iki bağlantıyla ulaşabilmesidir.


## Ürün ilkesi

Site, az kaynak tüketimiyle zengin işlevler sunar. Bakım ve yeni bölüm ekleme işlemleri ortak içerik ve şablonlarla yürütülür. Eleventy çıktısında içerik ve gezinme JavaScript kapalıyken kullanılabilir. Tema seçimi ve ana sayfadaki işaretçi tepkisi, küçük ve bağımsız yerel betiklerle eklenir.

## Site haritası

| URL | Yayımlanan içerik |
|---|---|
| `/` | Kurum ve çalışma alanları, yayıma uygun istatistikler, tam katalogdan proje özeti, 2026 Bursa bağlantısı, Projeler ve İletişim. |
| `/hakkimizda/` | Okul bağı, amaç, yazılım ve hackathon çıktıları. Robotik ve elektronik için hazırlık durumu. |
| `/projeler/` | Bağımsız projeler ve etkinliğe bağlı projeler. Arama, kategori, takım ve aşama filtreleri. Bursa grubunun kalıcı hedefi `#space-apps-bursa-2026`. |
| `/projeler/<slug>/` | `ares-mission-planner`, `earthsona`, `caly-left-behind`, `blindspot-explorer`, `solar-pulse`. Her sayfada takım, kaynak, kapsam ve varsa demo. |
| `/iletisim/` | Site kullanımı onaylanan kurumsal adres ve sosyal kanallar. GitHub organizasyon profili ve iş birliği yolu. Üyelik bilgisi. |
| `/ekip/` · `/ekip/<slug>/` | Üye dizini ve yayıma uygun kamusal profiller. |
| `/takimlar/` · `/takimlar/<id>/` | Takım dizini ve ayrıntı sayfaları. |
| `/etkinlikler/` · `/etkinlikler/space-apps-bursa-2026/` | Etkinlik arşivi ve Bursa NASA Space Apps Challenge 2026 kaydı ve diğer etkinliklerin ayrıntıları. |
| `/galeri/` · `/galeri/<id>/` | Galeri dizini, CYBERPEAK’26 ve GDG DevFest Bursa 2026 albümleri. |
| `/en/` · `/en/about/` · `/en/contact/` | İngilizce ana sayfa, kurum ve temas sayfaları. |
| `/en/projects/` · `/en/projects/<slug>/` | İngilizce proje dizini ve ayrıntıları. |
| `/en/team/` · `/en/team/<slug>/` · `/en/teams/` · `/en/teams/<id>/` | İngilizce üye ve takım dizinleri ile ayrıntıları. |
| `/en/events/` · `/en/events/space-apps-bursa-2026/` · `/en/gallery/` | İngilizce etkinlik arşivi, Bursa kaydı ve galeri. |

Üst gezinme **Hakkımızda / Ekip / Takımlar / Projeler / Etkinlikler / Galeri / İletişim** sırasındadır. Logo ana sayfaya döner. Dil ve tema ayrı denetimlerle değiştirilir. Proje detayında **Ana sayfa › Projeler › Proje adı** yolu bulunur. Kalıcı slug İngilizce proje adının ASCII, küçük harfli, kısa çizgili karşılığıdır ve dile göre değişmez. Türkçe ve İngilizce yol kökleri ayrıdır. Durumu değişen proje aynı URL’de güncellenir. Bir yol değişikliği olursa eski URL için statik yönlendirme sayfası ve takip edilebilir açık bağlantı kullanılır. Pages üzerinde HTTP 301 sonucu ayar ve dağıtım yöntemine göre ayrıca doğrulanır.

### Eski bağlantıların geçişi

`/#top` ve `/#main-content` aynı kimlikle sürer. `/#hakkimizda` ve `/#alanlar` ana sayfa tanımına ve Hakkımızda’ya, `/#projeler` portföy tanıtımına, `/#hedef-takvimi` tarihli Bursa kaydına, `/#ekip` kamuya açık takım/proje bölümüne, `/#iletisim` iletişim bölümüne karşılık gelir. Eski kimlikler anlamlı ana sayfa hedeflerinde tutulur. Fragment sunucuya gitmediği için bu geçişe sunucu yönlendirmesi uygulanmaz. `uhret-language` tercihi yeni sayfaları otomatik başka dile taşımaz. `/en/#about` ve `/en/#contact` özet bölümlerinde korunur. Eski iki dilli içerik [taşıma çizelgesinde](docs/legacy-migration.md) izlenir.

## Dil, içerik ve kapsam

Tam iki dillilik her ayrıntının, kurumsal bilginin ve gelecekteki etkinliğin iki dilli bakımını gerektirir. Kurum sayfaları, proje kataloğu, üye ve takım dizinleri, etkinlik arşivi ve galeri Türkçe ve İngilizce yayımlanır. Eski özet kayıtları için “Türkçe” etiketli bağlantı desteği sürer. `lang`, canonical, `hreflang` ve karşılıklı dil bağlantısı yalnız gerçek eş sayfalarla üretilir.


## Marka ve kapsayıcılık

UHRET amblemi, Fenix ve lacivert, krem, turuncu renk ailesi temel görsel kaynaklardır. Web rengi ve yazı tipi taslakları [DESIGN.md](DESIGN.md) içindedir. İçerik ve birincil gezinme JavaScript kapalıyken kullanılabilir olmalı. Hedef WCAG 2.2 AA, 320 px reflow, görünür odak, erişilebilir bağlantı adları ve dil bazlı statik sayfalardır.

## English

The Turkish homepage is `/`. The English site is under `/en/`. Its primary navigation is **About / Members / Teams / Projects / Events / Gallery / Contact**. The event archive has a detail page for NASA Space Apps Challenge 2026 in Bursa. The gallery includes 12 photos from CYBERPEAK’26 and seven from GDG DevFest Bursa 2026. The event archive also includes confirmed DevFest and ongoing Cosmo Hacks participation, with event-scoped internal UHRET teams. The catalog lets students, teachers and visitors find a project, team, source or demo. Each detail page identifies the project scope, the team and the sources. About and Contact share membership information. The 404 page offers recovery links and optional Fenix Snake.

Project slugs are shared between languages and stay stable when content changes. Use the route table above and preserve [legacy links](docs/legacy-migration.md#english). Keep static content and navigation available without JavaScript. The accessibility target is WCAG 2.2 AA, including reflow at 320 px, visible focus, accessible link names and page language metadata.
