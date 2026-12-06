# İlk yayın öncesi onaylar

Yayın yetkilisi kararları ve kullanım kapsamını depo dışında kaydeder. Okul ve danışman kurumsal temsil, üst kulüp ifadesi ve veri sorumluluğunu doğrular. Takımlar ve yayın sorumlusu beş projenin Türkçe ve İngilizce ayrıntılarını, takım adlarını ve Bursa etkinliğiyle ilişkiyi onaylar. Yeni iletişim kanalları için hesap sahibi ve bakım sorumlusu doğrulanır.

Amblem, Fenix, türevleri ve seçilen proje medyası için web gösterimi ve kamusal Git dağıtımı ayrı onaylanır. Kodun ve diğer varlıkların hak kapsamı [marka ve lisans envanterinde](../BRAND.md) açıklanır. Belirli bir dosyanın web kullanım onayı, kamusal Git dağıtımını ayrıca kapsamalıdır. Öğrenci bilgilerini ve onay belgelerini ortak kaynak ve artefaktların dışında tutun.

İlk yayın adımları için [Pages geçiş kılavuzunu](pages-release.md) izleyin. Yerel inceleme `noindex, nofollow` taşır ve loopback üzerinde açılır. İndeksleme yönergeleri erişim denetimi sağlamaz. Üretim dağıtım girdisi `_site/` dizinidir.

## Gizlilik ve iletişim

Site kodu form, üyelik veritabanı, analitik, reklam, izleme çerezi veya harici gömme kullanmaz. Tema depolama davranışı [mimari kararda](adr/001-static-site.md) kayıtlıdır. Fenix Snake sesi varsayılan olarak kapalıdır. Oyun sesi ve puan, açık tarayıcı oturumundaki bellekte kalır. Ziyaretçi okul, proje veya platform bağlantısını izlerse hedef hizmet kendi veri akışını yönetir. E-posta gönderildiğinde gönderen adresi, mesaj ve ekler posta hizmetlerince ve gelen kutusu sorumlusunca işlenebilir. Öğrenciye ait belge talep edilmeden önce yetkili kanal ve süreç belirlenir. Depo katkıları ve bildirimleri GitHub üzerinden yürüyen ayrı süreçlerdir. Danışmanlar ilk uygunluk incelemesini yapabilir ve okul yönetiminden hangi onayların gerektiğini belirleyebilir.

## Onaylı adayda insan kabulü

- Fiziksel telefonda dikey ve yatay yönde menüyü, dil geçişini, proje kaynaklarını ve alt bant bağlantılarını dokunarak dene.
- Orca/Firefox ve varsa VoiceOver/Safari veya NVDA ile skip hedefini, landmark sırasını, Menü açma ve kapama anonsunu, proje sayfa yolunu ve liste öğelerini dinle. Türkçe okul adını, İngilizce geçişi ve görsel alternatiflerinin bağlamını kontrol et.
- Gerçek tarayıcıda %200 yakınlaştırma, yalnız metin büyütme ve zorlanan renklerde odağı ve okunabilirliği gözle değerlendir.
- Yetkili önizlemede bilinmeyen iç içe URL’nin HTTP 404 kodunu, eski fragment hedeflerini, paylaşım kartı kırpmasını ve canonical alan adını doğrula.

## Güvenlik bildirim yolu

Doğrulanmış özel bildirim yolu ve sorumlusu için [depo güvenlik politikasına](../SECURITY.md) bakın. `security.txt` isteğe bağlıdır. Eklenirse yalnız izlenen ve yetkilendirilmiş özel kanalı belirtin.
