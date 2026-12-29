# Yayın kapsamı ve içerik izinleri

[English](#english)

Yetkili bakımcılar rutin içerik değişikliklerini ve sürümleri onaylayabilir. Kaynaklı proje açıklamaları ve rutin bakım için okul onayı gerekmez. Okul adına beyanlarda ve kurumsal temsil söz konusu olduğunda ilgili yetkiyi doğrulayın.

Bir görseli sitede ve açık Git deposunda yayımlamadan önce telif, marka koşulları ve kişisel veri açısından kontrol edin. Hak sahibinin kapsamı belli sözlü veya yazılı izni yeterlidir. Küçük değişikliklerde ayrı onay paketi gerekmez. Gerekli kaynak ve krediyi [varlık envanterinde](../BRAND.md) belirtin. Özel izin yazışmalarını ve öğrenci bilgilerini depoya eklemeyin.

İlk yayın adımları için [Pages geçiş kılavuzunu](pages-release.md) izleyin. Yerel inceleme `noindex, nofollow` taşır ve loopback üzerinde açılır. İndeksleme yönergeleri erişim denetimi sağlamaz. Üretim dağıtım girdisi `_site/` dizinidir.

## Gizlilik ve iletişim

Site kodu form, üyelik veritabanı, analitik, reklam, izleme çerezi veya harici gömme kullanmaz. Tema ve kar tercihlerinin nasıl saklandığı [mimari kararda](adr/001-static-site.md) kayıtlıdır. Fenix Snake sesi varsayılan olarak kapalıdır. Oyun sesi ve puan, açık tarayıcı oturumundaki bellekte kalır. Ziyaretçi okul, proje veya platform bağlantısını izlerse hedef hizmet kendi veri akışını yönetir. E-posta gönderildiğinde gönderen adresi, mesaj ve ekler posta hizmetlerince ve gelen kutusu sorumlusunca işlenebilir. Öğrenciye ait belge talep edilmeden önce yetkili kanal ve süreç belirlenir. Depo katkıları ve bildirimleri GitHub üzerinden yürüyen ayrı süreçlerdir. Danışmanlar ilk uygunluk incelemesini yapabilir ve okul yönetiminden hangi onayların gerektiğini belirleyebilir.

Üye kaydı eklemeden önce izin verilen ad, roller, katılım, biyografi, bağlantılar ve portre kapsamını yayın sorumlusuyla teyit et. Kamusal web sitesi ve açık Git dağıtımı kapsamını ayrı doğrula. İzin kanıtı, henüz onaylanmamış içerik ve fotoğraf asılları özel alanda kalır. Onaylı portreden konum ve diğer tanımlayıcı metadata’yı çıkar. Yetki değişirse kaydı ve ilgili medyayı güncelle veya kaldır. [Üye kayıt biçimi](content.md#üyeler-takımlar-ve-ilişkiler)

## İnsan kontrolleri

İlk sürümün ekran okuyucu testi v2.0.2 yol haritasındadır. Önceki fiziksel cihaz kabulünü ilgili sürümle kaydedin. Tarayıcı otomasyonu sonuçlarını ayrı raporlayın.

- Fiziksel telefonda dikey ve yatay yönde menüyü, dil geçişini, proje kaynaklarını ve alt bant bağlantılarını dokunarak dene.
- Orca/Firefox ve varsa VoiceOver/Safari veya NVDA ile skip hedefini, landmark sırasını, Menü açma ve kapama anonsunu, proje sayfa yolunu ve liste öğelerini dinle. Türkçe okul adını, İngilizce geçişi ve görsel alternatiflerinin bağlamını kontrol et.
- Gerçek tarayıcıda %200 yakınlaştırma, yalnız metin büyütme ve zorlanan renklerde odağı ve okunabilirliği gözle değerlendir.
- Yetkili önizlemede bilinmeyen iç içe URL’nin HTTP 404 kodunu, eski fragment hedeflerini, paylaşım kartı kırpmasını ve canonical alan adını doğrula.

## Güvenlik bildirim yolu

Doğrulanmış özel bildirim yolu ve sorumlusu için [depo güvenlik politikasına](../SECURITY.md) bakın. `security.txt` isteğe bağlıdır. Eklenirse yalnız izlenen ve yetkilendirilmiş özel kanalı belirtin.

## English

Authorized maintainers can approve routine updates and releases. Factual project descriptions and routine maintenance need no school approval. Verify authority for statements made on the school's behalf. For assets, check copyright, brand terms, privacy, and permission for website use and public Git distribution. Informal permission from the rightsholder is sufficient when its scope is clear. Minor updates need no separate approval package. Keep private records and credentials out of the repository.

The website uses no forms, analytics or tracking cookies. Theme and snow preferences stay in the browser. External links and email are handled by the destination services. Keep any new data collection within an authorized scope.

Before adding a member, confirm the permitted display name, roles, participation, bio, links and portrait with the publication maintainer. Verify permission for public website use and public Git distribution separately. Keep permission evidence, pending content and original photos in private storage. Strip location and other identifying metadata from approved portraits. Update or remove records and media when permission changes. [Member content contract](content.md#members-teams-and-relationships)

Record automated checks, physical device tests and human screen-reader tests separately. For release and rollback, follow the [Pages guide](pages-release.md#english). See the [security policy](en/SECURITY.md) for sensitive reports.
