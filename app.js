'use strict';
const $ = id => document.getElementById(id);
let bytes = null;
let filename = 'metin';
let revision = 0;
function render() {
  const original = $('source').value;
  const decoded = $('repair').checked ? TurkceMarkdown.repairMarkdown(original, $('mode').value) : original;
  const result = MarkdownLayout.fix(decoded, { words: $('words').checked, tables: $('tables').checked, flatten: $('flatten').checked, glossary: $('glossary').value });
  $('output').value = result.text;
  $('warnings').replaceChildren(...result.warnings.map(message => { const li = document.createElement('li'); li.textContent = message; return li; }));
  $('changes').replaceChildren(...result.changes.map(change => { const li = document.createElement('li'); li.textContent = `Satır ${change.line}: ${change.before} → ${change.after}`; return li; }));
  $('summary').textContent = $('output').value !== original
    ? `Onarım uygulandı: ${result.stats.words} kelime ayrımı, ${result.stats.tables} tablo düzenlemesi. İndirmeden önce sonucu kontrol edin.`
    : 'Henüz değişiklik yok. Metin düzgün olabilir veya otomatik onarılamayan bir bozulma içerebilir.';
  $('download').disabled = !$('output').value.length;
}
function decodeFile() {
  if (!bytes) return;
  try {
    const result = TurkceMarkdown.decode(bytes, $('encoding').value);
    $('source').value = result.text;
    $('status').textContent = `${filename} · ${result.encoding}${result.encoding === 'windows-1254' && $('encoding').value === 'auto' ? ' tahmini — önizlemeyi kontrol edin' : ''}`;
    render();
  } catch (error) {
    $('source').value = ''; render();
    $('status').textContent = `Okunamadı: ${error.message}`;
  }
}
$('file').addEventListener('change', async event => {
  const current = ++revision;
  const file = event.target.files[0];
  if (!file) return;
  bytes = null; $('source').value = ''; render();
  if (!/\.(md|markdown)$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
    $('status').textContent = '10 MB sınırını aşmayan MD veya MARKDOWN dosyası seçin.'; return;
  }
  try {
    const buffer = await file.arrayBuffer();
    if (current !== revision) return;
    bytes = new Uint8Array(buffer); filename = file.name; decodeFile();
  } catch { if (current === revision) $('status').textContent = 'Dosya okunamadı. Yeniden seçin.'; }
});
$('encoding').addEventListener('change', decodeFile);
$('repair').addEventListener('change', render);
$('mode').addEventListener('change', render);
for (const id of ['words', 'tables', 'flatten']) $(id).addEventListener('change', render);
let renderTimer;
$('glossary').addEventListener('input', () => { clearTimeout(renderTimer); renderTimer = setTimeout(render, 300); });
$('output').addEventListener('input', () => { $('download').disabled = !$('output').value.length; });
$('source').addEventListener('input', () => { revision++; render(); });
$('download').addEventListener('click', () => {
  const content = ($('bom').checked ? '\uFEFF' : '') + $('output').value;
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename.replace(/\.[^.]+$/, '') + '.duzeltilmis.md';
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
});
