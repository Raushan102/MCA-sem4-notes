#!/usr/bin/env node
// Migration tool: turns a note written as a full HTML document into the JSON that
// client/src/notes/NoteTemplate.jsx renders (format: docs/note-format.md).
// It never guesses. Every node of the page body is either kept as it is or is an error, so a converted
// note cannot silently lose content.
//   node scripts/html-to-json.js content/computer-graphics/unit-1.html            # writes unit-1.json
//   node scripts/html-to-json.js <note.html> --force                               # overwrite an existing .json
//   node scripts/html-to-json.js <note.html> --stdout                              # print instead of writing
const fs = require('fs');
const { JSDOM } = require('jsdom');

// The elements a note may use; anything else is an error rather than being dropped.
const TAGS = new Set(['a', 'b', 'br', 'code', 'details', 'div', 'em', 'figcaption', 'figure', 'footer', 'h1', 'h2', 'h3', 'h4',
  'header', 'hr', 'i', 'iframe', 'img', 'li', 'link', 'main', 'meta', 'nav', 'object', 'ol', 'p', 'pre', 'script', 'section',
  'small', 'span', 'strong', 'style', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'title', 'tr', 'ul']);
// The attributes each element may carry, besides class, id, style and title (allowed on every element).
const ATTRS = {
  a: ['href', 'target', 'rel', 'download', 'aria-label'],
  iframe: ['src', 'allow', 'allowfullscreen', 'loading', 'referrerpolicy'],
  img: ['src', 'alt', 'loading', 'referrerpolicy'],
  link: ['rel', 'href'],
  meta: ['name', 'content'],
  nav: ['aria-label'],
  object: ['data', 'type', 'aria-label'],
  ol: ['start'],
  td: ['colspan'],
  th: ['colspan']
};
const GLOBAL_ATTRS = ['class', 'id', 'style', 'title'];

const nodeOf = new WeakMap();   // element → the node it was converted to
let comments = [];              // comment nodes met while converting, attached to their next element afterwards

function fail(msg, el) {
  const where = el && el.outerHTML ? ' — near: ' + el.outerHTML.replace(/\s+/g, ' ').slice(0, 200) : '';
  throw new Error(msg + where);
}

