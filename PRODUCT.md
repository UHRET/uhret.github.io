# UHRET web sitesi — Ürün tanımı

<!-- impeccable:product-schema 1 -->

Aşağıdaki site haritası ilk yayının hedef kapsamını gösterir. Yerel kaynak taslağı temel rotaları sunar. İlk yayın için [içerik ve kullanım onayları](docs/publication.md) gerekir.

## Platform

web

## Kullanıcılar ve amaç

Öğrenciler nasıl katılabileceklerini, öğretmenler ve okul yönetimi topluluğun bağlılığını ve tarihli çıktılarını, organizatörler ve teknoloji toplulukları doğru proje ve kaynak kaydını bulur. Mentorlar ve iş birliği adayları kurumla hangi kanaldan ve hangi konuda iletişim kurabileceklerini öğrenir. Ana başarı ölçütü, bir ziyaretçinin ana sayfadan bir proje kaynağına veya kurumsal temas bilgisine en çok iki bağlantıyla ulaşabilmesidir.


## Ürün ilkesi

Site, az kaynak tüketimiyle zengin işlevler sunar. Bakım ve yeni bölüm ekleme işlemleri ortak içerik ve şablonlarla yürütülür. Eleventy çıktısında içerik ve gezinme JavaScript kapalıyken kullanılabilir. Tema seçimi ve ana sayfadaki işaretçi tepkisi, küçük ve bağımsız yerel betiklerle eklenir.

## Hedef site haritası

| URL | İlk yayın içeriği |
|---|---|
| `/` | Kurum ve çalışma alanları, yayıma uygun istatistikler, tam katalogdan proje özeti, 2026 Bursa bağlantısı, Projeler ve İletişim. |
| `/hakkimizda/` | Okul bağı, amaç, teyitli tarihçe, yazılım ve hackathon çıktıları. Robotik ve elektronik için hazırlık durumu. |
| `/projeler/` | Bağımsız projeler ve etkinliğe bağlı projeler. Başlık, bağlam ve takım filtreleri. Bursa grubunun kalıcı hedefi `#space-apps-bursa-2026`. |
| `/projeler/<slug>/` | `ares-mission-planner`, `earthsona`, `caly-left-behind`, `blindspot-explorer`, `solar-pulse`. Her sayfada takım, kaynak, kapsam ve varsa demo. |
| `/iletisim/` | Site kullanımı onaylanan kurumsal adres ve sosyal kanallar. GitHub organizasyon profili ve iş birliği yolu. Aktif başvuru açıksa tarihli bağlantı. |
| `/en/` · `/en/about/` · `/en/contact/` | İngilizce ana sayfa, kurum ve temas sayfaları. |
| `/en/projects/` · `/en/projects/<slug>/` | İngilizce proje dizini ve beş projenin iki dilde eş ayrıntıları. |

İlk yayında doğrulanmış Bursa etkinlik kaydı Projeler sayfasına entegre edilir. Birden fazla yayıma hazır kayıt ve sorumlu olduğunda `/etkinlikler/` ve ayrıntı rotaları açılabilir. Takımlar ilk yayında proje içinde, sonuçlar doğrulanan etkinlik kaydı içinde bulunur. Duyurular, başarı arşivi, robotik, elektronik, eğitim, galeri, üyelik ve iş birliği alanları yeterli içerik ve sahibi oluşunca ayrılır.

Üst gezinme **Hakkımızda / Projeler / İletişim**, logo ana sayfaya, ayrı bağlantılar dili ve Sistem, Açık veya Koyu görünümü değiştirir. Proje detayında **Ana sayfa › Projeler › Proje adı** yolu bulunur. Kalıcı slug İngilizce proje adının ASCII, küçük harfli, kısa çizgili karşılığıdır ve dile göre değişmez. Türkçe ve İngilizce yol kökleri ayrıdır. Durumu değişen proje aynı URL’de güncellenir. Bir yol değişikliği olursa eski URL için statik yönlendirme sayfası ve takip edilebilir açık bağlantı kullanılır. Pages üzerinde HTTP 301 sonucu ayar ve dağıtım yöntemine göre ayrıca doğrulanır.

### Eski bağlantıların geçişi

`/#top` ve `/#main-content` aynı kimlikle sürer. `/#hakkimizda` ve `/#alanlar` ana sayfa tanımına ve Hakkımızda’ya, `/#projeler` portföy tanıtımına, `/#hedef-takvimi` tarihli Bursa kaydına, `/#ekip` kamuya açık takım/proje bölümüne, `/#iletisim` iletişim bölümüne karşılık gelir. Eski kimlikler anlamlı ana sayfa hedeflerinde tutulur. Fragment sunucuya gitmediği için bu geçişe sunucu yönlendirmesi uygulanmaz. `uhret-language` tercihi yeni sayfaları otomatik başka dile taşımaz. `/en/#about` ve `/en/#contact` özet bölümlerinde korunur. Eski iki dilli içerik [taşıma çizelgesinde](docs/legacy-migration.md) izlenir.

## Dil, içerik ve kapsam

Tam iki dillilik her ayrıntının, kurumsal bilginin ve gelecekteki etkinliğin iki dilli bakımını gerektirir. İlk yayında Türkçe site, İngilizce kurum sayfaları, iki dilli proje dizini ve beş projenin her iki dildeki tam ayrıntısı yer alır. Eski özet kayıtları için “Türkçe” etiketli bağlantı desteği sürer. `lang`, canonical, `hreflang` ve karşılıklı dil bağlantısı yalnız gerçek eş sayfalarla üretilir. İngilizce içeriğin yayın bakımı için sorumlu editör yayın öncesinde yetkili tarafından belirlenir.


## Marka ve kapsayıcılık

Mevcut UHRET logosu, Fenix, takım logoları ve lacivert/krem/turuncu renk ailesi temel görsel kaynaklardır. Web rengi ve yazı tipi taslakları [DESIGN.md](DESIGN.md) içindedir. İçerik ve birincil gezinme JavaScript kapalıyken kullanılabilir olmalı. Hedef WCAG 2.2 AA, 320 px reflow, görünür odak, erişilebilir bağlantı adları ve dil bazlı statik sayfalardır.
