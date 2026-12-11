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
| `event` | Varsa `content/events/<id>.json` kaydına referans. Kayıtta dosya adıyla eşleşen `id` (`independent` katalog için ayrılmıştır), `name`, `location`, `startOn`, `endOn`, HTTPS `source`, `status`, `statusOn` ve `publication` bulunur. Tarihler `YYYY-MM-DD` biçimindedir. İsteğe bağlı `kind`, etkinliğin türünü belirtir. Tamamlanmış katılımı `status: "documented"` ile ve etkinlik bitiminden önce olmayan teyit tarihiyle kaydet. Teyit kanıtını yayın sorumlusuyla doğrula. Yayıma uygun bir projenin bağlı etkinliği de onaylı olmalıdır. |
| `media` | Varsa `publication: "approved"`, `src/assets/projects/` altında izinli AVIF, GIF, JPEG, PNG veya WebP dosyası, `src` alanında `/assets/projects/…` URL’si, `width`, `height`, `credit`, HTTPS `source`, `alt.tr` ve İngilizce ayrıntıda `alt.en`. Dekoratif görselde bilinçli olarak boş alt metin kullanılır. İsteğe bağlı `variants`, aynı görselin daha dar kopyaları için benzersiz `{src, width}` değerleri alır. Varyantların en-boy oranı ana görselle aynı olmalı. En geniş, 360 px veya daha dar varyant dizinde gecikmeli yüklenen küçük resim olarak kullanılır. Ana sayfa küçük resim yüklemez. Onaysız görseli web ağacının dışında incele. Derlemeye yalnızca gösterilen kayıtlara bağlı, izinli proje varlıkları kopyalanır. |

Çalışan bir örnek için [EarthSona proje kaydına](../content/projects/earthsona.json) bakın. Testlere ayrılan `fixture` alanı gerçek proje kayıtlarında kullanılmaz.

Bir slug değişimi gerekiyorsa eski bağlantının geçişini aynı değişiklikte ele al.

Ana sayfa ve proje dizini aynı kataloğu kullanır. Dizinde etkinlik alanı boş projeler önce gelir. Projesi olan etkinlikler başlangıç tarihine, eşitlikte etkinlik kimliğine göre sıralanır. Grup içinde ve ana sayfada sıra ASCII slug’a göredir. Arama ve filtre seçenekleri yayıma uygun, statik listeden türetilir. Takım, etkinlik, bağlantı, teknoloji, lisans ve medya alanlarını iki dil için aynı kayıtta tut.

## Üyeler, takımlar ve ilişkiler

Onaylı kamusal kayıtları `content/members.json` dizisine ekle. Yeni üye için kalıcı ve benzersiz bir `id`, iki dilde ortak, küçük ASCII harf/rakam/kısa çizgili benzersiz bir `slug`, görünen `name`, `publication: "approved"` ve `status: "current"` veya `"former"` gir. Kimliği sonraki düzenlemelerde koru. Bir profil yolu yayımlandıktan sonra slug değişirse eski adresin geçişini aynı değişiklikte ele al.

| Alan | Kullanım |
|---|---|
| `bio`, `links`, `portrait` | İsteğe bağlı. Kısa biyografide hem `tr` hem `en` gerekir. `links.github`, HTTPS GitHub profil adresidir. `links.portfolio`, bir HTTPS portföy adresidir. Portre için aşağıdaki medya biçimini kullan. |
| `profile` | Varsayılan `false`. `true` değeri, iki dilde ayrı profil sayfası üretir. Dizin, katkı listeleri ve Git kaydı için yayın izni ayrı olarak gereklidir. |
| `roleIds` | `content/roles.json` içindeki kuruluş rol kimliklerinin isteğe bağlı, tekrarsız dizisi. Genel üyeler rol ataması olmadan kayıtlı olabilir. `organization` sırası gösterim sırasıdır. Her rolün `label.tr`, `label.en` ve `section` (`leadership`, `advisors`, `general`) alanı vardır. Bölümler sunum içindir. |
| `teamMemberships` | Takım başına tek `{teamId, role, status}` nesnesi. `role`, `captain` veya `member`; `status`, `current` veya `former`. Eski üyenin takım üyelikleri de `former` olur. Takım etiketleri ve gösterim sırası `roles.json` içindeki `team` dizisindedir. |
| `projectIds`, `eventIds` | Üyenin doğrudan katıldığı onaylı proje slug’ları ve etkinlik kimlikleri. Her listede bir kimlik bir kez geçer. Her üyenin katkısını açıkça kaydet. |

