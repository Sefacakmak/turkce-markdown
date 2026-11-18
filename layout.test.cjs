const {test} = require('node:test');
const assert = require('node:assert/strict');
const {fix} = require('./layout.js');
test('splits prose with extendable vocabulary on unrelated topics', () => {
  assert.equal(fix('Kedimamasısatılmaktadır.',{glossary:'kedi maması satılmaktadır'}).text, 'Kedi maması satılmaktadır.');
  assert.equal(fix('Dosyaiçeriğigösterilir.',{glossary:'içeriği'}).text, 'Dosya içeriği gösterilir.');
});
test('preserves known and ambiguous words', () => {
  assert.equal(fix('bilgisayar',{glossary:'bilgisayar bilgi sayar'}).text,'bilgisayar');
  assert.equal(fix('abcdefghijk',{glossary:'abcd efghijk abc defghijk'}).text,'abcdefghijk');
});
test('does not split Turkish suffixes in intact prose', () => {
  const text='Sonradan işçilerde numarasıdır çalışmayan sıradaki Paketteki birbirinin dosyadaki milisaniyedir öğrencinin seçilebilmelidir Kodunuzun herhangi';
  assert.equal(fix(text).text,text);
});
test('protects code fences, inline code, links, indented code and identifiers', () => {
  const s='```txt\nDosyaiçeriğigösterilir\n```\n`Dosyaiçeriğigösterilir`\n[x](Dosyaiçeriğigösterilir)\n    Dosyaiçeriğigösterilir\nDosyaiçeriğigösterilir_id';
  assert.equal(fix(s,{glossary:'içeriği'}).text,s);
});
test('compacts empty columns, preserves data, alignment and CRLF', () => {
  const s='| | Ad | | Sayı |\r\n| --- | :--- | --- | ---: |\r\n| | Elma | | 3 |\r\n| | Armut | | 5 |';
  assert.equal(fix(s).text,'| Ad | Sayı |\r\n| :--- | ---: |\r\n| Elma | 3 |\r\n| Armut | 5 |');
});
test('pads missing cells without discarding extra data', () => {
  const s='| A | B |\n| --- | --- |\n| 1 |\n| 2 | 3 | 4 |';
  const result=fix(s);assert(result.text.includes('| 2 | 3 | 4 |'));assert(result.text.includes('| 1 |  |  |'));assert(result.warnings.length);
});
test('handles literal pipes and code pipes', () => {
  const s='| A | B |\n| --- | --- |\n| a\\|b | `x|y` |';assert.equal(fix(s).text,s);
});
test('does not guess how to merge broken tables', () => {
  const s='| A |\n| --- |\n| B |\n| --- |';const result=fix(s);assert.equal(result.text,s);assert(result.warnings.length);
});
test('flattening is opt-in and preserves cell order', () => {
  const s='| Bir | cümle |\n| --- | --- |';assert.equal(fix(s).text,s);assert.equal(fix(s,{flatten:true}).text,'Bir cümle');
});
test('options off preserve input, repeated formatting is stable', () => {
  const s='| | Ad |\n| --- | --- |\n| | Veri |';assert.equal(fix(s,{words:false,tables:false}).text,s);assert.equal(fix(fix(s).text).text,fix(s).text);
});
