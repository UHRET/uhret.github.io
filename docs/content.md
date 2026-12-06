# İçerik bakımı

[English](#english)

Varlıkların kökeni, lisansları ve izinleri [marka ve hak envanterinde](../BRAND.md) tutulur.

## Bir proje ekle

1. Yayın sorumlusuyla kapsamı, kaynağı, takım adını ve varsa medya iznini doğrula. Sınırlar [ürün tanımında](../PRODUCT.md).
2. `content/projects/<slug>.json` oluştur. `slug` küçük ASCII harf, rakam ve kısa çizgi kullanır. Dosya adıyla eşleşir ve iki dilde sabit kalır.
3. Takım kimliğini `content/teams.json` içine ekle veya mevcut olanı kullan. Harita anahtarı takım kimliği, değeri `{"name":"…"}` biçiminde kamusal görünen addır.
4. Karar bekleyen kayıtları yalnız özel çalışma alanında tut ve orada `publication: "pending"` kullan. `npm run build:review` ve `python3 scripts/check.py _review --review` çalıştır. `python3 -m http.server 4174 --bind 127.0.0.1 --directory _review` ile yerel incelemeyi aç. Ana sayfayı, iki dilin dizinini, ayrıntıyı ve kaynakları kontrol et.
5. Yayın kapsamını yayın sorumlusu onayladığında `publication: "approved"` kullan. `npm run build` ve `npm run check` ile üretim çıktısını doğrula. Adaylar yalnız `_review/` ve izole test çıktısında görünür. Bu çıktılar yerel olarak etiketlenir ve `noindex` taşır. Üretim artefaktı `_site/` dizinidir.

| Alan | Biçim |
|---|---|
| `slug`, `team`, `status` | Zorunlu. `status` değeri `documented`, `ongoing` veya `planned`. Katalog sayımları için kullanılan bu alan ziyaretçiye gösterilmez. |
| `publication` | Zorunlu. `pending` veya `approved`. `publication` web’de gösterim onayını belirtir. |
| `tr`, `en` | Yeni projelerde iki dilde `title`, `summary` ve `sections` gir. Her bölümde `heading` ve metin dizisi `paragraphs` bulunur. İlk beş projede iki dilde bölüm yapısı yayın kapısının parçasıdır. Eski `description`, `limitations` ve İngilizce `summaryOnly` biçimleri uyumluluk için okunur. |
| `maturity`, `development` | İsteğe bağlı ortak durum kodları. `maturity`: `prototype`, `released`. `development`: `active`, `maintenance`, `paused`, `archived`. Kaynağı, tarihi ve gerekçeyi inceleme kaydına yaz. Kanıtı zayıf alanı boş bırak. |
| `links` | Zorunlu dizi. Öğe alanları `type` (`repository`, `fork`, `demo`, `source`, `documentation`), `label` (ortak metin veya `{tr, en}`) ve HTTPS `url`. Başlıca erişim bağlantısına bir kez `primary: true` ekle. Eski demo kayıtlarında ilk demo bu eylem olarak kullanılır. Diğer bağlantılar kaynaklar bölümünde görünür. `demo` tarayıcıda açılan demolar içindir. İndirilebilir demo deposuna `repository` kullan. Teknik veya lisans iddiası için mümkünse incelenen sürümdeki kaynak dosyasına bağla. |
| `category`, `technologies`, `codeLicense` | İsteğe bağlı. `category`: `research`, `educational`, `visualNovel`. Teknolojiler metin dizisi, doğrulanmış yazılım lisansı metindir. Sadece proje belgesinden bilinen teknolojileri açıklamada belgeye atfet. |
| `publishedOn` | Biliniyorsa `YYYY-MM-DD`. |
| `event` | Varsa `content/events/<id>.json` kaydına referans. Kayıtta dosya adıyla eşleşen `id` (`independent` katalog için ayrılmıştır), `name`, `location`, `startOn`, `endOn`, HTTPS `source`, `status`, `statusOn` ve `publication` bulunur. Tarihler `YYYY-MM-DD` biçimindedir. İsteğe bağlı `kind`, etkinliğin türünü belirtir. Tamamlanmış katılımı `status: "documented"` ile ve etkinlik bitiminden önce olmayan teyit tarihiyle kaydet. Teyit kanıtını yayın sorumlusuyla doğrula. Yayıma uygun bir projenin bağlı etkinliği de onaylı olmalıdır. |
| `media` | Varsa `publication: "approved"`, `src/assets/projects/` altında izinli AVIF, GIF, JPEG, PNG veya WebP dosyası, `src` alanında `/assets/projects/…` URL’si, `width`, `height`, `credit`, HTTPS `source`, `alt.tr` ve İngilizce ayrıntıda `alt.en`. Dekoratif görselde bilinçli olarak boş alt metin kullanılır. İsteğe bağlı `variants`, aynı görselin daha dar kopyaları için benzersiz `{src, width}` değerleri alır. Varyantların en-boy oranı ana görselle aynı olmalı. En geniş, 360 px veya daha dar varyant dizinde gecikmeli yüklenen küçük resim olarak kullanılır. Ana sayfa küçük resim yüklemez. Onaysız görseli web ağacının dışında incele. Derlemeye yalnızca gösterilen kayıtlara bağlı, izinli proje varlıkları kopyalanır. |

Çalışan bir örnek için [EarthSona proje kaydına](../content/projects/earthsona.json) bakın. Testlere ayrılan `fixture` alanı gerçek proje kayıtlarında kullanılmaz.

Bir slug değişimi gerekiyorsa eski bağlantının geçişini aynı değişiklikte ele al.

Ana sayfa ve proje dizini aynı kataloğu kullanır. Dizinde etkinlik alanı boş projeler önce gelir. Projesi olan etkinlikler başlangıç tarihine, eşitlikte etkinlik kimliğine göre sıralanır. Grup içinde ve ana sayfada sıra ASCII slug’a göredir. Arama ve filtre seçenekleri yayıma uygun, statik listeden türetilir. Takım, etkinlik, bağlantı, teknoloji, lisans ve medya alanlarını iki dil için aynı kayıtta tut.

## Kurumsal içerik ve kanallar

- Ad, okul, üst kulüp, gezinme ve web’de kullanılabilen bağlantılar [site verisinde](../src/_data/site.json) tutulur. [Kurum metinleri](../src/_data/institution.json) okul adını aynı veriden alır. Ana sayfaların üretim varsayılanı ve Hakkımızda ortak tanımı kullanır. `src/_data/home.json` içindeki yeni tanıtım ve faaliyet metinleri ile ortak `footer.summary` ve `footer.copyright` alanları ayrı yayın durumlarına sahiptir. Telif yılı, doğrulanabilir ve tekrarlanabilir çıktı için içerikle birlikte güncellenir. Bursa katılımı mevcut etkinlik ve proje kayıtlarına dayanır.
- Genişletilmiş Hakkımızda ve İletişim metinlerini [kurum metni adayında](../src/_data/institutionDraft.json) iki dilde birlikte düzenle. Aday ve üst kulüp ifadesi, ilgili `publication` değeri `pending` olduğu sürece yalnız yerel incelemede görünür. Üst kulüp ifadesi yayın kapsamından çıkarıldığında `parentClub.publication` değeri `omitted` kullanılır ve `name` alanı kaynak ağacına girmez.
- Öğrenci kadrosunu, özel başvuruları, onay kanıtını ve kişisel iletişim bilgilerini deponun dışında tut. [Yayın kontrol listesi](publication.md)

### Gezinme, iletişim ve topluluk istatistikleri

- `site.navigation.pages` her rota için iki dilde etiket ve alt bilgi grubunu tanımlar. Yeni bir rota iki dilde gerçek bir hedefe bağlandığında eklenir. `footerGroups` alt bilgi başlıklarını içerir.
- `site.channels` ortak iletişim listesidir. Dizi sırası gösterim sırasıdır. Her kayıtta benzersiz `id`, `kind`, `url`, iki dilde `label`, `contact` yerleşimi (`school`, `community`, `projects`, `social`) ve `publication` bulunur. Gerektiğinde `footer` grubunu ve hedefin `language` değerini ekle. E-posta için `mailto:`, diğer harici kanallar için HTTPS kullan.
- Mevcut okul ve GitHub kaynakları `baseline` durumunda sürer. Yeni kanal `pending` olduğunda yalnız yerel incelemede, yetkili `approved` yaptığında üretim çıktısında görünür. Kanal sahipliği, kamusal adres ve web kullanımı onayını ayrı doğrula.
- `content/statistics.json` satır sırasını, iki dilli etiketleri ve kaynak türünü tanımlar. `manual` için sayı, teyit tarihi (`verifiedOn`) ve yayın durumu gerekir. Üye bilgileri ve izin belgeleri depo dışında tutulur.
- `projects` görünür belgelenmiş proje kayıtlarını, `teams` görünür projelerden benzersiz takım kimliklerini sayar. `events` etkinlik türünden bağımsız olarak tamamlanmış katılımı gösteren görünür, benzersiz `documented` kayıtları sayar. Planlanan ve devam eden etkinlikler sayılmaz. Çeviriler ve test kayıtları sayıyı artırmaz. Sonucu sıfır olan türetilmiş metrikler gösterilmez.

## Çeviri bakımı

1. Türkçe kaynağı güncelle. Kurumsal tanım, faaliyet durumu, iletişim bağlantıları ve yetki sınırı değiştiğinde aynı değişikliği ilgili İngilizce sayfada kontrol et.
2. Başlık ile kısa özeti ve editoryal bölümleri iki dilde tamamla. Erken geliştirme, sonraki sürümler ve güncel kapsamı kaynakların izin verdiği ölçüde belirt. Aynı slug ile iki ayrıntı ve karşılıklı dil etiketleri otomatik oluşur.
3. Yerel inceleme derlemesinde iki dilin bağlarını, güncel içeriği kontrol et. `npm run build` ve `npm run check` çalıştır. Yayımdan önce yetkili editörle özellikle okul, yarışma, faaliyet ve iletişim ifadelerinin iki dilde aynı kapsamı taşıdığını gözden geçir.
4. İlk beş projenin Türkçe ve İngilizce ayrıntılarını birlikte güncel tut. Eski yayımlanmış bir dil yolu değişirse bağlantıların geçişini aynı değişiklikte belgeleyip doğrula.

## Arama ve paylaşım bilgileri

Başlık, açıklama ve dil eşleri ortak düzende üretilir. Proje ayrıntısının başlığı ve açıklaması kayıt başlığından ve özetinden gelir. Onaylı proje ayrıntıları, görünür sayfa yoluyla aynı kaynaktan `BreadcrumbList` alır. Türkçe ana sayfa, site verisinden `Organization` ve `WebSite` tanımlarını alır.

`_site/sitemap.xml`, üretimdeki dizine uygun sayfaları listeler. Yeni sayfalar ortak düzeni kullandığında, sayfalı şablonlarda `addAllPagesToCollections: true` ayarıyla koleksiyona girer. Gerektiğinde sayfa verisindeki `noindex: true`, rotayı sitemap ve paylaşım metadata’sından çıkarır. `robots.txt` üretim sitemap’ini bildirir.

Paylaşım kartı tanımlandığında görsel dosyası, boyutları ve iki dilde alternatif metin birlikte doğrulanır. Kart görseli normal sayfa yükünde istenmez. Yeni adres ve dil eşleri için `scripts/check.py` hem üretilen bağlantıları hem metadata’yı doğrular.

## English

Use [the EarthSona record](../content/projects/earthsona.json) as a working example. The project's filename and `slug` match and remain the same across languages. Put short summaries and sections under `tr` and `en`. The schema table above lists valid status values, link types, event fields and optional media properties.

Update the shared team name in `content/teams.json` and event details under `content/events/`. A completed event must be documented and have an eligible verification date. The active-member count and verification date live in `content/statistics.json`. Project, team and event totals are derived from published records.

Keep contact destinations, localized labels and navigation in `src/_data/site.json`. Edit memberships and institutional copy in `src/_data/institution.json` and `src/_data/institutionDraft.json`. Edit homepage content in `src/_data/home.json`. Review both languages before changing a publication status.

Use the production build and regression checks in the [README](en/README.md#local-development). For pending text, use the loopback-only review steps in [Maintenance](en/MAINTENANCE.md). Confirm website and public Git permissions for each image and document credits and alt text. Avoid changing generated HTML, canonical URLs, sitemap entries or language links by hand.
