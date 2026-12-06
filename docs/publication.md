# Yayın kapsamı ve içerik izinleri

[English](#english)

Yayın yetkilisi kararları ve kullanım kapsamını depo dışında kaydeder. Okul ve danışman kurumsal temsil, üst kulüp ifadesi ve veri sorumluluğunu doğrular. Bakımcı, kamuya açık birincil kaynaklara dayanan özgün proje açıklamalarını ve belgelenen takım ve etkinlik ilişkilerini yayıma kabul edebilir. Danışman ve ekiplerin olağan editoryal geri bildirimleri bakım sürümünde değerlendirilir. Kurum adına yapılan beyanlar, yayımlanmamış bilgiler ve üçüncü taraf materyalleri için ilgili yetki ve haklar ayrıca doğrulanır. Yeni iletişim kanalları için hesap sahibi ve bakım sorumlusu doğrulanır.

İlk yayında UHRET, öğrencilerin yürüttüğü bir topluluk olarak tanıtılır. Bakımcının kapsam kararıyla üst kulüp adı kaynakta ve sitede yer almaz. Bu ilişki ileride kullanılacaksa yetkili okul temsilcisi iki dilli ifadeyi ve web ile açık kaynak kapsamını onaylar.

Amblem, Fenix, türevleri ve seçilen proje medyası için web gösterimi ve kamusal Git dağıtımı ayrı onaylanır. Kodun ve diğer varlıkların hak kapsamı [marka ve lisans envanterinde](../BRAND.md) açıklanır. Kamusal kaynak ağacına alınacak bir dosyaya her iki kullanım için de izin gerekir. Öğrenci bilgilerini ve onay belgelerini ortak kaynak ve artefaktların dışında tutun.

İlk yayın adımları için [Pages geçiş kılavuzunu](pages-release.md) izleyin. Yerel inceleme `noindex, nofollow` taşır ve loopback üzerinde açılır. İndeksleme yönergeleri erişim denetimi sağlamaz. Üretim dağıtım girdisi `_site/` dizinidir.

## Gizlilik ve iletişim

Site kodu form, üyelik veritabanı, analitik, reklam, izleme çerezi veya harici gömme kullanmaz. Tema depolama davranışı [mimari kararda](adr/001-static-site.md) kayıtlıdır. Fenix Snake sesi varsayılan olarak kapalıdır. Oyun sesi ve puan, açık tarayıcı oturumundaki bellekte kalır. Ziyaretçi okul, proje veya platform bağlantısını izlerse hedef hizmet kendi veri akışını yönetir. E-posta gönderildiğinde gönderen adresi, mesaj ve ekler posta hizmetlerince ve gelen kutusu sorumlusunca işlenebilir. Öğrenciye ait belge talep edilmeden önce yetkili kanal ve süreç belirlenir. Depo katkıları ve bildirimleri GitHub üzerinden yürüyen ayrı süreçlerdir. Danışmanlar ilk uygunluk incelemesini yapabilir ve okul yönetiminden hangi onayların gerektiğini belirleyebilir.

## İnsan kontrolleri

İlk sürümün ekran okuyucu testi v2.0.1 yol haritasındadır. Önceki fiziksel cihaz kabulünü ilgili sürümle kaydedin. Tarayıcı otomasyonu sonuçlarını ayrı raporlayın.

- Fiziksel telefonda dikey ve yatay yönde menüyü, dil geçişini, proje kaynaklarını ve alt bant bağlantılarını dokunarak dene.
- Orca/Firefox ve varsa VoiceOver/Safari veya NVDA ile skip hedefini, landmark sırasını, Menü açma ve kapama anonsunu, proje sayfa yolunu ve liste öğelerini dinle. Türkçe okul adını, İngilizce geçişi ve görsel alternatiflerinin bağlamını kontrol et.
- Gerçek tarayıcıda %200 yakınlaştırma, yalnız metin büyütme ve zorlanan renklerde odağı ve okunabilirliği gözle değerlendir.
- Yetkili önizlemede bilinmeyen iç içe URL’nin HTTP 404 kodunu, eski fragment hedeflerini, paylaşım kartı kırpmasını ve canonical alan adını doğrula.

## Güvenlik bildirim yolu

Doğrulanmış özel bildirim yolu ve sorumlusu için [depo güvenlik politikasına](../SECURITY.md) bakın. `security.txt` isteğe bağlıdır. Eklenirse yalnız izlenen ve yetkilendirilmiş özel kanalı belirtin.

## English

The site describes UHRET as a student-led community. An authorized maintainer confirms the publication scope. School representation and statements on the school's behalf require applicable authorization. Use factual, sourced project descriptions, include approved community contact destinations and record media rights for both site display and public Git distribution. Keep student information, credentials, permission records and review artifacts out of public output.

The website uses no forms, analytics or tracking cookies. Theme preference stays in the browser. External links and email are handled by the destination services. Keep any new data collection within an authorized scope.

Record automated checks, physical device tests and human screen-reader tests separately. For release and rollback, follow the [Pages guide](pages-release.md#english). See the [security policy](en/SECURITY.md) for sensitive reports.
