(function (root) {
  'use strict';
  // Extendable vocabulary; no document names or document-specific replacements.
  const vocabulary = `bu bir ve veya ile için her aynı ayrı daha en az çok tüm başka diğer yeni eski son ilk şu o da de hem ama ise göre olarak olan olur olmak üzere kadar sonra önce içinde dışında arasında anda zaman an süre bilgi bilgiler bilgiye bilgiyle işlem işlemler işlemi işlemin işlemleri işlemlerini işlemden işlemlerle yapılır yapılan yapılmalı yapılmalıdır yapılabilmelidir yapılmaktadır çalışır çalışan çalışması çalıştığı çalışmaktadır çalıştırılır talep talepler talebin talepleri talepte üzerinde altında sistem sistemde sistemin dosya dosyalar dosyanın dosyada dosyası dosyasını metin metnin metni tablo tablonun satır satırı satırları sütun sütunu sütunlar başlık sonuç sonuçlar sonuçları sonuçların sonucu sonuçlanır sonuçlanmaktadır yazılır yazmaktadır gösterilir göstermektedir görselleştirmektedir kullanıcı kullanıcının kullanıcıyı kullanıcılar arayüz arayüzün ekrandan ekran ekranlar ekranlar arasında ekranın ekranı sunucu sunucunun sunucuya sunucuda kayıt kaydı rezervasyon kaynak kaynaklar kaynakları parametre parametreler değer değerler değerleri değerler anlamlı varsayılan seçilebilir seçilebilmeli yazılmak yerine anlamlı olmalıdır politika politikası politikalar değiştirildiğinde değişir değişimi değiştirilir bağımsızdır bağımsız gerçek saat saatten milisaniye sayılmaktadır sayılır simülasyon modu canlı mod işçi işçinin işçilerin işçiler işçide işçinin parça parçadan parçadır parçaları bağlam kuyruk kuyruğun sırayla sırasında sıra bekleme bekler bittiği bitiş bitince bitmesi etkisi uygulanır uygulanmaktadır yüzden sınırlı sayıda hangi sayısı sayı numarası numaralı numara tamam tamamlanan kısa uzun küçük büyük yüksek düşük gereken gerekli gereksiz onay pencere pencereleri kaydırma bulunmalıdır bulunmamalıdır bulunmaktadır girdi çıktı girdiler çıktılar yönetim proje rapor deney deneyler test testler örnek örnekler kolaylığı kolaylık sık adım adımla gidip gelmeden görünmesi görünür görünmelidir düğme düğmeler düğmelerin yormama tasarım karar kararları tasarımın renk yazı tipi görünüm düzeni anlam anlamı toplam biten farklı verilmelidir belirtilmelidir okunmalıdır girilmelidir oluşturulur oluşturulmalıdır kontrol edilir edilmelidir denetlenir korunur korunmalıdır alınır alınmalıdır aynı kalarak yalnızca hiçbir hepsi birlikte doğru yanlış mümkün değil değildir vardır yoktur`.split(/\s+/u);
  const lower = value => value.toLocaleLowerCase('tr-TR');
  function splitWord(word, dictionary) {
    const key = lower(word);
    if (word.length < 14 || word.length > 160 || dictionary.has(key)) return word;
    // Retain at most two paths: ambiguous splits must not be silently chosen.
    const paths = Array.from({ length: key.length + 1 }, () => []);
    paths[0] = [[]];
    for (let end = 1; end <= key.length; end++) {
      for (let start = Math.max(0, end - 32); start < end; start++) {
        if (!dictionary.has(key.slice(start, end))) continue;
        for (const path of paths[start]) {
          if (paths[end].length < 2) paths[end].push([...path, end]);
        }
      }
    }
    if (paths[key.length].length !== 1) return word;
    const ends = paths[key.length][0];
    if (ends.length < 2) return word;
    let start = 0;
    return ends.map(end => { const part = word.slice(start, end); start = end; return part; }).join(' ');
  }
  function cells(line) {
    // Protect escaped pipes and pipes inside inline code before splitting cells.
    const parts = []; let part = '', ticks = 0;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '\\' && i + 1 < line.length) { part += char + line[++i]; continue; }
      if (char === '`') {
        let n = 1; while (line[i + n] === '`') n++;
        ticks = ticks === n ? 0 : ticks || n;
        part += '`'.repeat(n); i += n - 1; continue;
      }
      if (char === '|' && !ticks) { parts.push(part.trim()); part = ''; } else part += char;
    }
    parts.push(part.trim());
    if (parts[0] === '') parts.shift();
    if (parts.at(-1) === '') parts.pop();
    return parts;
  }
  const separator = row => row.length > 0 && row.every(cell => /^:?-{3,}:?$/.test(cell));
  function fix(text, options = {}) {
    const settings = { words: true, tables: true, flatten: false, glossary: '', ...options };
    const dictionary = new Set([...vocabulary, ...settings.glossary.split(/\s+/u)].map(lower).filter(Boolean));
    const stats = { words: 0, tables: 0, flattened: 0, unresolved: 0 };
    const changes = []; const warnings = new Set();
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    const lines = text.split(/\r\n|\n|\r/);
    let fence = null, html = false;
    const protectedLines = lines.map(line => {
      const match = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (fence) {
        if (match && match[1][0] === fence[0] && match[1].length >= fence.length && !match[2].trim()) fence = null;
        return true;
      }
      if (match) { fence = match[1]; return true; }
      if (/^\s*<(?:!--|[a-zA-Z/])/u.test(line)) html = true;
      if (html) { if (!line.trim()) html = false; return true; }
      return /^(?: {4}|\t)|^\s*[\[{]/u.test(line);
    });
    if (settings.words) {
      // Do not learn arbitrary fragments from corrupted text: Turkish suffixes could
      // otherwise be mistaken for independent words and damage valid prose.
      lines.forEach((line, i) => {
        if (protectedLines[i]) return;
        const safe = /(`+)[\s\S]*?\1|!?\[[^\]]*\]\([^)]*\)|https?:\/\/\S+|[\w.+-]+@[\w.-]+|[\p{L}\d]*[_/\\][\p{L}\d_./\\-]+/gu;
        let result = '', offset = 0;
        function prose(value) {
          return value.replace(/\p{L}+/gu, word => {
            const fixed = splitWord(word, dictionary);
            if (fixed !== word) { stats.words++; if (changes.length < 100) changes.push({ line: i + 1, before: word, after: fixed }); }
            else if (word.length > 30) stats.unresolved++;
            return fixed;
          });
        }
        for (const match of line.matchAll(safe)) { result += prose(line.slice(offset, match.index)) + match[0]; offset = match.index + match[0].length; }
        lines[i] = result + prose(line.slice(offset));
      });
    }
    if (settings.tables) {
      for (let i = 0; i < lines.length; i++) {
        if (protectedLines[i] || !lines[i].trim().startsWith('|')) continue;
        let end = i;
        while (end < lines.length && !protectedLines[end] && lines[end].trim().startsWith('|')) end++;
        const original = lines.slice(i, end), rows = original.map(cells);
        const separators = rows.map((r, n) => separator(r) ? n : -1).filter(n => n >= 0);
        if (separators.length !== 1 || separators[0] !== 1) {
          warnings.add('Bazı tablo parçalarında başlık veya sütun ilişkisi belirsiz; otomatik birleştirilmedi.'); i = end - 1; continue;
        }
        const width = Math.max(...rows.map(row => row.length));
        const keep = Array.from({ length: width }, (_, col) => col).filter(col => rows.some((row, n) => n !== 1 && (row[col] || '').trim()));
        const compact = rows.map((row, n) => keep.map(col => row[col] || (n === 1 ? '---' : '')));
        let result;
        if (settings.flatten) {
          result = compact.filter((_, n) => n !== 1).map(row => row.filter(Boolean).join(' '));
          stats.flattened++;
        } else {
          result = compact.map(row => '| ' + row.join(' | ') + ' |');
          if (rows.some(row => row.length !== width)) warnings.add('Eksik tablo hücreleri boş bırakıldı. Hücrelerin anlamına göre sütun taşıma yapılmadı.');
        }
        if (original.join(eol) !== result.join(eol)) stats.tables++;
        // Preserve line positions for the scan and keep warnings/changes tied to source lines.
        lines[i] = result.join(eol);
        for (let n = i + 1; n < end; n++) lines[n] = null;
        i = end - 1;
      }
    }
    if (stats.unresolved) warnings.add(`${stats.unresolved} uzun kelime otomatik ayrılamadı; sözlüğe kelime ekleyebilir veya sonucu elle düzenleyebilirsiniz.`);
    return { text: lines.filter(line => line !== null).join(eol), stats, changes, warnings: [...warnings] };
  }
  root.MarkdownLayout = { fix };
  if (typeof module !== 'undefined') module.exports = root.MarkdownLayout;
})(globalThis);