// The topic list a note shows in the sidebar, the subject page and search. This is the function the reader
// used for HTML notes; the result is stored in the JSON so that the navigation does not change.
function htmlTopics(h) {
  const txt = s => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const dec = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1));
    return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[e.toLowerCase()] || m;
  });
  const P = { tr: 'red', ty: 'yellow', tb: 'black', tm: 'mixed' };
  const out = [];
  let m;
  const a = /<section id="([^"]+)" class="topic-section tp (\w+)">[\s\S]*?<\/span>([^<]*)<\/span><span class="tprio">/g;   // finished-design notes
  while ((m = a.exec(h))) out.push({ id: m[1], title: txt(m[3]), priority: P[m[2]] });
  if (out.length) return out;
  const b = /<section class="tp (t\w)"[^>]*>\s*(?:<hr\/?>)?\s*<h1([^>]*)>([\s\S]*?)<\/h1>/g;                                  // older notebook notes
  while ((m = b.exec(h))) out.push({ id: (/id="([^"]+)"/.exec(m[2]) || [])[1], title: txt(m[3]).replace(/\s+(RED|YELLOW|BLACK|MIXED)$/i, ''), priority: P[m[1]] || 'black' });
  const c = /<a class="index-card (\w+)-card" href="#([^"]+)">([\s\S]*?)<\/a>/g;                                                       // notes whose topic list is their own index cards
  while ((m = c.exec(h))) {
    const t = /<strong>([\s\S]*?)<\/strong>/.exec(m[3]);
    if (t && h.includes('id="' + m[2] + '"')) out.push({ id: m[2], title: txt(t[1]).replace(/^(Topic\s*)?\d+\s*[.:—-]\s*/i, ''), priority: P[{ red: 'tr', yellow: 'ty', black: 'tb', mixed: 'tm' }[m[1]]] || 'black' });
  }
  const seen = new Set(out.map(t => t.id));
  const d = /<section\b[^>]*>[\s\S]*?<\/section>/g;
  while ((m = d.exec(h))) {
    const id = (/<section\b[^>]*\bid="([^"]+)"/.exec(m[0]) || [])[1];
    if (!id || !/^topic\d+$/.test(id) || seen.has(id)) continue;
    const heading = /<h[1-3]\b[^>]*class="topic-title"[^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(m[0]);
    if (!heading) continue;
    const title = txt(heading[1].replace(/<span\b[^>]*class="(?:tnum|tlabel|tprio)"[^>]*>[\s\S]*?<\/span>/gi, '')).replace(/^\d+\s*/, '');
    if (!title) continue;
    const opening = /<section\b[^>]*>/.exec(m[0])[0], classes = (/class="([^"]+)"/.exec(opening) || [])[1] || '';
    const token = classes.split(/\s+/).find(x => /^(?:red|yellow|black|mixed|tr|ty|tb|tm|redtopic)$/.test(x));
    const marker = /<(?:div|span)\b[^>]*class="[^"]*\b(?:priority|index-priority)\b[^"]*\b(red|yellow|black|mixed)\b[^"]*"[^>]*>/i.exec(m[0]);
    const priority = P[token] || ({ red: 'red', yellow: 'yellow', black: 'black', mixed: 'mixed', redtopic: 'red' }[token]) || (marker && marker[1]) || 'black';
    out.push({ id, title, priority });
    seen.add(id);
  }
  if (!out.length) {                                                                                                                     // notebook notes: every <h1 id="..."> heading is a topic
    const e = /<h1\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h1>/g;
    while ((m = e.exec(h))) out.push({ id: m[1], title: dec(txt(m[2])), priority: 'black' });
  }
  out.sort((x, y) => Number(x.id.replace(/\D/g, '')) - Number(y.id.replace(/\D/g, '')));
  return out;
}

