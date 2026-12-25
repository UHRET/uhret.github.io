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

İki dilli etkinlik arşivi, Bursa NASA Space Apps Challenge 2026 kaydı ve galeri altyapısı. Galeri, gerekli izinleri alınmış fotoğraflar sağlanana kadar boş kalır. [İçerik iş akışı](docs/content.md#etkinlik-arşivi-ve-galeri)

## v2.2.1 · Yayımlandı

SEO ve kurumsal dijital kimlik sürümü. Canlı içeriği yansıtan meta açıklamaları ve doğrulanmış kurumsal yapılandırılmış verileri günceller. [Sürüm notları](CHANGELOG.md)

## v2.2.2 · Etkinlik takvimi ve organizasyon · Yayımlandı

Altı ileriye dönük etkinlik, güncel yönetim ve görevler, kalıcı çalışma ekipleri ve üyelik durumları.

## v2.2.3 · Üye dizini ve depo bakımı

Organizasyon sırası, standart ekip üyesi kartları, doğrulanmış ekip atamaları, bir yeni üye, etkinlik durumu düzeltmeleri ve iki dilli depo bakım rehberi.

## v2.2.5 · Katılım ve galeri

GDG DevFest Bursa katılımı ve ilk galeri albümü, Cosmo Hacks etkinlik takımları, güncel etkinlik takvimi ve danışman öğretmen.

## v2.2.6 · CYBERPEAK’26

UHRET’in CYBERPEAK’26 katılımı tamamlanan etkinliklere eklendi. Etkinlik sayfası 11 öğrencinin profiline ve 12 fotoğraflı albüme bağlandı. Ana sayfadaki tamamlanan katılım sayısı üçe çıktı.

## Sonraki içerik güncellemesi

Yayın izni doğrulanan fotoğraflar, profil görselleri ve etkinlik albümleri.

## v2.3.0 · Planlanan

UHRET tarihçesi ve doğrulanmış geçmiş kayıtlar.

## UHRET Platform · P0 planı

Bağımsız mimari fizibilite ve web sitesine paralel yürütülecek geliştirme projesi. [Platform handoff](docs/platform-handoff.md)
