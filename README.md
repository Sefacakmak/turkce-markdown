# Türkçe MD Onarıcı

**Bozulmuş Türkçe karakterleri düzeltin, birleşmiş kelimeleri ayırın, Markdown tablolarını düzenleyin.**

Türkçe MD Onarıcı, mevcut `.md` dosyalarını onarmaya yardımcı olan bir tarayıcı uygulamasıdır. Dosyanızı seçin, yapılan değişiklikleri inceleyin ve düzeltilmiş kopyayı UTF-8 olarak indirin.

**Kurulum gerektirmez · Sunucuya dosya göndermez · İnternetsiz çalışır**

---

## Neden bu uygulama?

Bir belgenin Markdown’a dönüştürülmesinden veya yanlış karakter kodlamasıyla açılmasından sonra `Türkçe` yerine `TÃ¼rkÃ§e` görebilirsiniz. Bazı belgelerde kelimeler birbirine yapışır, tablolar gereksiz boş sütunlarla dolar.

Bu uygulama, dönüşümden **sonra oluşmuş Markdown dosyaları** üzerinde çalışır. PDF veya Word dosyasını Markdown’a dönüştürmez.

## Neler yapabilir?

| Özellik | Açıklama |
| --- | --- |
| Türkçe karakter onarımı | Yanlış kodlama nedeniyle oluşmuş `Ã¼ → ü` gibi dizileri düzeltmeyi dener. |
| Belge karakter eşlemesi | Belirli dönüşüm hatalarında `³ → ü`, `² → ı`, `■ → ş` gibi eşlemeler uygular. |
| Kelime ayırma | Yerleşik Türkçe sözlük ve eklediğiniz kelimelerle birleşmiş dizileri ayırmayı dener. |
| Tablo düzenleme | Tamamen boş sütunları kaldırır, eksik hücreleri boş tamamlar ve tablo satırlarını düzenler. |
| Tabloyu metne çevirme | İsteğe bağlı olarak tanınan tüm tabloların hücrelerini metin satırlarına dönüştürür. |
| Değişiklikleri inceleme | İlk 100 kelime ayrımını satır numarasıyla listeler; belirsiz durumları bildirir. |
| Elle düzenleme | İndirmeden önce sonuç metnini doğrudan düzenlemenizi sağlar. |
| UTF-8 çıktı | İsteğe bağlı BOM ile `.duzeltilmis.md` uzantılı bir kopya indirir. |

## Hızlı başlangıç

1. Bu depoyu indirin veya bilgisayarınıza klonlayın.
2. [index.html](index.html) dosyasını güncel bir tarayıcıda açın.
3. Bozuk `.md` veya `.markdown` dosyanızı seçin. İsterseniz metni doğrudan yapıştırın.
4. Kaynak metin ile düzeltilmiş sonucu karşılaştırın.
5. **Düzeltilmiş dosyayı indir** düğmesine basın.

Uygulamayı kullanmak için Node.js, paket kurulumu veya yerel sunucu gerekmez. Dosya başına sınır **10 MB**’dir.

## Örnekler

### Karakter onarımı

```text
Önce: TÃ¼rkÃ§e
Sonra: Türkçe
```

Belge karakter eşlemesi etkin olduğunda:

```text
Önce: B÷l³m³
Sonra: Bölümü
```

### Birleşmiş kelimeler

Ek sözlüğe `kedi maması satılmaktadır` kelimelerini yazdığınızda:

```text
Önce: Kedimamasısatılmaktadır.
Sonra: Kedi maması satılmaktadır.
```

### Boş tablo sütunları

Önce:

```markdown
| | Ürün | | Adet |
| --- | --- | --- | --- |
| | Elma | | 3 |
| | Armut | | 5 |
```

Sonra:

```markdown
| Ürün | Adet |
| --- | --- |
| Elma | 3 |
| Armut | 5 |
```

## Onarım seçenekleri

### Kaynak kodlama

**Otomatik algıla**, önce BOM içeren UTF-16 dosyalarını kontrol eder. Diğer dosyaları UTF-8 olarak okumayı dener; geçersiz UTF-8 verisi için Windows-1254’e geçer.

| Kodlama | Kullanım |
| --- | --- |
| UTF-8 | Modern metin ve Markdown dosyaları. |
| Windows-1254 | Eski Türkçe Windows metinleri. ISO-8859-9’un Türkçe harfleriyle de uyumludur. |
| UTF-16 LE / BE | BOM varsa otomatik algılanır; BOM yoksa elle seçilmelidir. |

Otomatik algılama bir tahmindir. Sonuç doğru görünmüyorsa kaynak kodlamayı elle seçin.

### Karakter onarımı

