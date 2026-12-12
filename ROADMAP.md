# Yol haritası

[English](docs/en/ROADMAP.md)

## Tamamlanan geliştirme

Website 2.0, Eleventy tabanlı Türkçe ve İngilizce sayfaları, paylaşılan proje ve etkinlik kataloğunu, yayın onayıyla gösterilen sayaç ve temas kanallarını, tema seçimini ve Fenix içeren 404 sayfasını içerir. [Sürüm notları](CHANGELOG.md)

## İlk yayın

İlk sürümün yayın kapsamı, derleme ve canlı doğrulama adımları belgelenmiştir. [Yayın kapsamı](docs/publication.md) · [Pages geçişi](docs/pages-release.md)

## v2.0.4

- Danışman öğretmenlerin geri bildirimi ve ATP ile AMP öğrencilerine başvuru olanağı.
- Küçük metin ve işlev düzeltmeleri, bakım ve güvenlik kontrolleri.
- Yeni okul fotoğrafı, sağlandığında değerlendirilecek.

## v2.1.0

v2.1.0 kapsamında iki dilli ekip ve takım dizinleri, üye profilleri, görevler ve katkı bağlantıları tamamlandı.

### W0 + W1

Eleventy’de [kamusal üye kayıtları, roller ve ilişkiler](docs/content.md#üyeler-takımlar-ve-ilişkiler) hazır. Üye dizini boş başlar. Mevcut beş takım, proje kataloğu ve etkinlik kayıtları korunur.

### V21-W2 + W3

| Hedef | Türkçe | İngilizce |
|---|---|---|
| Topluluk dizini | `/ekip/` | `/en/team/` |
| İsteğe bağlı profil | `/ekip/<slug>/` | `/en/team/<slug>/` |
| Takım dizini | `/takimlar/` | `/en/teams/` |
| Takım ayrıntısı | `/takimlar/<id>/` | `/en/teams/<id>/` |

Nunjucks’ta ortak üye özeti/kartı, liderlik ve danışman bölümleri, takım kartı ve kadro listesi oluştur. Projeye katkı listesi, takıma ilgili proje ve etkinlik listeleri ekle. Sıralamayı rol dizilerinden, ilişkileri `catalog.organization` verisinden al. Etkinlik ayrıntısı yerine mevcut, geçerli bir hedefe bağlan veya etkinliği metin olarak göster.

Portre ve logolar için boyutlu, yerel görseller ve görsel olmadığında metinle çalışan kartlar tasarla. İzinli dosyaları mevcut statik varlık sınırından geçir. Lacivert, krem ve turuncu token’ları, iki tema, tipografi, Fenix ve portföy düzenini koru. Her iki hedef oluştuğunda dil eşlerini ve gezinme bağlantılarını ekle. Onay kapısını, profil uygunluğunu, klavye gezinmesini ve mobil bütçeleri doğrula.

## v2.2.0

**W0–W3 · Yerel aday.** İki dilli etkinlik dizini ve ayrıntıları, galeri, albümler ve dolu kategori sayfaları statik olarak üretilir. Etkinlik, proje, takım ve albüm ilişkileri ortak kayıtlardan türetilir. Bursa NASA Space Apps Challenge 2026 ilk etkinliktir. Yayıma uygun fotoğraflar geldiğinde galeri aynı içerik akışıyla dolacaktır. [İçerik iş akışı](docs/content.md#etkinlik-arşivi-ve-galeri)

**W4 + W5 · İçerik ve yayın.** Gerçek içerik, görsel hakları ve çeviriler incelenir. Yayın yetkisinin ardından Pages dağıtımı ve canlı doğrulama yapılır.

## v2.3.0

- Topluluk tarihçesinin genişletilmesi ve geçmiş kayıtların eklenmesi.

## Keşif · UHRET Academy veya UHRET Arena

Olası bir öğrenme platformu için rekabetçi programlama siteleri ve Ulusiber CTF Arena örnek alınabilir. Hesaplar ve özel ilerleme panoları, algoritma ve programlama soruları, Linux, Git, web, robotik ve elektronik alıştırmaları ile izole ve yetkili eğitim amaçlı CTF çalışmaları değerlendirilebilir. Sunucunun doğruladığı XP ve öğrenme seviyeleri, isteğe bağlı sıralamalar, başarı rozetleri ve topluluk ödülleri de değerlendirilebilir.

Öğrenme seviyeleri topluluk görevlerinden, üyelik uygunluğundan, kaptanlıktan ve yönetim yetkilerinden bağımsız olur. Mevcut statik site korunur. Çalışma ilerlerse bağımsız bir arka uç ve veri deposu değerlendirilebilir. Ön inceleme öğrenci gizliliğini, kimlik doğrulama ve yetkilendirmeyi, sunucu tarafı puanlamayı, yinelenen ödülleri ve kötüye kullanımı önlemeyi, alıştırma izolasyonunu, işletme maliyetini ve bakımı kapsar. Ad ve uygulama kararı keşif aşamasındadır.
