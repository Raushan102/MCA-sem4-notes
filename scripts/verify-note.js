#!/usr/bin/env node
// Checks that a JSON note renders to the same DOM as the HTML note it was converted from.
// The JSON is rendered with the real template (client/src/notes/NoteTemplate.jsx) and compared,
// element by element, with the <main class="sheet"> of the HTML note.
//   node scripts/verify-note.js content/computer-graphics/unit-1                                   # .html and .json side by side
//   node scripts/verify-note.js content/computer-graphics/unit-1.html content/computer-graphics/unit-1.json
const fs = require('fs'), os = require('os'), path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..'), CLIENT = path.join(ROOT, 'client');
const esbuild = require(require.resolve('esbuild', { paths: [CLIENT] }));   // Vite's dependency

const BLOCK = new Set(['div', 'p', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'pre', 'hr', 'br', 'section', 'header', 'nav', 'main', 'figure', 'figcaption', 'blockquote']);
// a.index-card and a.resource-card are display:block in the stylesheet
const isBlockLike = el => BLOCK.has(el.tagName.toLowerCase()) || (el.tagName === 'A' && /(^|\s)(index-card|resource-card)(\s|$)/.test(el.className));

// Canonical form: attributes sorted, adjacent text nodes merged (as an HTML parser stores them), whitespace
// normalised the way a browser does (collapsed; dropped between block children and at the edges of a block
// box; kept inside <pre>). A style attribute is written without spaces, as it is in the HTML.
function canon(node, inPre = false) {
  const tag = node.tagName.toLowerCase();
  const attrs = [...node.attributes].map(a => a.name + '=' + JSON.stringify(a.name === 'style'
    ? a.value.split(';').map(d => { const i = d.indexOf(':'); return i < 0 ? d.trim() : d.slice(0, i).trim() + ':' + d.slice(i + 1).trim(); }).filter(Boolean).join(';')
    : a.value)).sort().join(' ');
  const pre = inPre || tag === 'pre', isBlock = BLOCK.has(tag);
  const groups = [];
  for (const k of node.childNodes) {
    if (k.nodeType === 3) { const last = groups[groups.length - 1]; if (last && last.text !== undefined) last.text += k.data; else groups.push({ text: k.data }); }
    else if (k.nodeType === 1) groups.push({ el: k });
    else throw new Error('unexpected node type ' + k.nodeType);
  }
  const blocky = groups.some(g => g.el && isBlockLike(g.el));
  const parts = [];
  for (const g of groups) {
    if (g.el) { parts.push({ html: canon(g.el, pre) }); continue; }
    const t = pre ? g.text : g.text.replace(/\s+/g, ' ');
    if (!pre && !t.trim() && blocky) continue;
    parts.push({ text: t });
  }
  if (isBlock && !pre && parts.length) {
    const first = parts[0], last = parts[parts.length - 1];
    if (first.text !== undefined) first.text = first.text.replace(/^\s+/, '');
    if (last.text !== undefined) last.text = last.text.replace(/\s+$/, '');
  }
  return '<' + tag + (attrs ? ' ' + attrs : '') + '>' + parts.filter(p => p.text === undefined || p.text !== '').map(p => p.html || JSON.stringify(p.text)).join('') + '</' + tag + '>';
}

const [a, b] = process.argv.slice(2);
if (!a || (b && !/\.html?$/i.test(a)) || (b && !/\.json$/i.test(b))) {
  console.error('usage: node scripts/verify-note.js <note.html | note> [<note.json>]');
  process.exit(1);
}
const htmlFile = path.resolve(b ? a : a.replace(/\.json$/i, '') + '.html');
const jsonFile = path.resolve(b ? b : a.replace(/\.html?$/i, '') + '.json');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-note-')), entry = path.join(dir, 'entry.jsx'), out = path.join(dir, 'render.cjs');
  fs.writeFileSync(entry, `import { renderToStaticMarkup } from 'react-dom/server';\nimport NoteTemplate from ${JSON.stringify(path.join(CLIENT, 'src/notes/NoteTemplate.jsx'))};\nexport const render = note => renderToStaticMarkup(<NoteTemplate note={note} />);\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'warning', jsx: 'automatic', nodePaths: [path.join(CLIENT, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' } });
  globalThis.DOMParser = new JSDOM('').window.DOMParser;
  const { render } = require(out);
  fs.rmSync(dir, { recursive: true, force: true });

  const markup = render(JSON.parse(fs.readFileSync(jsonFile, 'utf8')));
  const rendered = new JSDOM(markup).window.document.querySelector('main.sheet');
  const original = new JSDOM(fs.readFileSync(htmlFile, 'utf8')).window.document.querySelector('main.sheet');
  if (!rendered || !original) throw new Error('both notes must contain <main class="sheet">');
  const x = canon(original), y = canon(rendered), count = (d, s) => d.querySelectorAll(s).length;
  const name = f => { const r = path.relative(ROOT, f); return r.startsWith('..') ? f : r; };
  console.log(`${name(htmlFile)}: ${original.querySelectorAll('*').length} elements, ${x.length} characters`);
  console.log(`${name(jsonFile)}: ${rendered.querySelectorAll('*').length} elements, ${y.length} characters (svg ${count(rendered, 'svg')}, table ${count(rendered, 'table')}, pre ${count(rendered, 'pre')}, iframe ${count(rendered, 'iframe')})`);
  if (x === y) { console.log('RESULT: identical'); return; }
  let i = 0;
  while (x[i] === y[i]) i++;
  console.log('RESULT: different at character ' + i);
  console.log('  html: …' + x.slice(Math.max(0, i - 200), i + 200) + '…');
  console.log('  json: …' + y.slice(Math.max(0, i - 200), i + 200) + '…');
  process.exitCode = 1;
})().catch(e => { console.error(e.message || e); process.exit(1); });
