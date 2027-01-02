# İçerik bakımı

[English](#english) · [Members in English](#members-teams-and-relationships)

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
| `event` | Varsa `content/events/<id>.json` kaydına referans. Birden çok etkinlik için aşağıdaki arşiv iş akışına bak. Yayıma uygun projenin bağlı etkinlikleri de onaylı olmalıdır. |
| `media` | Varsa `publication: "approved"`, `src/assets/projects/` altında izinli AVIF, GIF, JPEG, PNG veya WebP dosyası, `src` alanında `/assets/projects/…` URL’si, `width`, `height`, `credit`, HTTPS `source`, `alt.tr` ve İngilizce ayrıntıda `alt.en`. Dekoratif görselde bilinçli olarak boş alt metin kullanılır. İsteğe bağlı `variants`, aynı görselin daha dar kopyaları için benzersiz `{src, width}` değerleri alır. Varyantların en-boy oranı ana görselle aynı olmalı. En geniş, 360 px veya daha dar varyant dizinde gecikmeli yüklenen küçük resim olarak kullanılır. Ana sayfa küçük resim yüklemez. Onaysız görseli web ağacının dışında incele. Derlemeye yalnızca gösterilen kayıtlara bağlı, izinli proje varlıkları kopyalanır. |

Çalışan bir örnek için [EarthSona proje kaydına](../content/projects/earthsona.json) bakın. Testlere ayrılan `fixture` alanı gerçek proje kayıtlarında kullanılmaz.

Bir slug değişimi gerekiyorsa eski bağlantının geçişini aynı değişiklikte ele al.

Ana sayfa ve proje dizini aynı kataloğu kullanır. Dizinde etkinlik alanı boş projeler önce gelir. Projesi olan etkinlikler başlangıç tarihine, eşitlikte etkinlik kimliğine göre sıralanır. Grup içinde ve ana sayfada sıra ASCII slug’a göredir. Arama ve filtre seçenekleri yayıma uygun, statik listeden türetilir. Takım, etkinlik, bağlantı, teknoloji, lisans ve medya alanlarını iki dil için aynı kayıtta tut.

## Üyeler, takımlar ve ilişkiler

Onaylı kamusal kayıtları `content/members.json` dizisine ekle. Yeni üye için kalıcı ve benzersiz bir `id`, iki dilde ortak, küçük ASCII harf/rakam/kısa çizgili benzersiz bir `slug`, görünen `name`, `publication: "approved"` ve `status` için `active`, `inactive`, `former` veya `alumni` gir. Eski `current` kayıtları aktif kabul edilir. Ad düzeltildiğinde veya üye geri döndüğünde aynı kimliği ve yayımlanmış slug’ı koru. Bir profil yolu yayımlandıktan sonra slug değişirse eski adresin geçişini aynı değişiklikte ele al.

| Alan | Kullanım |
|---|---|
| `bio`, `links`, `portrait` | İsteğe bağlı. Kısa biyografide hem `tr` hem `en` gerekir. `links.github`, HTTPS GitHub profil adresidir. `links.portfolio`, bir HTTPS portföy adresidir. Portre için aşağıdaki medya biçimini kullan. |
| `profile` | Varsayılan `false`. `true` değeri, iki dilde ayrı profil sayfası üretir. Dizin, katkı listeleri ve Git kaydı için yayın izni ayrı olarak gereklidir. |
| `roleIds` | `content/roles.json` içindeki kuruluş rol kimliklerinin isteğe bağlı, tekrarsız dizisi. Genel üyeler rol ataması olmadan kayıtlı olabilir. `organization` sırası gösterim sırasıdır. Her rolün `label.tr`, `label.en` ve `section` (`leadership`, `advisors`, `general`) alanı vardır. Bölümler sunum içindir. |
| `teamMemberships` | Takım başına tek `{teamId, role, status}` nesnesi. `role`, `captain` veya `member`; `status`, `current` veya `former`. Eski üyenin takım üyelikleri de `former` olur. Takım etiketleri ve gösterim sırası `roles.json` içindeki `team` dizisindedir. |
| `projectIds`, `eventIds` | Üyenin doğrudan katıldığı onaylı proje slug’ları ve etkinlik kimlikleri. Her listede bir kimlik bir kez geçer. Her üyenin katkısını açıkça kaydet. |

Takım adı ve kimliği `content/teams.json` içinde kalır. İsteğe bağlı `description` alanında `tr` ve `en`, isteğe bağlı `status` alanında `active` veya `inactive` kullan. Durumu yalnız teyitli kayıt varsa yaz. Takımın doğrulanmış bağlantıları için isteğe bağlı `links` dizisine `{url, label: {tr, en}}` nesneleri ekle. HTTPS kullan. Portre ve takım logosu (`logo`) için `src`, gerçek piksel `width` ve `height`, `alt.tr` ve `alt.en` kullan. Bilgi taşıyan görsellerde iki alanı da doldur. Yanındaki metni tekrarlayan dekoratif görsel için ikisini de boş bırak. Onaylı raster portreleri `/assets/members/`, logoları `/assets/teams/` altında tanımla. Onaylı dosyayı ilgili `src/assets/` alt dizinine koy. Uzun kenarı en fazla 800 px tut. 320 px’yi aşan bir görsel için aynı oranda, en fazla 320 px `thumbnail: {src, width, height}` ekle. Kart küçük dosyayı, ayrıntı ana dosyayı gösterir. Derleme yalnız kayıtların işaret ettiği normal dosyaları kopyalar.

Projede mevcut `team` ve isteğe bağlı `event` alanları katalogdaki ana takım ve ana etkinliktir. Ortak ekipler veya ek etkinlikler için sırasıyla `additionalTeamIds` ve `additionalEventIds` kullan. Ana kimliği ek diziye tekrar yazma. Üretimde onaylı bir projenin bağlı etkinlikleri de onaylı olmalıdır. Projeden bağımsız takım katılımı etkinlikte isteğe bağlı `teamIds` ile kaydedilir. Takım ve etkinlik bağı, bu kayıt ile yayıma uygun proje ilişkilerinin tekrarsız birleşimidir.

Eleventy’nin `catalog.organization` verisi, üye, takım, proje ve etkinlikleri kimliğe göre erişilebilir kılar. Kaptan ve üye listeleri, katkı listeleri ve karşılıklı bağlantılar bu ilişkilerden türetilir. Birincil etkinlik, projenin ilk geliştirme bağlamını korur. Katalog, projeyi ilişkili her etkinliğin altında gösterir ve etkinlik filtresi bu ilişkileri kullanır. Proje ve etkinlik sayaçları uygun kayıtları kanonik kimlik başına bir kez sayar. Etkinliğe özgü katılım, genel takım üyeliğinden ayrı kaydedilir. Kurum metinleri kendi kaynağında kalır.

Bir üyeyi güncellemek için aynı kaydı düzenle. İzin sürüyorsa eski üyeyi `former` yap. Yalnız profil sayfasını kapatmak için `profile: false` kullan. Üyeyi kamusal içerikten tamamen çıkarmak için kaydı ve varsa yalnız o üyeye ait görselleri kaldır. Daha önce açık Git’e eklenen verinin geçmişte kalabileceğini yayın sorumlusuyla ele al. Aday kayıtlar, kişisel iletişim bilgileri, özel öğrenci kayıtları, özgün fotoğraflar ve izin belgeleri kamusal çalışma ağacının dışında kalır. Üye yükleyicisi incelemede de yalnız onaylı kayıtları kabul eder. Test kayıtları sadece izole test ağacına yazılır. `fixture-` öneki kamusal üye kimliği ve slug için ayrılmıştır. [Yayın kapsamı](publication.md#gizlilik-ve-iletişim)

### Kurul ve kalıcı çalışma ekipleri

`positions.json` yürütme ve kurul koltuklarını tanımlar. `members.json` içindeki `roleIds` atamaları belirler. Yürütme üyeleri de kuruldadır. Boş Donanım Başkanı pozisyonu kurul modelinde tutulur ve Donanım & Atölye Ekibi altında gösterilir. `departments.json` ekipleri, ekip başkanı ve koordinatör pozisyonlarını, iki dilli görevleri tanımlar. Ek ekip üyeliğini yalnız teyitliyse üyede `departmentMemberships: [{departmentId, status}]` ile kaydet. Buradaki durum `active` veya `former` olabilir. Yarışma takımı geçmişi `teamMemberships` alanında bağımsız kalır. Mentörlük ve okul danışmanlığı ayrı ilişkilerdir. Danışman öğretmen kimliklerini özel tut.

Yalnız aktif üyelere güncel kurul ve ekip sorumluluğu atanabilir. `publication: "approved"`, `profile` ve `publishMembershipStatus` ayrı kararlardır. Sonuncusu ancak geçmiş üyelik durumunun gösterimi ayrıca onaylandıysa açılır. Mevcut proje ve etkinlik katkıları aynı kimliğe bağlı kalır.

Üye dizini sırasıyla Üst Yönetim, Yönetim Kurulu, Danışmanlar, Mentörler, PR, Medya & Sponsorluk Ekibi, Hackathon & Yazılım Ekibi, Donanım & Atölye Ekibi ve Üyeler bölümlerini gösterir. Kurulun en çok beş koltuğu vardır ve kişi başına bir koltuk atanabilir. İki üst yönetim üyesi bu koltukların içindedir.

Her operasyonel ekip için `departments.json` içinde benzersiz, pozitif bir tam sayı olan `displayOrder` kullan. Ekip başkanı kısa bir profil bağlantısıyla, boş başkanlık atama etiketiyle gösterilir. Üye kartı önce üst yönetim, kurul veya mentör bölümünde, ardından ilk aktif operasyonel ekipte, kalan üyeler için Üyeler bölümünde görünür. Ekip sırası birden fazla ataması olan üyelerin kart konumunu belirler. Bütün aktif ekip ilişkileri profilde görünür. Dizinde ad ve kurum içi görevle arama yapılır. Unvanı değiştirmek için `content/positions.json` içindeki ilgili görevin iki dildeki etiketini düzenle. Rol kimliğini, yönetim kurulunu ve atamaları koru. Yarışma takımları ve kaptanlıklar profilde ve takım sayfalarında görünür.

Mentörleri teknik, akademik veya mesleki deneyimlerine göre seç. Lise ve üniversite öğrencileri, akademisyenler, sektör çalışanları ve diğer deneyimli kişiler mentör olabilir. Mentörler tavsiye verir, beceri gelişimini ve projeleri destekler, deneyim paylaşır ve uygun etkinliklere katılabilir. Kurul üyeliği, ekip başkanlığı, idari yetki, bağlayıcı karar ve üye yönetimi ayrı atamalardır. Dizin sırası mentörlerin danışmanlık rolüne görünürlük kazandırır. Okul danışmanlığı ve gizliliği ayrı yürütülür.

Önceki etkinlik katılımı bulunmayan yeni bir aktif üye için benzersiz kimlik, slug, onaylı ad, `status: "active"`, `publication: "approved"`, `profile: true` ve `roleIds: ["member"]` yeterlidir. Ek bilgi yayımlanmadığında profil varsayılan avatarı ve görevi gösterir. Tarihsel katılım mevcut ilgili etkinlik, takım, proje ve profil sayfalarında kalır.

### Etkinlik kadroları

Etkinlik kaydındaki `teamContext`, takım kimliğiyle eşlenen `{source, challenge, challengeUrl?}` nesnelerinden oluşur. Bu nesneler takımın etkinliğe kendi kaydıyla katıldığını belirtir. Katılımcı kaydı `id`, `name`, `teamId` ve `publication` alanlarını kullanır. İsteğe bağlı `designation: "owner"` etkinliğin Team Owner kaydını gösterir. Etkinlik kaydı tek başına güncel üyeliğe, kaptanlığa veya bireysel katkıya dayanak oluşturmaz. Kaynakla doğrulanan katkılar için `github` ile `contributions: [{projectId, source}]` girilebilir.

Kamusal etkinlik kaydına yalnızca yayın kapsamı teyitli `registrations` öğeleri `publication: "approved"` ile eklenir. Özel inceleme dosyası ise etkinlik kimliklerini `publication: "pending"` öğeleri dizileriyle eşleyen bir JSON nesnesidir. Dosya depo dışında tutulur. [Yerel inceleme komutu](../MAINTENANCE.md#başlangıç-ve-yerel-inceleme)

### Yayın sorumlusu için örnek giriş

Önce aşağıdaki alanları özel bir çalışma notunda hazırla. Kamuya açık site ve Git kapsamı teyit edilince onaylı alanları üye kaydına aktar. Kullanılmayan isteğe bağlı alanları atla.

| Bilgi | Örnek alanlar |
|---|---|
| Görünen ad ve durum | `name`, `status` |
| Kalıcı kimlik ve sayfa | `id`, `slug`, `profile` |
| Görevler ve katılım | `roleIds`, her takım için `{teamId, role, status}`, `projectIds`, `eventIds` |
| İsteğe bağlı içerik | `bio.tr`, `bio.en`, `links.github`, `links.portfolio`, onaylı portre ve alternatif metin |
| İsteğe bağlı takım içeriği | Takım kimliği, iki dilli kısa açıklama, onaylı logo, kaynakla doğrulanmış durum ve bağlantılar |

## Etkinlik arşivi ve galeri

Her etkinlik `content/events/<id>.json` dosyasında tutulur. `id` dosya adıyla eşleşir ve ilişkileri taşır. `slug`, iki dildeki sayfa adresidir. Ortak görünen ad için `name`, çevrilen adlar için ayrıca `title: {tr, en}` kullan. `summary` iki dilde zorunlu, `description` isteğe bağlıdır. Tür `kind` ile, UHRET’in doğrulanmış rolü `roles` ile kaydedilir. `content/archive-taxonomy.json` dosyasındaki türler ve galerinin kategori etiketleri şablon değişikliği olmadan genişletilebilir.

| İş | Kayda yazılacaklar |
|---|---|
| Tamamlanan etkinlik ekle | `status: "completed"` ve bağımsız `participation` durumunu kullan. `participated` için bitiş gününden erken olmayan teyit tarihi `statusOn`, kamusal `verificationSource` ve doğrulanmış rolü gir. Önceki `documented` kayıtlar kendi doğrulama kurallarıyla okunur. |
| Haricî etkinliği duyur | `status: "scheduled"`, `startOn`, `statusOn` ve teyit edilen isteğe bağlı alanları gir. UHRET planını `participation` ile belirt. Planlama sayılarını, uygunluk notlarını ve doğrulama kayıtlarını özel çalışma alanında tut. |
| UHRET’in etkinliğini ekle | `roles: ["organizer"]` ve `organizer: {"tr":"UHRET","en":"UHRET"}` kullan. Ortak düzenleme ve belgeye dayanan destek için sırasıyla `co-organizer` ve `supporter` kullan. |
| Durumu güncelle | Devam ediyorsa `ongoing`, ertelendiyse `postponed`, iptal edildiyse `cancelled` ve teyit günü `statusOn` kullan. Tarihe bağlı durum yalnız `scheduled` kayıtlar için derlemede güncellenir. Sadece doğrulanmış yeni tarih ve kayıt bilgilerini gir. |
| Bir projeyi iki etkinliğe bağla | Projede ana `event` kimliğini koru, ikinci kimliği `additionalEventIds` dizisine ekle. Varsa her etkinlik sürümünü `eventVersions` içinde kimlikle eşle. Katılımcının gerçek proje kaydını ilgili etkinliğin `registrations[].projectIds` dizisine ekle. |

Tarihler `YYYY-MM-DD`, saatler `HH:MM` kullanır. Saat eklersen `timeZone` için örneğin `Europe/Istanbul` yaz. Varsa `format` değeri `physical`, `online` veya `hybrid` olur. `venue`, `city`, `organizer`, `fees` ve `results` iki dillidir. `program` iki dilli satır dizisidir. `source`, `verificationSource` ve `registrationUrl` HTTPS kullanır. `registrationDeadline` tarih biçimindedir. Kayıtlar ve takım ilişkileri isteğe bağlıdır.

`publication` yayın uygunluğunu, `status` takvimi, `participation` UHRET’in katılım durumunu belirtir. Katılım durumları arşiv taksonomisindedir. İleriye dönük kişi listelerini ve başvuru verilerini kamusal Git dışında tut. `milestones` her aşama için taksonomiden farklı bir `kind`, tarih veya UTC `at` ve bunun düzenleyici `timeZone` değerini alır. Koşullu final için `conditional: true` kullan. Saatli aşamalar Türkiye saatiyle gösterilir. Düzenleyicinin saat dilimi kaynak kayıtta korunur. Yalnız doğrulanmış saatleri yayımla. Geçmiş başvurular kapalı görünür.

Günler açıklanmadıysa `status: "planned"` ve örneğin `"period": {"year": 2027, "tr": "2027 yarıyıl tatili", "en": "2027 semester break"}` kullan. Bu kayıtlar kesin tarihli kayıtlardan sonra sıralanır ve yalnız sayfa yolu şeması alır. Tarih kesinleştiğinde `period` yerine `startOn`, gerekiyorsa `endOn` ekle ve durumu `scheduled` yap. Başvuru tarihini başlangıç tarihi olarak kullanma. Yayın öncesinde taksonominin `referenceAt` anını ve dönemi elle gözden geçir.

Dizinde yalnız `ongoing` ve `participating` birlikteyse kayıt üst bölümde bir kez gösterilir. Ana sayfa aynı öncelikle en fazla üç kayıt seçer. Yaklaşan etkinlikler tarih sırasındadır. Değerlendirilenler boş yer kalırsa eklenir. Etkinlik dizininde katılım ve takvim ayrı filtrelerdir. Ortak etkinlik türlerini kullan. Düzenleyici için doğrulanmış ayrı bir HTTPS adresi varsa `organizerUrl` ve konum için doğrulanmış katalog kaydı varsa `locationId` ekle.

Etkinlik durumu filtresi, sonuç bulunmasa bile merkezi taksonomideki beş seçeneği sunar. İptal edilen etkinlik arşivde kalır, yaklaşan etkinlik tanıtımından çıkar ve kayıt bağlantısı kapanır. UHRET katılım durumu ayrı tutulur. İptal kaydı tek başına katılımı veya katılmama kararını doğrulamaz ve daha önce belgelenen ilişkileri silmez.

Derleme güncel saati kullanır. Yeniden üretmek için `UHRET_REFERENCE_AT=2027-01-02T01:45:20Z npm run build` çalıştır. Taksonomideki sabit an katalog testleri içindir. Pages her saat yalnız son kararlı sürüm main ile aynıysa takvim özetini karşılaştırır. Değişiklik varsa aynı SHA yeniden yayımlanır. Süresi dolan katılım uyarılarını doğrula. Günleri belirsiz etkinlikler için takvim dosyası üretilmez.

Bir albüm için `content/albums/<id>.json` oluştur. Örneğin `atolye-2027.json` içinde `id: "atolye-2027"`, sayfa için `slug: "elektronik-atolyesi"`, `title: {tr, en}`, `startOn`, `categoryIds: ["workshops", "community"]`, `photos`, `coverId` ve `publication` kullan. İsteğe bağlı `endOn`, `summary` ve `description` ekleyebilirsin. Bağımsız albümde `eventId` yoktur. Bir etkinliğe birden çok albüm bağlamak için her albüme aynı `eventId` yaz. Yalnız belgeli bağı olan takımları `teamIds`, projeleri `projectIds` ile ekle. Ters bağlantıları site üretir.

Yeni kategori için `archive-taxonomy.json` içindeki `categories` haritasına benzersiz anahtar ve `{slug, label: {tr, en}, description: {tr, en}}` ekle. Bu anahtarı albümde kullan. Kategori, ilk onaylı albümüyle iki dilde görünür.

`photos` dizisindeki her öğe `id`, `publication`, iki dilli `alt`, `credit`, `display: {src, width, height}` ve genişliğe göre artan `thumbnails: [{src, width, height}]` kullanır. `caption` varsa iki dilli, kamusal `source` varsa HTTPS olmalıdır. `coverId` onaylı bir fotoğrafın kimliğidir. Fotoğraf sırası dizi sırasıdır. [Görsel işleme ve izinler](../MAINTENANCE.md#galeri-görselleri)

Yeni kayıt ve görselleri özel çalışma alanında hazırla. Site ve kamusal Git kullanımı onaylandığında `publication: "approved"` yap. Bir fotoğrafı kaldırırken kaydını ve artık kullanılmayan türevleri çıkar, gerekirse yeni `coverId` seç. Albüm geri çekilince türetilmiş bağlantıları ve varsa boşalan kategori sayfalarını derleme kaldırır. Etkinliği geri çekerken bağlı proje ve albümlerdeki ilişkileri güncelle, onaylı üye referanslarını ve gerekiyorsa etkinliğe özel kadro ilişkilerini temizle. Kayıt silmeden önce diğer dosyalardaki kimlik referanslarını ara. Eksik veya yayıma uygun olmayan zorunlu ilişkiler derlemeyi durdurur.

### Etkinlik kapağı, konum ve yarışma bağlantıları

- Bağımsız kapak için etkinliğe `cover` ekle. `type`, `event-logo`, `organizer-logo`, `poster`, `photo` veya `group-photo` olur. `publication`, iki dilli `alt`, isteğe bağlı iki dilli `caption`, `credit` ve kamusal `source` kullan. `display: {src, width, height}` ve boyuta göre sıralı `thumbnails: [{src, width, height}]` albümle aynı biçimdedir. İzinli türevler `/assets/events/<etkinlik-id>/` altında tutulur.
- Albümün mevcut kapağını kullanmak için `cover: {"albumId":"atolye-2027"}` yaz. Albümün veya kapak fotoğrafının yayından kalkması durumunda etkinlik kapaksız görünür. Başka bir kapağa geçmek için kaydı düzenle.
- Kamusal mekân için `content/locations.json` dosyasına bir kimlik ve `{label:{tr,en}, mapUrl, source}` gir. Kurumun ve adresin eşleştiğini resmî sayfa ve harita kaydından doğrula. Etkinliğe `locationId` yaz. Harita doğrulanamadığında `mapUrl` ekleme veya etkinlikte `location` ile düz metin kullan. Bu kayıt yalnız kamusal mekânlar içindir.
- `teamContext[teamId].source` resmî takım kaydıdır. `challenge` yarışma konusunun başlığı, `challengeUrl` ilgili yılın doğrulanmış konu sayfasıdır. Konu adresi bilinmiyorsa `challengeUrl` alanını çıkar. Etkinliğe özgü kaptanlık ayrı kaynakla doğrulanmışsa ilgili onaylı kayda `confirmedCaptain: true` gir. Platformun `designation: "owner"` kaydı kendi başına kaptanlık etiketi üretmez.

## Kurumsal içerik ve kanallar

- Ad, okul, üst kulüp, gezinme ve web’de kullanılabilen bağlantılar [site verisinde](../src/_data/site.json) tutulur. [Kurum metinleri](../src/_data/institution.json) okul adını aynı veriden alır. Ana sayfaların üretim varsayılanı ve Hakkımızda ortak tanımı kullanır. `src/_data/home.json` içindeki yeni tanıtım ve faaliyet metinleri ile ortak `footer.summary` ve `footer.copyright` alanları ayrı yayın durumlarına sahiptir. Telif yılı, doğrulanabilir ve tekrarlanabilir çıktı için içerikle birlikte güncellenir. Bursa katılımı mevcut etkinlik ve proje kayıtlarına dayanır.
- Genişletilmiş Hakkımızda ve İletişim metinlerini [kurum metni adayında](../src/_data/institutionDraft.json) iki dilde birlikte düzenle. Aday ve üst kulüp ifadesi, ilgili `publication` değeri `pending` olduğu sürece yalnız yerel incelemede görünür. Üst kulüp ifadesi yayın kapsamından çıkarıldığında `parentClub.publication` değeri `omitted` kullanılır ve `name` alanı kaynak ağacına girmez.
- Öğrenci kadrosunu, özel başvuruları, onay kanıtını ve kişisel iletişim bilgilerini deponun dışında tut. [Yayın kontrol listesi](publication.md)

### Gezinme, iletişim ve topluluk istatistikleri

- `site.navigation.pages` her rota için iki dilde etiket ve alt bilgi grubunu tanımlar. Yeni bir rota iki dilde gerçek bir hedefe bağlandığında eklenir. `footerGroups` alt bilgi başlıklarını içerir.
- `site.channels` ortak iletişim listesidir. Dizi sırası gösterim sırasıdır. Her kayıtta benzersiz `id`, `kind`, `url`, iki dilde `label`, `contact` yerleşimi (`school`, `community`, `projects`, `social`) ve `publication` bulunur. Gerektiğinde `footer` grubunu ve hedefin `language` değerini ekle. E-posta için `mailto:`, diğer harici kanallar için HTTPS kullan.
- İsteğe bağlı `sameAs: true`, yalnız UHRET’i temsil ettiği doğrulanan yayımlanabilir GitHub organizasyonu veya kurumsal sosyal profil için geçerlidir. Kaynak depoları, okul ve kişisel hesaplar kapsam dışıdır. Site bağlantısı yayın onayı tek başına kimlik ilişkisi kurmaz.
- Mevcut okul ve GitHub kaynakları `baseline` durumunda sürer. Yeni kanal `pending` olduğunda yalnız yerel incelemede, yetkili `approved` yaptığında üretim çıktısında görünür. Kanal sahipliği, kamusal adres ve web kullanımı onayını ayrı doğrula.
- `content/statistics.json` satır sırasını, iki dilli etiketleri ve kaynak türünü tanımlar. `manual` için sayı, teyit tarihi (`verifiedOn`) ve yayın durumu gerekir. Üye bilgileri ve izin belgeleri depo dışında tutulur.
- `projects` görünür belgelenmiş proje kayıtlarını, `teams` görünür projelerden benzersiz takım kimliklerini sayar. `events` etkinlik türünden bağımsız olarak tamamlanmış ve UHRET’in belgeli katılımını gösteren görünür, benzersiz kayıtları sayar. `activeMembers` onaylı katalogdaki aktif üye kimliklerini sayar. Planlanan ve devam eden etkinlikler sayılmaz. Çeviriler ve test kayıtları sayıyı artırmaz. Sonucu sıfır olan türetilmiş metrikler gösterilmez.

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

Update the shared team name in `content/teams.json` and event details under `content/events/`. A completed event must be documented and have an eligible verification date. The homepage derives active members, projects, teams and documented activities from published records.

Keep contact destinations, localized labels and navigation in `src/_data/site.json`. Edit memberships and institutional copy in `src/_data/institution.json` and `src/_data/institutionDraft.json`. Edit homepage content in `src/_data/home.json`. Review both languages before changing a publication status.

Use the production build and regression checks in the [README](en/README.md#local-development). For pending text, use the loopback-only review steps in [Maintenance](en/MAINTENANCE.md). Confirm website and public Git permissions for each image and document credits and alt text. Avoid changing generated HTML, canonical URLs, sitemap entries or language links by hand.

### Members, teams and relationships

Add approved public entries to the `content/members.json` array. Set a stable, unique `id`, a unique `slug` shared by both languages, a public display `name`, `publication: "approved"` and a `status` of `active`, `inactive`, `former` or `alumni`. Existing `current` entries count as active. Use lowercase ASCII letters, digits and hyphens for IDs and slugs. Keep the original ID and published slug when correcting a name or reinstating a member. If a published slug changes, handle the old URL in the same change.

| Field | Use |
|---|---|
| `bio`, `links`, `portrait` | Optional. A short bio needs both `tr` and `en`. Use an HTTPS GitHub profile for `links.github` and an HTTPS portfolio URL for `links.portfolio`. Use the image format below for portraits. |
| `profile` | Defaults to `false`. Setting it to `true` generates an individual page in both languages. Public directory listings, credits and Git distribution also require approval. |
| `roleIds` | Optional list of unique organization role IDs from `content/roles.json`. General members can have no role assignments. The `organization` array sets display order. Each role has `label.tr`, `label.en` and a presentation `section` of `leadership`, `advisors` or `general`. |
| `teamMemberships` | One `{teamId, role, status}` per team. The role is `captain` or `member` and the status is `current` or `former`. A former member can only have former team memberships. The `team` array in `roles.json` sets team role labels and display order. |
| `projectIds`, `eventIds` | Unique slugs of approved projects and IDs of approved events the member directly contributed to or attended. Record individual participation explicitly. |

Team names and IDs stay in `content/teams.json`. The optional `description` requires `tr` and `en`. Set optional `status` to `active` or `inactive` when supported by records. For verified team links, use the optional `links` array of `{url, label: {tr, en}}` objects with HTTPS URLs. Portraits and team logos (`logo`) use `src`, pixel `width` and `height`, and `alt.tr` and `alt.en`. Provide both alt texts for informative images and leave both empty for images that repeat adjacent text. Use approved raster assets under `/assets/members/` and `/assets/teams/` respectively. Place the approved file under the matching `src/assets/` directory. Limit the longest edge to 800 px. For images larger than 320 px, add a proportional `thumbnail: {src, width, height}` with a longest edge of 320 px. The card uses the thumbnail and the detail page uses the main image. The build copies only regular files referenced by a record.

A project's existing `team` and optional `event` remain the primary catalog relationships. Use `additionalTeamIds` and `additionalEventIds` for other teams and events. List each ID once across the primary field and the corresponding additional list. In production, an approved project's linked events must also be approved. Record direct team participation in an event with its optional `teamIds`. Each team–event relationship is derived from direct participation and approved projects, with duplicates removed.

Eleventy exposes records keyed by ID under `catalog.organization` for members, teams, projects and events. Use its derived membership, contributor and related-record lists. The primary event preserves the original development context. The catalogue lists projects under every associated event and uses those relationships for event filtering. Project and event totals count eligible records once per canonical ID. Event-specific participation is recorded separately from general team membership. Institutional copy remains in its existing source.

Edit the same record to update a member. If public permission is still in effect, mark a departing member `former`. Set `profile: false` to disable only the individual page. Remove the record and any media exclusive to it to withdraw the member from public content. Work with the publication maintainer if the data was already in public Git history. Keep candidates, personal contact details, private student records, original portraits and permission documents outside the public working tree. The member loader accepts only approved records in both production and review. Keep synthetic records in isolated tests. The `fixture-` prefix is reserved for test IDs and slugs. [Publication policy](publication.md#english)

#### Board and operational departments

`positions.json` defines executive and board seats. Assign seats through `roleIds` in `members.json`. The executive officers also serve on the board. The vacant hardware position remains in the board model and appears under Hardware & Workshop. `departments.json` defines the permanent departments, head and coordinator positions, and bilingual responsibilities. Record additional confirmed assignments using `departmentMemberships: [{departmentId, status}]` on the member, with `active` or `former` status. Competition history uses the independent `teamMemberships` field. Mentorship is separate from official school advising. Keep advising teacher identities private.

Only active members can hold current board and department appointments. Decide `publication: "approved"`, `profile` and `publishMembershipStatus` independently. Set the last flag only with specific eligibility to show a person's membership status. Existing project and event credits stay linked to the same identity.

The directory shows Executive Leadership, Board of Directors, Advisors, Mentors, PR, Media & Sponsorship Team, Hackathon & Software Team, Hardware & Workshop Team, then Members. The board has up to five seats and each person may hold one. Both executive officers occupy seats within that limit.

Give each operational department a unique positive integer `displayOrder` in `departments.json`. Show a compact profile link for its president or a vacancy label. Use the standard member card once per person, first in executive leadership, the board or mentorship, then in their first active department by display order, then in Members. All active department assignments appear on the profile. The directory filters by name and institutional role. To rename a role, edit both labels in `content/positions.json`. Preserve role IDs, board membership and appointments. Competition affiliations and captaincies remain on profiles and team pages.

Select mentors for their technical, academic or professional experience. Mentors may be high school or university students, academics, industry professionals or other experienced individuals. They advise, support skill development and project work, share experience and may join appropriate activities. Board membership, department leadership, administrative authority, binding decisions and member management require separate appointments. Directory order gives visibility to the advisory role. Official school advising follows a separate confidential process.

For a new active member with no event history, a unique ID, slug, approved name, `status: "active"`, `publication: "approved"`, `profile: true` and `roleIds: ["member"]` are sufficient. The minimal profile uses the default avatar and shows the role. Historical participation stays on the relevant event, team, project and eligible profile pages.

#### Event rosters

The event record may include `teamContext`, with a `{source, challenge, challengeUrl?}` object for each directly registered team ID. A registration has `id`, `name`, `teamId` and `publication`. Optional `designation: "owner"` identifies the registered Team Owner for that event. Record current membership, captaincy and individual contributions only with separate evidence. Source-backed contributions may use `github` and `contributions: [{projectId, source}]`.

Add `registrations` to the public event record only for entries with confirmed publication scope and `publication: "approved"`. For private review, use an external JSON object mapping event IDs to arrays of entries with `publication: "pending"`. [Local review command](en/MAINTENANCE.md)

#### Input example for the publication maintainer

Collect these fields in a private working note. Transfer approved fields to the member record after confirming the scope for the public website and Git repository. Omit unused optional fields.

| Information | Example fields |
|---|---|
| Display name and status | `name`, `status` |
| Stable identity and page | `id`, `slug`, `profile` |
| Roles and participation | `roleIds`, `{teamId, role, status}` for each team, `projectIds`, `eventIds` |
| Optional member content | `bio.tr`, `bio.en`, `links.github`, `links.portfolio`, approved portrait and alt text |
| Optional team content | Team ID, bilingual short description, approved logo, documented status and verified links |

### Doğrudan katılım ve etkinliğe özel takımlar / Direct participation and event-specific teams

Konferans gibi doğrudan katılımda kanonik öğrenci kaydındaki `eventIds` alanına onaylı etkinlik kimliğini ekle. `internalTeams` etkinlik kaydında her takım için benzersiz `id`, iki dilli `name`, kanonik `memberIds` dizisi ve bu dizideki tek `captainId` alanlarını taşır. Etkinlik ilişkisi bu listelerden türetilir; yinelenen öğrenci kimlikleri reddedilir. Bu iç takımlar yarışma takım sayısını veya kurumsal rollerini değiştirmez. Resmî takım kaydı, proje ve katkı ayrı doğrulama gerektirir. İç takımdan resmî takıma geçerken onaylı kanonik kayıt ve doğrudan `eventIds` ilişkisini ekle; taşınan öğrencileri iç listeden çıkar.

`participating` doğrulanan süregelen katılımı ifade eder. Ana sayfa sabit `referenceAt` anına göre önce katılımı süren devam eden etkinlikleri, sonra tarih sırasıyla yaklaşan etkinlikleri seçer. İptaller ve katılınmayacak etkinlikler seçilmez. Yalnız tamamlanan `participated` etkinlikleri sayaçta yer alır.

`content/advisors.json` içinde yetkilendirilmiş danışman için `id`, `name`, `publication: "approved"` kullan. Danışman profili ekip dizininde kendi kimliğini kullanır. Doğrulanmış katılım için etkinliğe `advisorIds` ve misafir öğrenci adları için `guests` ekle. İkisi de öğrenci sayısı ve takım ilişkilerinin dışında kalır.

For direct attendance, add the approved event ID to the canonical member's `eventIds`. Each event-level `internalTeams` roster has a unique `id`, bilingual `name`, canonical `memberIds` and one `captainId` from that list. Member event relationships are derived from the rosters, with duplicate participant IDs rejected. Internal rosters preserve the canonical competition-team count and institutional roles. Official registrations, projects and contributions require separate verification. When promoting an internal roster, add the approved canonical registration and direct `eventIds` relationship, then remove the migrated members from the internal roster.

`participating` records verified ongoing attendance. At the fixed `referenceAt`, the homepage first selects ongoing events with active participation, then upcoming events in chronological order. Cancelled and non-attended events are excluded. Only completed `participated` events contribute to the counter.

Record approved faculty advisors in `content/advisors.json` with `id`, `name` and `publication: "approved"`. Advisor profiles use their IDs in the directory. Record verified attendance with event `advisorIds` and guest student names in `guests`. Neither contributes to student counts or teams.

### Profil adresi / Profile URL

`id` ilişki anahtarıdır. Benzersiz ASCII `slug` profil adresini, `name` görünen adı belirler.

Use `id` for relationships, a unique ASCII `slug` for the profile URL and `name` for the display name.

### Çoklu etkinlik / Multiple events

Örneğin `"event": "first-event", "additionalEventIds": ["second-event"]` ilk dönem bilgisini korur ve projeyi iki katalog grubunda gösterir. İsteğe bağlı `eventVersions` haritası etkinlik kimliğini doğrulanmış sürüm metnine bağlar. Etkinlik kaydında `projectIds` yalnızca kişinin o etkinlikte doğrulanmış projelerini içerir.

For example, `"event": "first-event", "additionalEventIds": ["second-event"]` preserves the initial period and lists the project in both catalogue groups. Optional `eventVersions` maps event IDs to documented version labels. A registration’s `projectIds` lists only projects verified for that participant at that event.

## Event archive and gallery

Create an event at `content/events/<id>.json`. The stable `id` matches the filename. The separate `slug` sets both public URLs. Give it a shared `name`, optional translated `title: {tr, en}`, required bilingual `summary` and optional bilingual `description`. Use a `kind` from `archive-taxonomy.json` and explicit `roles` for UHRET’s involvement.

| Task | Record change |
|---|---|
| Add a completed event | Use `status: "completed"` alongside the independent `participation` state. For `participated`, add a public `verificationSource`, verification date `statusOn` on or after the end date, and confirmed roles. Earlier `documented` entries retain their verification requirements. |
| Announce an outside event | Use `status: "scheduled"`, `startOn` and `statusOn`, plus any verified optional fields. Record UHRET’s plan with `participation`. Keep planning figures, eligibility notes and verification records in the private workspace. |
| Add a UHRET event | Use `roles: ["organizer"]` and `organizer: {"tr":"UHRET","en":"UHRET"}`. Use `co-organizer` for a jointly organized event or `supporter` for documented support. |
| Update a status | Set `ongoing`, `postponed` or `cancelled` with the verification date in `statusOn`. Update dates and registration information as confirmed. Calendar changes never establish completed attendance. |
| Link a project to two events | Keep its primary `event`, add the other ID to `additionalEventIds`, and add any verified `eventVersions` by ID. Use the relevant event’s `registrations[].projectIds` for individual project participation. |

Dates use `YYYY-MM-DD`. For times, use `HH:MM` and a timezone such as `Europe/Istanbul`. Optional `format` values are `physical`, `online` and `hybrid`. Use bilingual values for `venue`, `city`, `organizer`, `fees` and `results`, and bilingual rows for `program`. The optional `registrationDeadline` uses the date format. Use HTTPS for public sources and registration links.

`publication` controls visibility, `status` controls the calendar and `participation` records UHRET’s involvement. See the archive taxonomy for allowed states. Keep future participant identities and registration details outside public Git. Each `milestones` entry uses a distinct taxonomy `kind`, either calendar dates or a UTC `at` instant with the organizer’s `timeZone`. Use `conditional: true` for a qualifying final. Timed milestones display Türkiye time. Preserve the organizer’s timezone in the source record. Publish verified times only. Past application deadlines display as closed.

For an announced period without dates use `status: "planned"` and, for example, `"period": {"year": 2027, "tr": "2027 yarıyıl tatili", "en": "2027 semester break"}`. These records sort after dated entries and receive only breadcrumb markup. Replace `period` with `startOn` and optional `endOn` when confirmed, then set `scheduled`. Keep deadlines separate. Review the period and taxonomy `referenceAt` instant before publication.

The directory features each approved `ongoing` event with `participating` status once. The homepage selects up to three entries, starting with the same group, followed by upcoming events in date order. Use remaining slots for events under consideration. The directory filters calendar status and UHRET participation separately. Use broad shared event types. Set `organizerUrl` for a verified distinct HTTPS organizer address and `locationId` for a verified venue in the location catalogue.

The event status filter offers all five centralized taxonomy options even when there are no matches. A cancelled event stays in the archive, leaves upcoming promotion and loses its active registration link. UHRET participation is tracked independently. A cancellation alone establishes neither attendance nor a decision to skip the event, and documented relationships remain intact.

Builds use the current time. Reproduce with `UHRET_REFERENCE_AT=2027-01-02T01:45:20Z npm run build`. The taxonomy instant anchors catalog tests. Pages compares calendar state hourly only when main matches the latest stable release and redeploys that SHA on change. Verify expired attendance warnings manually. Events without firm dates have no calendar file.

Create an album at `content/albums/<id>.json`. For example use `id: "atolye-2027"`, `slug: "elektronik-atolyesi"`, `title: {tr, en}`, `startOn`, `categoryIds: ["workshops", "community"]`, `photos`, `coverId` and `publication`. You can add `endOn`, `summary` or `description`. Omit `eventId` for an independent album. To link several albums to one event, give each album the same `eventId`. Use `teamIds` and `projectIds` for documented associations. The build derives the reverse links.

To add a category, give it a unique key and `{slug, label: {tr, en}, description: {tr, en}}` under `categories` in `content/archive-taxonomy.json`. Refer to the key in an album. Categories get two pages once they have an approved album.

Each ordered photo entry has `id`, `publication`, bilingual `alt`, `credit`, `display: {src, width, height}` and `thumbnails: [{src, width, height}]` in increasing width order. Optional `caption` is bilingual and optional public `source` uses HTTPS. The `coverId` identifies an approved photo. [Gallery media workflow](en/MAINTENANCE.md#gallery-images)

Review new records and rights privately before setting `publication: "approved"`. To withdraw a photo, remove its entry and unused derivatives and choose a new cover if necessary. Withdrawing an album removes derived links and any category left empty. When withdrawing or deleting an event, update dependent projects, albums and approved member references. Check the event’s roster links too. The build reports broken and ineligible references.

### Event covers, venues and challenge links

- Add a `cover` to the event with `type` set to `event-logo`, `organizer-logo`, `poster`, `photo` or `group-photo`. Use `publication`, bilingual `alt` and optional bilingual `caption`, `credit` and public `source`. Use the album image format for `display` and ascending `thumbnails`, with approved derivatives in `/assets/events/<event-id>/`.
- To reuse an album cover, set `cover: {"albumId":"atolye-2027"}`. The current eligible cover appears on the event. When the album or photo is withdrawn, the event falls back to the layout without a cover.
- Add a verified public venue under its stable ID in `content/locations.json` with `{label:{tr,en}, mapUrl, source}`. Match the official venue address to the Google Maps or OpenStreetMap listing. Reference the ID with `locationId`. If the map is unresolved, omit `mapUrl` or keep the event’s plain `location` text.
- Keep the team registration URL in `teamContext[teamId].source`. Set `challenge` to the official challenge title and add `challengeUrl` after confirming the matching edition and destination. The title remains readable without a link. Use `confirmedCaptain: true` only with separate verification of event captaincy. The original `designation: "owner"` remains in the source record.