// <img onerror="this.outerHTML='<p …>…</p>'"> shows a note when the picture cannot be loaded.
function fallback(img) {
  const m = /^this\.outerHTML\s*=\s*(['"])([\s\S]*)\1;?\s*$/.exec(img.getAttribute('onerror') || '');
  if (!m) fail('unexpected onerror handler', img);
  const body = new JSDOM(m[2]).window.document.body;
  if (body.childNodes.length !== 1 || !body.firstElementChild) fail('an image fallback must be one element', img);
  return element(body.firstElementChild);
}

function element(el) {
  const tag = el.tagName.toLowerCase();
  if (tag === 'svg') {   // a diagram is kept as markup, exactly as it was written
    if (/<script[\s>]|\son[a-z]+\s*=/i.test(el.outerHTML)) fail('a diagram may not contain scripts or event handlers', el);
    const diagram = { svg: el.outerHTML };
    nodeOf.set(el, diagram);
    return diagram;
  }
  if (!TAGS.has(tag)) fail('unexpected <' + tag + '>', el);
  const allowed = ATTRS[tag] || [];
  const attrs = {};
  for (const a of el.attributes) {
    if (a.name === 'onerror' && tag === 'img') continue;   // kept as the fallback element below
    if (!GLOBAL_ATTRS.includes(a.name) && !allowed.includes(a.name)) fail('unexpected attribute ' + a.name + ' on <' + tag + '>', el);
    attrs[a.name] = a.value;
  }
  const out = { tag };
  if (Object.keys(attrs).length) out.attrs = attrs;
  if (tag === 'script' || tag === 'style') {
    if (el.children.length) fail('<' + tag + '> may only hold text', el);
    out.text = el.textContent;
  } else {
    const kids = nodes(el);
    if (kids.length === 1 && typeof kids[0] === 'string') out.text = kids[0];
    else if (kids.length) out.children = kids;
    if (tag === 'img' && el.hasAttribute('onerror')) out.fallback = fallback(el);
  }
  nodeOf.set(el, out);
  return out;
}

// The next element in document order, so that a comment can be stored on it.
function nextElement(node) {
  for (let a = node; a; a = a.parentElement) {
    for (let s = a.nextSibling; s; s = s.nextSibling) if (s.nodeType === 1) return s;
  }
  return null;
}

function nodes(parent) {
  const out = [];
  for (const n of parent.childNodes) {
    if (n.nodeType === 3) out.push(n.data);
    else if (n.nodeType === 8) comments.push(n);
    else if (n.nodeType === 1) out.push(element(n));
    else fail('unexpected node in the page body', parent);
  }
  return out;
}

// A comment renders nothing, so it is stored on the next element and shown again in front of it.
function keepComments() {
  for (const c of comments) {
    const next = nextElement(c);
    if (!next || !nodeOf.has(next)) fail('a comment at the end of the note has no element to attach to', c.parentElement);
    const holder = nodeOf.get(next);
    holder.comment = holder.comment ? holder.comment + '\n' + c.data : c.data;
  }
  comments = [];
}

function convert(html) {
  const doc = new JSDOM(html).window.document;
  const note = { version: 2 };
  const title = doc.head.querySelector('title');
  if (title) note.title = title.textContent;
  // The stylesheets the page loads and every <style> it carries: the reader shows the note with them.
  note.links = [...new Set([...doc.querySelectorAll('link[rel="stylesheet"]')].map(l => l.getAttribute('href')).filter(Boolean))];
  note.css = [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n');
  note.topics = htmlTopics(html);
  note.body = nodes(doc.body);
  keepComments();
  return note;
}

// JSON that stays readable: one node per line, a node that fits on a line kept on one line.
function nodeString(node, indent) {
  if (typeof node === 'string' || !node.children) return JSON.stringify(node);
  const flat = JSON.stringify(node);
  if (flat.length + indent.length <= 120) return flat;
  const inner = indent + '  ';
  const parts = Object.entries(node).map(([k, v]) => (k === 'children'
    ? JSON.stringify(k) + ': [\n' + v.map(c => inner + nodeString(c, inner)).join(',\n') + '\n' + indent + ']'
    : JSON.stringify(k) + ': ' + JSON.stringify(v)));
  return '{\n' + parts.map(p => inner + p).join(',\n') + '\n' + indent + '}';
}

function stringify(note) {
  const lines = ['{'];
  const keys = Object.keys(note);
  keys.forEach((k, i) => {
    const v = note[k], comma = i < keys.length - 1 ? ',' : '';
    if (k === 'body') lines.push('  "body": [\n' + v.map(n => '    ' + nodeString(n, '    ')).join(',\n') + '\n  ]' + comma);
    else if (k === 'topics') lines.push('  "topics": [\n' + v.map(t => '    ' + JSON.stringify(t)).join(',\n') + '\n  ]' + comma);
    else lines.push('  ' + JSON.stringify(k) + ': ' + JSON.stringify(v) + comma);
  });
  lines.push('}', '');
  return lines.join('\n');
}

module.exports = { convert, stringify, htmlTopics };

if (require.main === module) {
  const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--'));
  if (!file) {
    console.error('usage: node scripts/html-to-json.js <note.html> [--force] [--stdout]');
    process.exit(1);
  }
  const note = convert(fs.readFileSync(file, 'utf8'));
  const out = stringify(note) + '\n';
  if (args.includes('--stdout')) process.stdout.write(out);   // no process.exit(): it would cut off a piped output
  else {
    const target = file.replace(/\.html?$/i, '') + '.json';
    if (fs.existsSync(target) && !args.includes('--force')) {
      console.error(target + ' already exists (use --force to overwrite)');
      process.exit(1);
    }
    fs.writeFileSync(target, out);
    console.log(`wrote ${target} (${Buffer.byteLength(out)} bytes, ${note.topics.length} topics)`);
  }
}
