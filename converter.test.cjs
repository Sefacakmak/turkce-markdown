const { test } = require('node:test');
const assert = require('node:assert/strict');
const { decode, repair, markdown } = require('./converter.js');
const sample = 'İstanbul ığüşöç İĞÜŞÖÇ 😀';
test('repairs supplied document glyph pattern', () => {
  const { repairMarkdown } = require('./converter.js');
  assert.equal(repairMarkdown('▄niversitesi M³hendisli\u00adi B÷l³m³\r\nBa■lang²\uf8bc ¦■lem Ãal²■ma Írnek'), 'Üniversitesi Mühendisliği Bölümü\r\nBaşlangıç İşlem Çalışma Örnek');
});
test('normal symbols remain untouched without distinctive document markers', () => {
  const { repairMarkdown } = require('./converter.js');
  const text = 'x² + y³; 8 ÷ 2; ■; ò; Æ';
  assert.equal(repairMarkdown(text), text);
  assert.equal(repairMarkdown('³ ■ ² \uf8bc', 'encoding'), '³ ■ ² \uf8bc');
});
test('Markdown repair preserves syntax and CRLF through repeated corruption', () => {
  const { repairMarkdown } = require('./converter.js');
  const original = '# Türkçe\r\n\r\n| Başlık |\r\n| --- |\r\n```js\r\n// ışık\r\n```';
  const corrupt = text => new TextDecoder('windows-1252').decode(new TextEncoder().encode(text));
  assert.equal(repairMarkdown(corrupt(corrupt(original))), original);
  assert.equal(repairMarkdown(original), original);
});
test('UTF-8 roundtrip preserves Turkish and emoji', () => assert.equal(decode(new TextEncoder().encode(sample)).text, sample));
test('Turkish Windows-1254 fallback', () => assert.equal(decode(Uint8Array.from([0xfd,0xf0,0xfc,0xfe,0xf6,0xe7,0x20,0xdd,0xd0,0xdc,0xde,0xd6,0xc7])).text, 'ığüşöç İĞÜŞÖÇ'));
test('UTF-16 LE BOM', () => assert.equal(decode(Buffer.concat([Buffer.from([255,254]),Buffer.from(sample,'utf16le')])).text, sample));
test('UTF-16 BE BOM', () => { const data = Buffer.from(sample,'utf16le'); data.swap16(); assert.equal(decode(Buffer.concat([Buffer.from([254,255]),data])).text, sample); });
test('repairs mojibake without damaging correct text', () => { const broken = new TextDecoder('windows-1252').decode(new TextEncoder().encode(sample)); assert.equal(repair(broken), sample); assert.equal(repair(sample), sample); });
test('normalizes BOM and line endings', () => assert.equal(markdown('\uFEFFbaşlık\r\nsatır\rson'), 'başlık\nsatır\nson'));
test('invalid forced UTF-8 reports error', () => assert.throws(() => decode(Uint8Array.of(255), 'utf-8')));
test('BOM-less UTF-16 requires manual selection', () => assert.throws(() => decode(Buffer.from('abc','utf16le'))));
