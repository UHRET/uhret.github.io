# GitHub Pages ilk yayını ve geri alma

[English](#english)

İlk yayın için beş projenin Türkçe ve İngilizce tam ayrıntıları, Bursa etkinliği ve izinli UHRET marka varlıkları gerekir. Üst kulüp ifadesi ya onaylı olmalı ya da kamusal kaynak kapsamından açıkça çıkarılmalıdır. Yayın sorumlusu [içerik ve kaynak kararlarını](publication.md) depo dışında kaydeder. `npm run check -- --first-release`, kapsam işaretlerini ve üretim çıktısını denetler. Yapılan ve ertelenen insan kontrolleri yayın doğrulama kaydında belirtilir.

## Yayın hazırlığı

1. Yayın yetkisini, kaynak ve yayın onaylarını, İngilizce editörü ve kullanılacak Git kimliğini kaydet. Özel alan adının geçerli TLS ile açıldığını ve HTTP’nin HTTPS’ye yönlendiğini doğrula.
2. Canlı `main` SHA’sını, `main /` yayın kaynağını, alan adı ayarını, HTTPS durumunu, önceki Pages dağıtımını ve ana sayfa karmasını kaydet. Yayın sorumlusunun yetkilendirdiği iki dilli, kişisel veri içermeyen statik durum sayfalarını `rollback/website-v2-safe` dalında hazırla. Kök `CNAME` mevcut alan adıyla eşleşmeli. Geçiş öncesi uzak ağacı onaylı arşivle karşılaştır ve yetkili operatörün bu dalı yayın kaynağı olarak seçebileceğini doğrula.
3. Doğrulanmış kamuya açık üretim SHA’sından temiz bir yayın dalı oluştur. Yalnız onaylı kaynak ağacını, testleri ve yayın için gereken ayarları yeni commit’e taşı. Özel geliştirme geçmişini kamusal dala aktarma. Eski kök HTML/JS’nin gerekli referansları için mevcut kamuya açık SHA’yı kullan. Nihai ağacı, dosya içeriğini, erişilebilir olacak tüm commit’leri ve yazar/committer alanlarını denetle. Öğrenci veya izin kayıtları, yerel inceleme ve sentetik derleme çıktıları, iç raporlar veya kimlik bilgileri ortak kaynağa girmez.
4. `.github/workflows/pages-release.yml` dosyasını ve `github-pages` ortamının etkin korumalarını denetle. Dağıtım dalı `main` olmalı. Uygulanan onay ve dal kurallarına uy. Yetkili kişi çalıştırmayı başlatmadan önce yayın kapsamını ve yetkisini kontrol eder.
5. Onaylı ağacın iki temiz derlemesini ve karmalarını karşılaştır. Regresyonu, `--first-release` kapısını, bütün rotaları, üretim metadata’sını, varlık ve kişisel bilgi taramasını ve soğuk performansı aday üzerinde doğrula. Görselleri mobil ve masaüstü genişliklerinde dene. [İnsan kontrollerinin](publication.md) sonuçlarını ve açık kalan işleri kaydet.

## Geçiş ve doğrulama

1. Onaylı yayın dalının CI sonucunu ve artefakt karmalarını doğrula. Pages kaynak ayarını, `main` dosya ağacı değiştirilmeden önce yetkili operatör **GitHub Actions** olarak seçer. Özel alan adı ve HTTPS değerini korur, eski siteyi tekrar kontrol eder. Ayar değişikliğinin etkisini izleyecek ve anında geri alabilecek bir yayın penceresi kullan.
2. Etkin depo kurallarına uyarak onaylı PR’ı `main` dalına al. Oluşan **tam `main` SHA’sını** ve kapsamını doğrula, o SHA için kalite kapılarını geçir. `Publish approved website` işini `main` üzerinde bu SHA ile elle çalıştır. İş yalnız bu deponun `main` referansını ve SHA eşleşmesini kabul eder. Doğrulama işinde `contents/pages: read`, dağıtımda `pages/id-token: write` kullanılır. Tek `pages` eşzamanlılık grubu kullanılır ve çalışmakta olan dağıtım iptal edilmez.
3. İş akışı yalnız `_site/` dizinini paketler. Artefaktın yayın doğrulamasını ve dosya karmalarını yerel adayla karşılaştır. İnceleme ve fixture çıktıları paket dışındadır. Pages Actions kaynağında özel alan adının yetkili kaydı depo ayarındadır. Artefaktın `CNAME` değeri derleme denetiminde canonical alan adıyla karşılaştırılır. GitHub Actions yayını bu dosyayı alan adı ayarı olarak kullanmaz.
4. Dağıtımdan sonra özel alan adı ve `uhret.github.io` için HTTPS/HTTP yönlendirme zincirini, geçerli TLS’yi ve canonical alan adını denetle. TR/EN ana sayfa ve dizinleri, beş ayrıntıyı, Hakkımızda ve İletişim eşlerini, `sitemap.xml`, `robots.txt`, paylaşım kartını, rota ve dil etiketlerini, eski fragment’ları ve iç içe bilinmeyen yolun gerçek HTTP 404’ünü doğrula. Örnek canlı HTML ve varlık karmalarını onaylı artefaktla karşılaştır. Farklı ağdan mobil gözlem yap ve Pages önbelleği nedeniyle test saatini kaydet.

## Geri alma

İlk geçişte kritik rota, içerik, HTTPS veya artefakt farkı görülürse dağıtımı durdur. Yetkili operatör Pages kaynağını **Deploy from a branch → rollback/website-v2-safe → /** olarak seçer. Özel alan adını ve HTTPS ayarını korur. Sertifikayı, yönlendirmeleri, dil bağlantılarını, HTTP 404 durumunu ve onaylı durum sayfası karmalarını doğrular. Bu geçişin geri alma hedefi güvenli durum sayfasıdır. İlk Actions yayını doğrulandıktan sonra önceki onaylı v2 ağacını korumalı PR üzerinden yeni bir geri alma commit’i olarak yayımla. İzin kapsamı geri çekildiyse geri alma içeriğini yeniden onayla.

[Özel Pages iş akışları](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Yayın kaynağı](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Özel alan adı ve CNAME](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [Ortam korumaları](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)

## English

1. Check the current Pages source, HTTPS, domain, production SHA and branch rules. Prepare and verify the privacy-safe `rollback/website-v2-safe` tree for the first migration.
2. Run two clean builds, `npm run check -- --first-release`, artifact and source scans, and the browser checks on the outgoing tree. Verify the branch and PR integration checks on GitHub. Keep authorization and media rights records outside the public repository.
3. Before merging the first Eleventy version, switch the Pages source to GitHub Actions so the branch publisher never serves unbuilt source. Verify the old site still responds. Merge through the PR under current repository rules and verify the merged tree and its exact CI run.
4. Dispatch **Publish approved website** with the merged SHA. Only the deploy job has Pages and ID token write access. Follow any configured environment protections. Compare the deployed artifact with the validated build, then test live routes, images, metadata, redirects and the actual 404 status.
5. Publish a release tag on the verified production SHA after live checks. For a failed initial deployment, use the safe status-page branch as the legacy Pages source and verify the domain, HTTPS, routes and hashes. For later releases, restore a previously approved v2 tree through a PR.
