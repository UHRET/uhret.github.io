# Katkı rehberi

[English](docs/en/CONTRIBUTING.md)

Kod, çeviri, erişilebilirlik ve belge katkılarına açığız. Hata bildirirken sayfa adresini, dili, tarayıcıyı ve beklediğiniz davranışı yazın. Güvenlik bulgularını [güvenlik politikasına](SECURITY.md) göre bildirin.

## İlk değişiklik

1. GitHub’da **Fork** ile deponun hesabınıza ait kopyasını oluşturun ve **Code → HTTPS** adresiyle klonlayın. Depoya doğrudan katkı yetkiniz varsa aynı adımları mevcut yerel kopyanızda yapabilirsiniz. [Kurulum](README.md#yerel-çalışma)
2. Güncel `main` üzerinden bir dal açın. Kısa ve konuyu anlatan bir ad kullanın. Örneğin bir içerik değişikliği için `content/update-project-summary`, bir hata için `fix/mobile-menu`.
3. Küçük bir içerik değişikliği için `content/projects/earthsona.json` dosyasındaki `tr.summary` ve `en.summary` alanlarını birlikte güncelleyin. Etkilenen sayfaları iki dilde, dar ekranda ve klavyeyle kontrol edin. [İçerik alanları](docs/content.md)
4. Derleyin, testleri çalıştırın ve diff’i gözden geçirin.

```sh
git switch -c content/update-project-summary
npm ci --ignore-scripts
npm run build
npm run check
git diff
```

5. Yalnız değiştirdiğiniz dosyaları ekleyin. Örneğin `git add content/projects/earthsona.json`, ardından `git commit -m "Update EarthSona summaries"` ve `git push -u origin content/update-project-summary`. Kendi katkıcı kimliğinizi kullanın.
6. GitHub’da UHRET deposunun `main` dalına bir pull request (çekme isteği) açın. Ne değiştiğini, iki dile etkisini ve yaptığınız kontrolleri yazın. İlgili konu varsa bağlayın. CI, GitHub’da otomatik çalışan derleme ve testlerdir. Sonuçlarını ve bakımcı geri bildirimini takip edin. Depo kuralları ve yayın adımları için [bakım kılavuzuna](MAINTENANCE.md) bakın.

Bağımsız inceleme varsayılandır. Katkıcı PR’larını bir bakımcı inceler. Yetkili bakımcıların kendi PR’larında kullanabildiği inceleme istisnası ve her PR için geçerli kontroller [bakım kılavuzunda](MAINTENANCE.md#pull-request-ve-inceleme) açıklanır.

Özgün kodu [GPL-3.0-only](BRAND.md#yazılım-lisansı) kapsamında dağıtabildiğinizden emin olun. Dış malzemelerin kaynağını ve kullanım koşulunu kaydedin. Özel izin kayıtlarını, öğrenci bilgilerini, erişim bilgilerini ve üretilen dosyaları herkese açık Git geçmişine eklemeyin. [Davranış kuralları](CODE_OF_CONDUCT.md)
