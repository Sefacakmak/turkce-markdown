# Markdown Türkçe Onarım

index.html dosyasını tarayıcıda açın. Bozuk Markdown dosyasını seçip önizlemeyi kontrol edin ve düzeltilmiş kopyayı indirin. Dosyalar sunucuya gönderilmez.

UTF-8, Windows-1254 ve BOM içeren UTF-16 desteklenir. Kodlama elle seçilebilir. UTF-8 bozulmaları en fazla üç geçişte onarılır.

Belge karakter eşlemesi örnek gereksinim dosyasına göre hazırlanmıştır: ³ → ü, ² → ı, ■ → ş. Otomatik mod yalnızca U+F8BC, ■ ve ²/³ birlikte bulunduğunda bu eşlemeyi uygular. Matematik sembolleri de değişebilir; sonucu kontrol edin. Onarım türü elle seçilebilir.

Kelime ve tablo düzenleme tüm dosyalarda kullanılabilir. Kelime ayırma, yerleşik Türkçe sözlüğe ve kullanıcının eklediği kelimelere dayanır. En az 14 harfli dizilerde tek bir sözlük ayrımı bulunursa uygulanır; kısa veya belirsiz diziler değiştirilmez. Bu bir Türkçe dil modeli değildir; doğru kelimeleri de ayırabilir. Değişiklik listesi ve düzenlenebilir sonuç üzerinden kontrol edin.

Tablolarda tamamen boş sütunlar kaldırılır, eksik hücreler boş tamamlanır ve Markdown ayraçları düzenlenir. İsteğe bağlı metne çevirme, tanınan tüm tabloları paragraf satırlarına dönüştürür. Hücrelerin anlamını tahmin ederek kaymış sütunları veya birbirinden kopmuş tabloları birleştirmez. Kod blokları, satır içi kod ve bağlantılar kelime düzenlemesinden korunur. Karakter onarımı ayrı bir adımdır.

Ek kelimeler sözlüğe boşlukla ayrılarak girilir. Bitişik kalması gereken bir terim sözlüğe tek kelime olarak eklenebilir. Sonuç elle düzenlenebilir; kaynak veya seçenek değişince yeniden hesaplanır. ? veya � olarak kaybolmuş karakterler tahmin edilmez. Dosya sınırı 10 MB'dir. Kullanıcının gereksinim belgeleri Git kapsamı dışındadır.

Testler: Node.js 18+ ile npm test.