Takım adı ve kimliği `content/teams.json` içinde kalır. İsteğe bağlı `description` alanında `tr` ve `en`, isteğe bağlı `status` alanında `active` veya `inactive` kullan. Durumu yalnız teyitli kayıt varsa yaz. Takımın doğrulanmış bağlantıları için isteğe bağlı `links` dizisine `{url, label: {tr, en}}` nesneleri ekle. HTTPS kullan. Portre ve takım logosu (`logo`) için `src`, gerçek piksel `width` ve `height`, `alt.tr` ve `alt.en` kullan. Bilgi taşıyan görsellerde iki alanı da doldur. Yanındaki metni tekrarlayan dekoratif görsel için ikisini de boş bırak. Onaylı raster portreleri `/assets/members/`, logoları `/assets/teams/` altında tanımla. Onaylı dosyayı ilgili `src/assets/` alt dizinine koy. Uzun kenarı en fazla 800 px tut. 320 px’yi aşan bir görsel için aynı oranda, en fazla 320 px `thumbnail: {src, width, height}` ekle. Kart küçük dosyayı, ayrıntı ana dosyayı gösterir. Derleme yalnız kayıtların işaret ettiği normal dosyaları kopyalar.

Projede mevcut `team` ve isteğe bağlı `event` alanları katalogdaki ana takım ve ana etkinliktir. Ortak ekipler veya ek etkinlikler için sırasıyla `additionalTeamIds` ve `additionalEventIds` kullan. Ana kimliği ek diziye tekrar yazma. Üretimde onaylı bir projenin bağlı etkinlikleri de onaylı olmalıdır. Projeden bağımsız takım katılımı etkinlikte isteğe bağlı `teamIds` ile kaydedilir. Takım ve etkinlik bağı, bu kayıt ile yayıma uygun proje ilişkilerinin tekrarsız birleşimidir.

Eleventy’nin `catalog.organization` verisi, üye, takım, proje ve etkinlikleri kimliğe göre erişilebilir kılar. Kaptan ve üye listeleri, katkı listeleri ve karşılıklı bağlantılar bu ilişkilerden türetilir. Eski katalog sıralaması, tekil filtreleri ve sayaçları birincil alanları kullanmaya devam eder. Kurum metinleri ve teyitli manuel üye sayısı kendi kaynaklarında kalır.