- **Otomatik:** Kodlama bozulmalarını onarır. Belge eşlemesini, ayırt edici `U+F8BC`, `■` ve `²/³` işaretleri birlikte bulunduğunda uygular.
- **Kodlama bozulması:** `Ã¼ → ü` gibi dizilere odaklanır.
- **Belge karakter eşlemesi:** Örnek belgelerden çıkarılmış karakter eşlemelerini uygular; ardından kodlama onarımını dener.

Birden fazla kez bozulmuş metin için en fazla üç kodlama onarım geçişi yapılır. Belge eşlemesi evrensel değildir: gerçek matematik sembollerini de değiştirebilir.

### Kelime sözlüğü

**Kelime sözlüğünü genişlet** alanına kelimeleri boşlukla ayırarak ekleyebilirsiniz.

- Birleşmiş bir ifadeyi ayırmak için doğru kelimelerini ayrı ayrı yazın.
- Bitişik kalması gereken bir terimi tek kelime olarak ekleyin.
- Otomatik ayrım, 14–160 harf uzunluğundaki dizilerde tek bir sözlük ayrımı bulunursa uygulanır. Aday sözlük parçaları en fazla 32 harftir.

Bu yöntem bir Türkçe dil modeli veya kapsamlı dil bilgisi çözümleyicisi değildir. Doğru bir kelimeyi de ayırabilir; değişiklik listesini kontrol edin.

### Tablo düzenleme

Başlık satırını izleyen tek bir Markdown ayırıcı satırı bulunan, `|` ile başlayan tablo blokları düzenlenir. Sütun hizalama işaretleri, kaçışlı dikey çizgiler ve satır içi kodlardaki dikey çizgiler korunur.

**Tablo olarak algılanan paragrafları metne çevir** seçeneği, tanınan tüm tabloları etkiler. Gerçek tablolarınız da varsa bu seçeneği dikkatle kullanın.

## Bilmeniz gereken sınırlar

- `?` veya `�` olarak kaydedilerek kaybolmuş harfler geri getirilemez; uygulama bunları tahmin etmez.
- Birbirinden kopmuş tablolar, kaymış hücreler ve belirsiz sütun ilişkileri anlamlarına göre yeniden kurulmaz.
- Her birleşmiş kelime otomatik ayrılamaz. Sözlük ekleyebilir veya sonucu elle düzeltebilirsiniz.
- Kod blokları, satır içi kod ve bağlantılar kelime düzenlemesinden korunur. **Karakter onarımı ayrı bir adımdır** ve bu alanları da etkileyebilir.
- Kaynak metni veya seçenekleri değiştirmek, sonucu yeniden hesaplar ve sonuç alanındaki elle düzenlemelerin yerini alır.

## Gizlilik

Dosya okuma, karakter onarımı, kelime ayırma ve çıktı üretimi tarayıcınızda gerçekleşir. Uygulama dosyalarınızı sunucuya göndermez; harici kütüphane, CDN veya API yüklemez.

Kaynak dosyanız değiştirilmez. Örneğin `notlar.md`, `notlar.duzeltilmis.md` adıyla indirilir.

> `.gitignore`, bu projede kullanılan `proje_gereksinimleri*.md` örneklerini dışarıda tutar. Klasöre eklediğiniz diğer kişisel belgeler otomatik olarak Git kapsamı dışında değildir.

## Geliştirme ve test

Uygulama HTML, CSS ve JavaScript ile yazılmıştır. Derleme adımı veya harici paket bağımlılığı yoktur.

Testleri çalıştırmak için **Node.js 18 veya üzeri** gerekir:

```sh
npm test
```

Testler; Türkçe karakterleri ve emoji korumayı, farklı kodlamaları, tekrarlanan bozulmaları, sözlükle kelime ayırmayı, kod alanlarının korunmasını ve tablo düzenlemelerini kapsar.

### Proje yapısı

```text
turkce-md-onarici/
├── index.html           # Uygulama arayüzü
├── style.css            # Görünüm ve duyarlı yerleşim
├── app.js               # Dosya okuma, seçenekler ve indirme
├── converter.js         # Kodlama ve karakter onarımı
├── layout.js            # Kelime ayırma ve tablo düzenleme
├── converter.test.cjs   # Karakter ve kodlama testleri
├── layout.test.cjs      # Kelime ve tablo testleri
├── package.json         # Test komutu
└── README.md
```

## Hata bildirimi ve katkı

Bir sorun bildirirken mümkünse kişisel bilgi içermeyen kısa bir örnek paylaşın:

1. Bozuk metin veya tablo.
2. Beklediğiniz doğru sonuç.
3. Seçili kodlama ve onarım seçenekleri.
4. Kullandığınız tarayıcı.

Yeni bir onarım kuralı eklerken hem bozuk örneğin düzeldiğini hem de düzgün metnin korunabildiğini gösteren testler ekleyin.
