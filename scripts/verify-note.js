#!/usr/bin/env node
// Checks that a JSON note renders to the same DOM as the HTML note it was converted from.
// The JSON is rendered with the real template (client/src/notes/NoteTemplate.jsx) and compared, node by
// node, with the <body> of the HTML note; the stylesheets, the fonts and the topic list are compared too.
//   node scripts/verify-note.js content/computer-graphics/unit-1.html content/computer-graphics/unit-1.json
//   node scripts/verify-note.js content/computer-graphics/unit-1                                   # .html and .json side by side
const fs = require('fs'), os = require('os'), path = require('path');
const { JSDOM } = require('jsdom');
const { htmlTopics } = require('./html-to-json');

const ROOT = path.join(__dirname, '..'), CLIENT = path.join(ROOT, 'client');
const esbuild = require(require.resolve('esbuild', { paths: [CLIENT] }));   // Vite's dependency

// Canonical form of the content of an element: attributes sorted, adjacent text nodes merged (as an HTML parser
// stores them), comments left out (they render nothing). A style attribute is written without spaces, as it is
// in the HTML. An <img onerror> handler is left out: the JSON keeps it as a fallback element, checked below.
function canon(node) {
  const tag = node.tagName.toLowerCase();
  const attrs = [...node.attributes].filter(a => a.name !== 'onerror').map(a => a.name + '=' + JSON.stringify(a.name === 'style'
    ? a.value.split(';').map(d => { const i = d.indexOf(':'); return i < 0 ? d.trim() : d.slice(0, i).trim() + ':' + d.slice(i + 1).trim(); }).filter(Boolean).join(';')
    : a.value)).sort().join(' ');
  const parts = [];
  for (const k of node.childNodes) {
    if (k.nodeType === 3) { const last = parts[parts.length - 1]; if (last && last.text !== undefined) last.text += k.data; else parts.push({ text: k.data }); }
    else if (k.nodeType === 1) parts.push({ html: canon(k) });
  }
  return parts.map(p => p.html || JSON.stringify(p.text)).join('');
}

// The fallback element of every image of the JSON that has one.
function imgFallbacks(nodes) {
  const out = [];
  const walk = list => {
    for (const n of list) {
      if (typeof n === 'string') continue;
      if (n.fallback) out.push(n.fallback);
      if (n.children) walk(n.children);
    }
  };
  walk(nodes);
  return out;
}

const [a, b] = process.argv.slice(2);
if (!a || (b && !/\.html?$/i.test(a)) || (b && !/\.json$/i.test(b))) {
  console.error('usage: node scripts/verify-note.js <note.html | note> [<note.json>]');
  process.exit(1);
}
const stem = a.replace(/\.(html?|json)$/i, '');
const htmlFile = path.resolve(b ? a : /\.html?$/i.test(a) ? a : stem + '.html');
const jsonFile = path.resolve(b ? b : /\.json$/i.test(a) ? a : stem + '.json');

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-note-')), entry = path.join(dir, 'entry.jsx'), out = path.join(dir, 'render.cjs');
  fs.writeFileSync(entry, `import { renderToStaticMarkup } from 'react-dom/server';\nimport NoteTemplate from ${JSON.stringify(path.join(CLIENT, 'src/notes/NoteTemplate.jsx'))};\nexport const render = note => renderToStaticMarkup(<NoteTemplate note={note} />);\n`);
  await esbuild.build({ entryPoints: [entry], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'warning', jsx: 'automatic', nodePaths: [path.join(CLIENT, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' } });
  globalThis.DOMParser = new JSDOM('').window.DOMParser;
  const { render } = require(out);
  fs.rmSync(dir, { recursive: true, force: true });

  const html = fs.readFileSync(htmlFile, 'utf8'), json = JSON.parse(fs.readFileSync(jsonFile, 'utf8'));
  const doc = new JSDOM(html).window.document;
  const rendered = new JSDOM(render(json)).window.document.body.firstElementChild;   // <div class="nb-body">
  const original = doc.body;
  if (!rendered || rendered.className !== 'nb-body') throw new Error('the template must render <div class="nb-body">');

  const problems = [];
  const x = canon(original), y = canon(rendered), count = (d, s) => d.querySelectorAll(s).length;
  const parse = html => new JSDOM(html).window.document.body;
  const htmlFallbacks = [...original.querySelectorAll('img[onerror]')].map(img => {
    const m = /^this\.outerHTML\s*=\s*(['"])([\s\S]*)\1;?\s*$/.exec(img.getAttribute('onerror') || '');
    const body = m && parse(m[2]);
    return body && body.childNodes.length === 1 && body.firstElementChild ? canon(body) : 'unreadable onerror handler';
  });
  const jsonFallbacks = imgFallbacks(json.body || []).map(node => canon(parse(render({ body: [node] }))));
  if (JSON.stringify(htmlFallbacks) !== JSON.stringify(jsonFallbacks)) problems.push('the image fallbacks differ:\n  html: ' + JSON.stringify(htmlFallbacks) + '\n  json: ' + JSON.stringify(jsonFallbacks));
  if (x !== y) {
    let i = 0;
    while (x[i] === y[i]) i++;
    problems.push('the rendered page differs at character ' + i + '\n  html: …' + x.slice(Math.max(0, i - 200), i + 200) + '…\n  json: …' + y.slice(Math.max(0, i - 200), i + 200) + '…');
  }
  const css = [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n');
  if (json.css !== css) problems.push('the stylesheet differs (' + (json.css || '').length + ' characters in the JSON, ' + css.length + ' in the HTML)');
  const links = [...new Set([...doc.querySelectorAll('link[rel="stylesheet"]')].map(l => l.getAttribute('href')).filter(Boolean))];
  if (JSON.stringify(json.links || []) !== JSON.stringify(links)) problems.push('the font stylesheets differ: ' + JSON.stringify(json.links) + ' / ' + JSON.stringify(links));
  const title = doc.head.querySelector('title');
  if ((json.title || '') !== (title ? title.textContent : '')) problems.push('the title differs: ' + JSON.stringify(json.title) + ' / ' + JSON.stringify(title && title.textContent));
  const pick = ts => JSON.stringify(ts.map(({ id, title, priority }) => ({ id, title, priority })));
  if (pick(json.topics || []) !== pick(htmlTopics(html))) problems.push('the topic list differs: ' + pick(json.topics || []) + ' / ' + pick(htmlTopics(html)));

  const name = f => { const r = path.relative(ROOT, f); return r.startsWith('..') ? f : r; };
  console.log(`${name(htmlFile)}: ${original.querySelectorAll('*').length} elements, ${x.length} characters`);
  console.log(`${name(jsonFile)}: ${rendered.querySelectorAll('*').length} elements, ${y.length} characters (svg ${count(rendered, 'svg')}, table ${count(rendered, 'table')}, pre ${count(rendered, 'pre')}, iframe ${count(rendered, 'iframe')}, img ${count(rendered, 'img')}), ${(json.topics || []).length} topics`);
  if (!problems.length) { console.log('RESULT: identical'); return; }
  for (const p of problems) console.log('RESULT: ' + p);
  process.exitCode = 1;
})().catch(e => { console.error(e.message || e); process.exit(1); });