Bir üyeyi güncellemek için aynı kaydı düzenle. İzin sürüyorsa eski üyeyi `former` yap. Yalnız profil sayfasını kapatmak için `profile: false` kullan. Üyeyi kamusal içerikten tamamen çıkarmak için kaydı ve varsa yalnız o üyeye ait görselleri kaldır. Daha önce açık Git’e eklenen verinin geçmişte kalabileceğini yayın sorumlusuyla ele al. Aday kayıtlar, kişisel iletişim bilgileri, özel öğrenci kayıtları, özgün fotoğraflar ve izin belgeleri kamusal çalışma ağacının dışında kalır. Üye yükleyicisi incelemede de yalnız onaylı kayıtları kabul eder. Test kayıtları sadece izole test ağacına yazılır. `fixture-` öneki kamusal üye kimliği ve slug için ayrılmıştır. [Yayın kapsamı](publication.md#gizlilik-ve-iletişim)

### Etkinlik kadroları

Etkinlik kaydındaki `teamContext`, takım kimliğiyle eşlenen `{source, challenge}` nesnelerinden oluşur. Bu nesneler takımın etkinliğe kendi kaydıyla katıldığını belirtir. Katılımcı kaydı `id`, `name`, `teamId` ve `publication` alanlarını kullanır. İsteğe bağlı `designation: "owner"` etkinliğin Team Owner kaydını gösterir. Etkinlik kaydı tek başına güncel üyeliğe, kaptanlığa veya bireysel katkıya dayanak oluşturmaz. Kaynakla doğrulanan katkılar için `github` ile `contributions: [{projectId, source}]` girilebilir.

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

### Members, teams and relationships

Add approved public entries to the `content/members.json` array. Set a stable, unique `id`, a unique `slug` shared by both languages, a public display `name`, `publication: "approved"` and a `status` of `current` or `former`. Use lowercase ASCII letters, digits and hyphens for IDs and slugs. Keep the ID when editing. If a published slug changes, handle the old URL in the same change.

| Field | Use |
|---|---|
| `bio`, `links`, `portrait` | Optional. A short bio needs both `tr` and `en`. Use an HTTPS GitHub profile for `links.github` and an HTTPS portfolio URL for `links.portfolio`. Use the image format below for portraits. |
| `profile` | Defaults to `false`. Setting it to `true` generates an individual page in both languages. Public directory listings, credits and Git distribution also require approval. |
| `roleIds` | Optional list of unique organization role IDs from `content/roles.json`. General members can have no role assignments. The `organization` array sets display order. Each role has `label.tr`, `label.en` and a presentation `section` of `leadership`, `advisors` or `general`. |
| `teamMemberships` | One `{teamId, role, status}` per team. The role is `captain` or `member` and the status is `current` or `former`. A former member can only have former team memberships. The `team` array in `roles.json` sets team role labels and display order. |
| `projectIds`, `eventIds` | Unique slugs of approved projects and IDs of approved events the member directly contributed to or attended. Record individual participation explicitly. |

Team names and IDs stay in `content/teams.json`. The optional `description` requires `tr` and `en`. Set optional `status` to `active` or `inactive` when supported by records. For verified team links, use the optional `links` array of `{url, label: {tr, en}}` objects with HTTPS URLs. Portraits and team logos (`logo`) use `src`, pixel `width` and `height`, and `alt.tr` and `alt.en`. Provide both alt texts for informative images and leave both empty for images that repeat adjacent text. Use approved raster assets under `/assets/members/` and `/assets/teams/` respectively. Place the approved file under the matching `src/assets/` directory. Limit the longest edge to 800 px. For images larger than 320 px, add a proportional `thumbnail: {src, width, height}` with a longest edge of 320 px. The card uses the thumbnail and the detail page uses the main image. The build copies only regular files referenced by a record.

A project's existing `team` and optional `event` remain the primary catalog relationships. Use `additionalTeamIds` and `additionalEventIds` for other teams and events. List each ID once across the primary field and the corresponding additional list. In production, an approved project's linked events must also be approved. Record direct team participation in an event with its optional `teamIds`. Each team–event relationship is derived from direct participation and approved projects, with duplicates removed.

Eleventy exposes records keyed by ID under `catalog.organization` for members, teams, projects and events. Use its derived membership, contributor and related-record lists. The existing catalog continues to use primary fields for ordering, filters and counts. Institutional copy and the verified manual member count remain in their existing sources.

Edit the same record to update a member. If public permission is still in effect, mark a departing member `former`. Set `profile: false` to disable only the individual page. Remove the record and any media exclusive to it to withdraw the member from public content. Work with the publication maintainer if the data was already in public Git history. Keep candidates, personal contact details, private student records, original portraits and permission documents outside the public working tree. The member loader accepts only approved records in both production and review. Keep synthetic records in isolated tests. The `fixture-` prefix is reserved for test IDs and slugs. [Publication policy](publication.md#english)

#### Event rosters

The event record may include `teamContext`, with a `{source, challenge}` object for each directly registered team ID. A registration has `id`, `name`, `teamId` and `publication`. Optional `designation: "owner"` identifies the registered Team Owner for that event. Record current membership, captaincy and individual contributions only with separate evidence. Source-backed contributions may use `github` and `contributions: [{projectId, source}]`.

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

### Profil adresi / Profile URL

`id` ilişki anahtarıdır. Benzersiz ASCII `slug` profil adresini, `name` görünen adı belirler.

Use `id` for relationships, a unique ASCII `slug` for the profile URL and `name` for the display name.

### Çoklu etkinlik / Multiple events

Örneğin `"event": "first-event", "additionalEventIds": ["second-event"]` ilk dönem bilgisini korur ve projeyi iki katalog grubunda gösterir. İsteğe bağlı `eventVersions` haritası etkinlik kimliğini doğrulanmış sürüm metnine bağlar. Etkinlik kaydında `projectIds` yalnızca kişinin o etkinlikte doğrulanmış projelerini içerir.

For example, `"event": "first-event", "additionalEventIds": ["second-event"]` preserves the initial period and lists the project in both catalogue groups. Optional `eventVersions` maps event IDs to documented version labels. A registration’s `projectIds` lists only projects verified for that participant at that event.
