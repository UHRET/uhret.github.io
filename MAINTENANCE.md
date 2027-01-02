# Bakım kılavuzu

[English](docs/en/MAINTENANCE.md)

## Kurumsal kayıtların bakımı

Danışman öğretmenler eğitimsel ve kurumsal rehberlik sağlar. Mentörler deneyimlerine dayalı teknik, akademik veya mesleki destek verir. Yalnız kamusal yayını onaylanan danışmanların kimliğini `content/advisors.json` dosyasına `id`, `name` ve `publication: "approved"` ile ekle. Bu kayıtlar öğrenci üye sayısına, kurula veya profil envanterine girmez.

Kamusal üyelik kaydı geri çekildiğinde ilişkili kişi, profil ve katkı kayıtlarını güncel kaynaktan çıkar. Doğrulanmış tarihsel etkinlik toplamlarını koru. Yayımlanan listeler tarihsel toplamdan daha az kişi içerebilir. Kurumsal iletişim adresi `src/_data/site.json` içindeki `uhret-email` kanalından yönetilir.

## Başlangıç ve yerel inceleme

[README’deki](README.md#yerel-çalışma) Node.js/npm pinlerini, Python 3’ü ve `npm ci --ignore-scripts` kurulumunu kullan. Bir şey değiştirmeden önce `git status --short --branch` ile çalışma ağacını kontrol et. Aday içerik için aşağıdaki komutları depo kökünde çalıştır.

```sh
npm run build:review
python3 scripts/check.py _review --review
python3 -m http.server 4174 --bind 127.0.0.1 --directory _review
```

Aday sayfaları yerel tarayıcıda `http://127.0.0.1:4174/` adresinden aç. İnceleme çıktısı paylaşılmaz, tünel veya proxy arkasında sunulmaz. `noindex` erişim denetimi sağlamaz. Eleventy geliştirme sunucusu ağ arayüzlerini dinleyebildiği için bu sunucuda aday içerik açma. Python’un standart sunucusu eksik bir yola HTTP 404 verir. Fenix içeren özel 404 ekranını aynı yanıtta sınamak için bulunamayan yollarda `_site/404.html` dosyasını 404 durumuyla döndüren yerel sunucu kullan.

Özel etkinlik kadrosunu dışarıda tutulan bir JSON dosyasından incelemek için `npm run build:private -- /mutlak/yol/kadro.json` çalıştır. Komut dosyanın yanına ayrı bir inceleme dizini oluşturur. Çıktıyı `python3 scripts/check.py <çıktı-yolu> --review --private-roster /mutlak/yol/kadro.json` ile kontrol et. Yalnızca loopback üzerinde aç. Ardından kamusal adayı `npm run build` ile ayrı üret.

## İçeriği güncelle

[İçerik sözleşmesi](docs/content.md) alanları ve örnek kayıtları açıklar. Türkçe ve İngilizceyi aynı değişiklikte düzenle.

| İş | Değiştirilecek kaynak |
|---|---|
| Proje ekleme ve güncelleme | `content/projects/<slug>.json`. Yeni kayıt `pending` başlar. Slug’ı, özgün kaynağı, ilgili takımı ve iki dilde başlık, özet ve bölümleri doğrula. |
| Takım ve etkinlik | Ortak takım adını `content/teams.json` içinde tut. `content/events/<id>.json` dosyasında tarih, konum, kaynak, durum ve onay kaydını güncelle. Projeyi etkinlik kimliğine bağla. |
| Üyelik ve sayılar | Hakkımızda ve İletişim, `src/_data/institution.json` içindeki üyelik metnini paylaşır. Aktif üye, proje, takım ve belgelenmiş etkinlik toplamları yayımlanan katalogdan türetilir. |
| Aşama ve geliştirme | Projenin `maturity` ve `development` alanlarını özgün proje kanıtından güncelle. `status` katalog sayımına, `publication` web onayına aittir. Kanıtsız aşama ya da sürüm yazma. |
| İletişim ve gezinme | `src/_data/site.json` içinde her kanal için URL, iki etiket, yerleşim ve onay durumu kullan. Sorumlu ve kamusal kullanım kapsamını teyit et. Üyelik başvuru verisini, test mesajlarını ve kanal erişim bilgilerini depo dışında tut. |
| Diğer iki dilli metinler | Ortak etiketler `src/_data/site.json`, ana sayfa `src/_data/home.json`, kurum sayfaları `src/_data/institution.json` içindedir. Aday kurum alanlarını yayın kapısından geçir. |

Üye kayıtlarını, rolleri ve sayfa uygunluğunu [üye içerik sözleşmesine](docs/content.md#üyeler-takımlar-ve-ilişkiler) göre güncelle. Yerel önizleme için `npm run dev`, kamusal çıktı ve kayıt doğrulaması için `npm run build` ve `npm run check` çalıştır.

Sentetik üye sayfalarını ayrı incelemek için `npm run build:synthetic` ve `python3 scripts/check.py _synthetic --synthetic` çalıştır. `python3 -m http.server 4175 --bind 127.0.0.1 --directory _synthetic` ile yalnız kendi bilgisayarında aç. Sentetik çıktı yerel test içindir. Kamusal dağıtıma gönderilecek dizin `_site/` dizinidir.

## Medya

Projeler için [mevcut medya şemasını](docs/content.md#bir-proje-ekle) kullan. Kaynak ve hak sahibi, kırpma ve türevler, kredi, kamusal site ve Git deposunda dağıtım kapsamlarını ayrı kaydet. Onay kanıtı ve orijinal dosyalar depo dışında kalır. İzinli kopyalarda tarayıcı boyutlarını, alt metni ve atfı denetle.

Dizin açıklamaları etkinlik ve galeri için `src/_data/archiveCopy.json`, üyeler için `src/_data/organizationCopy.json` içindedir. Galeri açıklamasını yayıma uygun albüm listesi belirler. Yayımlanmış albüm yoksa her iki dilde boş durum metni kullanılır. Kuruluşun `sameAs` alanına yalnız kimliği doğrulanmış, yayımlanabilir ve `sameAs: true` seçilmiş kurumsal kanallar girer. Normal iletişim bağlantılarında ayrı yayın koşulu geçerlidir. Takım ve etkinlik detaylarında görünür sayfa yolu ve JSON-LD ortak sayfa kayıtlarını kullanır. Üretim ve inceleme derlemelerinde `npm run check` ve `python3 scripts/check.py _review --review` ile doğrula.

### Yörünge ve mevsim ayarları

`src/_includes/hero-orbits.njk` içinde yalnız yayımlanmış projelerde doğrulanan teknolojilerin SVG yollarını kullan. Kaynak ve lisansları `BRAND.md` ve `src/assets/brand/LICENSE-Orbit.txt` içinde güncelle. Harici betik yükleme.

`src/assets/js/theme.js` içindeki `start` ve `end` İstanbul gece yarısını gösterir. Bitiş anı aralığa dahil değildir. Kapatmak için bitişi geçmişte tut. Tarihleri değiştirirsen iki sınırı, klavyeyi, azaltılmış hareketi, 320 pikseli ve depolama engelini sına. Bu ayar açık sayfada kendiliğinden yenilenir. Etkinlik takvimi ise yeni derleme gerektirir.

### Galeri görselleri

Özgün dosyaları ve izin kanıtını depo dışında tut. Fotoğrafın site gösterimi ve kamusal Git dağıtımı kapsamını, tanınabilir öğrenciler için okul, veli ve kişisel içerik izinleriyle birlikte teyit et. Yayımlanabilir kredi ve gerekliyse kamusal kaynak kaydını sakla. Albümdeki her fotoğraf için küçük resimler ve sınırlı büyük WebP türevi üret.

Aşağıdaki örnekte her türevi özgün fotoğraftan üretmek için aynı komutu `320x320>`, `640x640>` ve `1920x1920>` sınırlarıyla ayrı ayrı kullan. Daha küçük kaynaklarda yalnızca gerçek boyutu birbirinden farklı türevleri sakla. Büyük türevin en az bir küçük resmi olmalı.

```sh
magick '/özel/orijinal.jpg[0]' -auto-orient -colorspace sRGB -alpha off -strip \
  -resize '640x640>' -quality 78 '/özel/inceleme/foto-640.webp'
magick identify -format '%w %h\n' '/özel/inceleme/foto-640.webp'
```

Küçük resim başına 64 KiB, büyük görsel başına 400 KiB sınırını koru. Yalnız CYBERPEAK’26 albümündeki 01, 11, 13 ve 14 ile MTKB Bursa albümündeki 02, 14 ve 17 numaralı tam boy WebP dosyaları için yol ve SHA-256 birlikte eşleştiğinde boyut istisnası uygulanır. Diğer tüm denetimler sürer. Sınırlar içindeki onaylı tam boy dosyaları bayt düzeyinde koru; yeni türevleri gözden geçir. Albüm görünümünde fotoğraf oranı korunur. Kapak kırpması için uygun bir kare seç. Sadece onaylı türevleri `src/assets/gallery/<album-id>/` altına al. Derleme tek kareli WebP’leri (tam boy galeri görsellerinde yalnız doğrulanmış sRGB ICC profili; EXIF, XMP ve diğer metadata reddedilir) kabul eder. Albümü ve çevirileri üretim çıktısında doğrula. [Albüm kaydı](docs/content.md#etkinlik-arşivi-ve-galeri)

Sentetik inceleme için ImageMagick ile `npm run build:archive-review -- /mutlak/yol/yeni-dizin` çalıştır. `python3 scripts/check.py <yeni-dizin>/site --review --archive-fixture <yeni-dizin>/fixture` ile denetle. Artifaktı yalnızca loopback üzerinden aç.

Bağımsız etkinlik kapaklarında 1600 px, 320 KiB ve profilsiz tek kare sınırı korunur. Saydam logoyu işlerken `-alpha off` seçeneğini kullanma ve `-define webp:lossless=true` ile tek kareli kayıpsız WebP üret. Etkinlik ayrıntısında albüm kapağının en büyük küçük resmi kullanılır; ilk yük bütçesine dahildir. Albüm kapağı yeniden kullanıldığında dosyaları çoğaltma. [Etkinlik kapak kayıtları](docs/content.md#etkinlik-kapağı-konum-ve-yarışma-bağlantıları)

### Okul fotoğrafı

Okul fotoğrafı için fotoğrafçıdan ve okulun yetkili temsilcisinden dosya bazında izin al. Yüz, plaka ve başka tanımlayıcıları kadraj dışında tut. Özgün dosyayı çevrimdışı sakla. Görsel yönünü uygula, GPS dahil EXIF, XMP ve IPTC içermeyen WebP varyantları dışa aktar ve çıktıyı metadata denetleyicisiyle kontrol et.

Onaylanan gelecekteki değişiklikte Hakkımızda şablonuna (`src/about.njk`) şartlı bir görsel ekle. Proje medya kaydındaki `src`, gerçek boyutlar, `variants`, `credit`, `source` ve `alt.tr`/`alt.en` modelini kullan. Görsel genişliklerini gerçek yerleşime göre seç. [Mevcut şablondaki](src/_includes/project-media.njk) `srcset` ve `sizes` uygulamasını örnek al. Okul görselinin Hakkımızda’ya özgü veri kaydı, kopyalama kapısı ve çıktı kontrolü gelecekteki değişikliğe dahildir. Okul görselini bir proje kaydına bağlama. Yalnız onaylı varyantları [yerel varlık kopyalama akışına](eleventy.config.cjs) dahil et. İki dilde alternatif metin, görünür fotoğrafçı kredisi, sabit boyutlar, gerekliyse ekran altı tembel yükleme, dar ve geniş ekranda kaynak seçimi ile performans bütçesini doğrula. [Fotoğrafın lisans durumu](BRAND.md#varlık-envanteri)

## Kalite ve güncellemeler

- `npm run build`, `npm run check` ve gerekiyorsa yukarıdaki inceleme kontrolünü çalıştır. Türkçe/İngilizce eş rotaları, JavaScript kapalıyken gezinmeyi, klavye odağını, %200 yakınlaştırmayı, dar ekranda taşmayı, açık/koyu/sistem temasını ve azaltılmış hareketi kontrol et. İnsan ekran okuyucu testi ile otomatik denetimi ayrı kaydet. [İnsan kontrolleri](docs/publication.md#insan-kontrolleri)
- `npm ls --all`, `npm audit` ve `npm audit --omit=dev` çalıştır. Etkilenen sürümü ve çağıran bağımlılığı upstream bildirimiyle eşleştir. Node güvenlik yamalarında [resmî duyuruları](https://nodejs.org/en/blog/vulnerability) ve LTS hattını kontrol et. Pin değişirse `.nvmrc`, `package.json` ve `package-lock.json` birlikte güncellenir. Temiz kurulum, iki çıktı ve regresyonları yenile.
- [Mimari bütçeleri](docs/adr/001-static-site.md#performans-bütçesi) koru. Şablon, CSS, font veya medya değişikliklerinde etkilenen rotanın soğuk Lighthouse ölçümlerini kaydet. Onaylı çıktı ile kaynak ağacını ayrı ayrı kişisel bilgi, sır ve izin açısından denetle.

## Pull request ve inceleme

Üretim değişikliklerinin tamamı `main` dalına pull request ile girer. [Protect main](https://github.com/UHRET/uhret.github.io/rules/28883232) PR’ı, zorunlu `validate` kontrolünü, güncel hedef dalı, çözümlenmiş konuşmaları, silme ve force-push korumasını yetki istisnası olmadan uygular. [Require independent review](https://github.com/UHRET/uhret.github.io/rules/29714891) bağımsız onayı, son incelenebilir push’ın onaylanmasını, eski onayların düşmesini ve atıfsız değişiklikler için ek onayı düzenler. Kurallar CODEOWNERS onayını zorunlu tutmaz.

Bağımsız inceleme varsayılandır. Katkıcıların PR’ları bir bakımcı tarafından incelenir. Yetkili [Website Maintainers](https://github.com/orgs/UHRET/teams/website-maintainers) üyeleri kabul ölçütlerini karşılayan kendi PR’larında yalnızca inceleme istisnasını kullanabilir. GitHub istisnayı işlem yapan hesaba bağlar. Kendi PR’ıyla sınırlı kullanım UHRET politikasıdır. GitHub bu hesaplar için de `REVIEW_REQUIRED` veya `BLOCKED` gösterebilir. İstisna kullanıldığında PR kaydına yazın. PR, CI, dal koruması ve açık birleştirme yetkisi her durumda geçerlidir. Geçerli uygulamayı GitHub’daki etkin kurallar belirler.

## Yayın, geri alma ve devir

Rutin değişikliklerde kapsamı ve kontrolleri PR’da özetleyin. Hak sahibinin kapsamı açık gayriresmî izni yeterlidir. [Yayın onaylarını](docs/publication.md) yetkiliyle kapat. [Pages kılavuzu](docs/pages-release.md) temiz aday, `npm run check -- --first-release`, dağıtım SHA’sı, canlı doğrulama ve geri alma sırasını belirler. `CHANGELOG.md` ve İngilizce eşinde sürümün kapsamını güncelle. Dağıtım SHA’sını ve denetimleri GitHub sürüm kaydına bağla. Etiket, release ve dağıtım için yayın yetkisini kaydedin.

Bir sonraki bakım ekibine depo erişim rollerini, iki dilin editörünü, danışman/yayın irtibatını, korunmuş önceki üretim SHA’sını, son test sonuçlarını, bekleyen izinleri ve güvenlik kanalının sorumlusunu devret. Özel belgeleri yetkili saklama alanında göster. Anahtarları veya parolaları devir metnine koyma. Yeni bakımcı temiz kurulum, yerel doğrulama ve geri alma adımlarını güvenli bir ortamda prova eder.
