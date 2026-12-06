# UHRET depo çalışma kuralları

[English](docs/en/AGENTS.md)

- Eleventy ve Nunjucks statik üretim yapar. Ortak kayıtlar `content/`, site ve dil verisi `src/_data/`, şablonlar `src/` altındadır. [Mimari](docs/adr/001-static-site.md) · [İçerik sözleşmesi](docs/content.md) · [Tasarım](DESIGN.md)
- Gezinme ve içerik JavaScript kapalıyken çalışmalı. Betikleri özellik gerektiren rotalara yükle. Türkçe ve İngilizce metni, adresleri ve erişilebilir etiketleri eşleştir. Özellik dondurması boyunca yalnız onaylı düzeltme, güvenlik ve yayın hazırlığı değişikliklerini yap.
- `npm ci --ignore-scripts`, `npm run build` ve `npm run check` kullan. Aday içerikte `npm run build:review` ile `python3 scripts/check.py _review --review` çalıştır. Üretilen dizinleri sürümleme.
- İlk sıkıştırılmış HTML+CSS+JS 30 KiB, ilk JS 8 KiB, font 30 KiB, ilk ekran medyası 120 KiB, ilk toplam 180 KiB ve sonradan Fenix Snake 10 KiB sınırında kalmalı. Soğuk Lighthouse ≥90, LCP ≤2,5 sn, CLS ≤0,10. Ölçüm yöntemi [ADR’de](docs/adr/001-static-site.md#performans-bütçesi).
- [Yayın](docs/publication.md) ve [medya](MAINTENANCE.md#medya) kapılarını uygula. Öğrenci verisi, özel belge, onay kanıtı, korumalı inceleme çıktısı ve erişim bilgilerini Git ve kamusal artefakt dışında tut. Yeni izleme ve depolama için kapsam ve onay gerekir.
- Site sahibinin yerel commit’lerinde yazar ve committer `grassified <199361834+grassified@users.noreply.github.com>` olmalı. Kimliği commit sonrası doğrula. Global Git ayarlarını, hesap kimliğini veya geçmişi değiştirme.
- Dağıtım, push, birleştirme, etiket, release, Pages ve DNS işlemleri açık yetki gerektirir. Kimlik bilgilerini çıktı, örnek veya commit’e koyma. [Bakım](MAINTENANCE.md) · [İlk yayın ve geri alma](docs/pages-release.md)
