// Egyetlen, önálló HTML-fájl az előnézethez (a CSS és a JS beágyazva):
// node build-preview.mjs  →  dist/eletero-90.html
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const swap = (html, tag, content) => {
  if (!html.includes(tag)) throw new Error('build-preview.mjs — hiányzó sor az index.html-ben: ' + tag);
  return html.replace(tag, () => content);
};

let html = read('index.html');
html = swap(html, '<link rel="stylesheet" href="styles.css">', '<style>\n' + read('styles.css') + '</style>');
html = swap(html, '<script src="data.js"></script>', '<script>\n' + read('data.js') + '</script>');
html = swap(html, '<script src="app.js"></script>', '<script>\n' + read('app.js') + '</script>');

mkdirSync(join(ROOT, 'dist'), { recursive: true });
writeFileSync(join(ROOT, 'dist', 'eletero-90.html'), html);
console.log('Kész: dist/eletero-90.html');
