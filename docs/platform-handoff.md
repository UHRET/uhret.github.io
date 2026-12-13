# UHRET Platform — Geliştirme başlangıcı

[English](#english)

## Kapsam ve mimari

Kurumsal web sitesi bağımsız bir Eleventy/Nunjucks statik uygulaması olarak kalır ve Platform erişilemediğinde çalışmaya devam eder. Dinamik UHRET Platform için ayrı depo (`UHRET/uhret-platform`, planlanan) ve ayrı dağıtım süreci kullanılır. İki uygulama görsel kimliği ve gezinme ilkelerini paylaşır.

| Modül | Sorumluluk |
|---|---|
| Portal | Üye hesapları, kimlik doğrulama ve profil yönetimi |
| Akademi | Eğitimler, görevler, XP, seviyeler ve sıralamalar |
| Arena | Yetkili eğitim amaçlı CTF, yarışmalar ve teknik görevler |

Bu üç modül aynı dinamik uygulamanın parçasıdır. Ortak arka uç ve ilişkisel SQL veritabanıyla modüler monolit başlangıç önerisidir. Framework, veritabanı ürünü ve barındırma P0 fizibilitesinde seçilir.

## Güvenlik ve profil yayını

- Güvenilir, yerleşik kimlik doğrulama kullan. Oturumları ve hesap kurtarmayı güvenli tasarla. Hesapları davetle veya yönetim onayıyla aç. Sunucu tarafında rol tabanlı yetkilendirme uygula. XP, öğrenme rütbeleri ve sıralamalar yönetim yetkisi vermez.
- Parametreli SQL sorguları veya güvenli ORM kullan. SQL injection, XSS, CSRF ve erişim denetimi hatalarına karşı koruma, hız sınırları ve güvenli gizli bilgi yönetimi uygula. Veri minimizasyonu, yedekleme ve hesap silme süreçlerini tasarla.
- Sentetik kullanıcılarla geliştir. Gerçek öğrenci verilerini ve izin belgelerini kamusal Git depolarının dışında tut. CTF ortamlarını ve güvenilmeyen kod yürütmeyi ana uygulamadan, kimlik doğrulama sisteminden ve üretim veritabanından izole et.
- Özel hesap verilerini kamusal üye profillerinden ayrı tut. Kamusal profil değişiklikleri yönetim onayından geçer. Normal Platform kullanıcılarına GitHub yazma veya kamusal siteyi doğrudan değiştirme yetkisi verilmez. Onaylı değişikliklerin statik siteye kontrollü aktarımını P0'da değerlendir.

## P0

Mimari ve fizibiliteyle başla. Kurumsal site deposunu salt okunur referans olarak kullan. Uygulamaya geçmeden önce teknoloji seçeneklerini, güvenlik sınırlarını, profil aktarımını ve işletim gereksinimlerini değerlendir. Marka varlıklarını yeni depoya taşımadan önce lisansı ve kullanım izinlerinin kapsamını kontrol et.

[AGENTS.md](../AGENTS.md) · [DESIGN.md](../DESIGN.md) · [PRODUCT.md](../PRODUCT.md) · [BRAND.md](../BRAND.md) · [ROADMAP.md](../ROADMAP.md) · [MAINTENANCE.md](../MAINTENANCE.md) · [İçerik sözleşmesi](content.md) · [Yayın politikası](publication.md) · [Pages yayın süreci](pages-release.md) · [Statik site mimarisi](adr/001-static-site.md)

## English

### Scope and architecture

The institutional website remains an independent Eleventy/Nunjucks static application and stays usable when the Platform is unavailable. The dynamic UHRET Platform uses a separate repository (planned as `UHRET/uhret-platform`) and deployment process. The applications share visual identity and navigation principles.

| Module | Responsibility |
|---|---|
| Portal | Member accounts, authentication and profile management |
| Academy | Training, tasks, XP, levels and leaderboards |
| Arena | Authorized educational CTFs, competitions and technical challenges |

The three modules belong to one dynamic application. A modular monolith with a shared backend and relational SQL database is the starting proposal. Select the framework, database product and hosting during P0 feasibility.

### Security and profile publication

- Use trusted, built-in authentication with secure sessions and account recovery. Provision accounts by invitation or administrator approval. Enforce role-based authorization server-side. XP, learning ranks and leaderboards confer no administrative privileges.
- Use parameterized SQL queries or a secure ORM. Address SQL injection, XSS, CSRF and broken access control. Apply rate limits and secure secret management. Design for data minimization, backups and account deletion.
- Develop with synthetic users. Keep real student data and consent documents out of public Git repositories. Isolate CTF environments and untrusted code execution from the main application, authentication system and production database.
- Keep private account data separate from public member profiles. Public profile changes require administrator approval. Regular Platform users receive neither GitHub write access nor the ability to modify the public website directly. Evaluate controlled transfer of approved changes to the static site in P0.

### P0

Begin with architecture and feasibility. Use the website repository as a read-only reference. Evaluate technology options, security boundaries, profile transfer and operational needs before implementation. Check asset licenses and the scope of existing permissions before reusing brand assets in the new repository.

[AGENTS.md](en/AGENTS.md) · [DESIGN.md](../DESIGN.md#english) · [PRODUCT.md](../PRODUCT.md#english) · [BRAND.md](en/BRAND.md) · [ROADMAP.md](en/ROADMAP.md) · [MAINTENANCE.md](en/MAINTENANCE.md) · [Content contract](content.md#english) · [Publication policy](publication.md#english) · [Pages release process](pages-release.md) · [Static-site architecture](adr/001-static-site.md#english)
