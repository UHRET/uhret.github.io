# UHRET depo çalışma kuralları

[English](docs/en/AGENTS.md)

- Eleventy ve Nunjucks statik üretim yapar. Ortak kayıtlar `content/`, site ve dil verisi `src/_data/`, şablonlar `src/` altındadır. [Mimari](docs/adr/001-static-site.md) · [İçerik sözleşmesi](docs/content.md) · [Tasarım](DESIGN.md)
- Gezinme ve içerik JavaScript kapalıyken çalışmalı. Var olan şablonları, veri yapısını ve bileşenleri kullan. Betikleri özellik gerektiren rotalara yükle ve gereksiz bağımlılık ekleme. Türkçe ve İngilizce metni, eş sayfa bağlantılarını ve erişilebilir etiketleri aynı değişiklikte güncelle. Klavye odağını, 320 px genişliği ve azaltılmış hareket ayarını dene.
- `npm ci --ignore-scripts`, `npm run build` ve `npm run check` kullan. Aday içerikte `npm run build:review` ile `python3 scripts/check.py _review --review` çalıştır. Üretilen dizinleri sürümleme.
- İlk sıkıştırılmış HTML+CSS+JS 30 KiB, ilk JS 8 KiB, font 30 KiB, ilk ekran medyası 120 KiB, ilk toplam 180 KiB ve sonradan Fenix Snake 10 KiB sınırında kalmalı. Soğuk Lighthouse ≥90, LCP ≤2,5 sn, CLS ≤0,10. Ölçüm yöntemi [ADR’de](docs/adr/001-static-site.md#performans-bütçesi).
- [Yayın](docs/publication.md) ve [medya](MAINTENANCE.md#medya) kapılarını uygula. Öğrenci verisi, özel belge, onay kanıtı, korumalı inceleme çıktısı ve erişim bilgilerini Git ve kamusal artefakt dışında tut. Yeni izleme ve depolama için kapsam ve onay gerekir.
- Commit ve uzak işlemler için o değişikliğe yetkili katkıcının kendi kimliğini kullan. Commit yazarı, committer ve uzak hesap kimliğini doğrula. Global Git ayarlarını değiştirme, başkasının kimliğini kullanma veya paylaşılan geçmişi yetkisiz yeniden yazma.
- Rutin içerik ve sürümleri yetkili bakımcı onaylayabilir. Dağıtım, push, birleştirme, etiket, release, Pages ve DNS işlemleri açık yetki gerektirir. Kimlik bilgilerini çıktı, örnek veya commit’e koyma. [Bakım](MAINTENANCE.md) · [İlk yayın ve geri alma](docs/pages-release.md)
- Platform geliştirmesi, üyelik sistemleri, eğitimler, XP, sıralamalar veya Arena ile ilgili çalışmalardan önce [Platform handoff belgesini](docs/platform-handoff.md) oku.
