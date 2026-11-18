(function (root) {
  'use strict';
  function decode(bytes, encoding = 'auto') {
    let chosen = encoding;
    if (chosen === 'auto') {
      if (bytes[0] === 0xff && bytes[1] === 0xfe) chosen = 'utf-16le';
      else if (bytes[0] === 0xfe && bytes[1] === 0xff) chosen = 'utf-16be';
      else {
        try {
          const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
          if (text.includes('\0')) throw new Error('BOM içermeyen UTF-16 olabilir; kodlamayı elle seçin.');
          return { text, encoding: 'UTF-8' };
        } catch (error) {
          if (!(error instanceof TypeError)) throw error;
          chosen = 'windows-1254';
        }
      }
    }
    const text = new TextDecoder(chosen, { fatal: true }).decode(bytes);
    if (text.includes('\0')) throw new Error('Metin içinde NUL bulundu. Kaynak kodlamayı kontrol edin.');
    return { text, encoding: chosen };
  }
  function repair(text) {
    // Only reverse complete, valid UTF-8 sequences represented as legacy characters.
    const reverse = new Map();
    for (const encoding of ['windows-1252', 'windows-1254']) {
      const decoder = new TextDecoder(encoding);
      for (let byte = 0; byte < 256; byte++) {
        const char = decoder.decode(Uint8Array.of(byte));
        if (char !== '\ufffd' && !reverse.has(char)) reverse.set(char, byte);
      }
    }
    const chars = Array.from(text);
    let result = '';
    for (let i = 0; i < chars.length; i++) {
      const first = reverse.get(chars[i]);
      const count = first >= 0xc2 && first <= 0xdf ? 2 : first >= 0xe0 && first <= 0xef ? 3 : first >= 0xf0 && first <= 0xf4 ? 4 : 0;
      const sequence = chars.slice(i, i + count).map(char => reverse.get(char));
      if (count && sequence.length === count && sequence.every((byte, index) => byte !== undefined && (!index || (byte >= 0x80 && byte <= 0xbf)))) {
        try { result += new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(sequence)); i += count - 1; continue; } catch {}
      }
      result += chars[i];
    }
    return result;
  }
  function markdown(text, fix = false) {
    return (fix ? repair(text) : text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  }
  function hasGlyphCorruption(text) {
    return text.includes('\uf8bc') && text.includes('■') && /[²³]/u.test(text);
  }
  function repairGlyphs(text) {
    const mapping = { '▄': 'Ü', '³': 'ü', '\u00ad': 'ğ', '÷': 'ö', '²': 'ı', '¦': 'İ', '■': 'ş', '\uf8bc': 'ç', 'Ã': 'Ç', 'Í': 'Ö', 'Ô': 'â', 'Ì': 'Ş', 'û': '–', 'ò': '•', 'Æ': '’' };
    return text.replace(/[▄³\u00ad÷²¦■\uf8bcÃÍÔÌûòÆ]/gu, char => mapping[char]);
  }
  function repairMarkdown(text, mode = 'auto') {
    let result = mode === 'glyph' || (mode === 'auto' && hasGlyphCorruption(text)) ? repairGlyphs(text) : text;
    for (let pass = 0; pass < 3; pass++) {
      const next = repair(result);
      if (next === result) break;
      result = next;
    }
    return result;
  }
  root.TurkceMarkdown = { decode, repair, markdown, repairMarkdown, hasGlyphCorruption };
  if (typeof module !== 'undefined') module.exports = root.TurkceMarkdown;
})(globalThis);
