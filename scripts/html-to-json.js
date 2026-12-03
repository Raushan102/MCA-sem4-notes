#!/usr/bin/env node
// One-off migration tool: turns a note written as a full HTML document into the JSON that
// client/src/notes/NoteTemplate.jsx renders (format: docs/note-format.md).
// It never guesses. Any element, class or attribute it does not recognise is an error, so a converted
// note cannot silently lose content.
//   node scripts/html-to-json.js content/computer-graphics/unit-1.html            # writes unit-1.json
//   node scripts/html-to-json.js <note.html> --force                               # overwrite an existing .json
//   node scripts/html-to-json.js <note.html> --stdout                              # print instead of writing
const fs = require('fs');
const { JSDOM } = require('jsdom');

const PRIORITY = { red: 'r', yellow: 'y', black: 'b', mixed: 'm' };
const MARK_ORDER = ['b', 'code', 'math', 'sub', 'sup', 'k', 'f', 'c', 'prio', 'tag', 'href'];
const BLOCK_TAGS = new Set(['div', 'p', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'pre', 'hr', 'section', 'header', 'nav', 'main', 'figure', 'figcaption', 'blockquote']);
const DIVIDER = '✿ ❀ ✿ ❀ ✿ ❀ ✿';
const BACK_LINK = { text: '↑ Back to index', href: '#top' };
const EMBED_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';

function fail(msg, el) {
  const where = el && el.outerHTML ? ' — near: ' + el.outerHTML.replace(/\s+/g, ' ').slice(0, 200) : '';
  throw new Error(msg + where);
}
const norm = s => s.replace(/\s+/g, ' ').trim();
const has = (el, cls) => el.classList.contains(cls);
function plain(el) {
  if (el.children.length) fail('expected plain text', el);
  return norm(el.textContent);
}
function link(a) {
  const href = a.getAttribute('href') || '';
  const external = /^https?:\/\//i.test(href);
  if (a.hasAttribute('target') !== external || (external && (a.getAttribute('target') !== '_blank' || a.getAttribute('rel') !== 'noopener')))
    fail('links must follow the rule: http(s) ⇒ target="_blank" rel="noopener", otherwise no target', a);
  return href;
}

// Inline content: a list of runs. A run is a plain string or { t, ...marks }; { br: true } is a line break.
function inline(source, { pre = false } = {}) {
  const runs = [];
  const walk = (nodes, marks) => {
    for (const n of nodes) {
      if (n.nodeType === 3) {
        const t = pre ? n.data : n.data.replace(/\s+/g, ' ');
        if (t) runs.push({ ...marks, t });
        continue;
      }
      if (n.nodeType !== 1) fail('unexpected node inside inline content', n.parentElement);
      const tag = n.tagName.toLowerCase();
      if (tag === 'br') { runs.push({ br: true }); continue; }
      // the template wraps neighbouring runs that share a mark in one element, so two elements of the
      // same kind with nothing between them could not be told apart
      const next = n.nextSibling;
      if (next && next.nodeType === 1 && next.tagName === n.tagName && next.className === n.className)
        fail('two adjacent <' + tag + (n.className ? ' class="' + n.className + '"' : '') + '> elements cannot be told apart in the run format', n);
      const m = { ...marks };
      if (tag === 'strong') m.b = true;
      else if (tag === 'code') m.code = true;
      else if (tag === 'sub') m.sub = true;
      else if (tag === 'sup') m.sup = true;
      else if (tag === 'span' && n.className === 'math-inline') m.math = true;
      else if (tag === 'span' && /^(k|f|c)$/.test(n.className)) m[n.className] = true;
      else if (tag === 'span' && /^(r|y|b)$/.test(n.className)) m.prio = { r: 'red', y: 'yellow', b: 'black' }[n.className];
      else if (tag === 'span' && /^tag (red|yellow|black)$/.test(n.className)) m.tag = n.className.slice(4);
      else if (tag === 'a') m.href = link(n);
      else fail('unexpected inline element <' + tag + '>', n);
      walk(n.childNodes, m);
    }
  };
  walk(Array.isArray(source) ? source : [...source.childNodes], {});

  const merged = [];
  for (const r of runs) {
    const last = merged[merged.length - 1];
    if (last && !last.br && !r.br && MARK_ORDER.every(k => last[k] === r[k])) last.t += r.t;
    else merged.push({ ...r });
  }
  if (!pre && merged.length) {
    const first = merged[0], last = merged[merged.length - 1];
    if (first.t !== undefined) first.t = first.t.replace(/^\s+/, '');
    if (last.t !== undefined) last.t = last.t.replace(/\s+$/, '');
  }
  return merged.filter(r => r.br || r.t !== '').map(r => {
    if (r.br) return { br: true };
    const marks = MARK_ORDER.filter(k => r[k] !== undefined).map(k => [k, r[k]]);
    return marks.length ? { t: r.t, ...Object.fromEntries(marks) } : r.t;
  });
}

// A single unmarked run is stored as a plain string instead of a one-item array.
const compact = runs => (runs.length === 1 && typeof runs[0] === 'string' ? runs[0] : runs);

// Block elements only: any other text between them would be lost, so it is an error.
function elements(parent) {
  for (const n of parent.childNodes) if (n.nodeType === 3 && n.data.trim()) fail('unexpected text between blocks', parent);
  return [...parent.children];
}

function paragraph(el) {
  const cls = el.className, style = el.getAttribute('style');
  if (cls === 'evidence') {
    const title = el.firstElementChild;
    if (!title || title.tagName !== 'STRONG' || el.firstChild !== title) fail('evidence must start with a <strong> label', el);
    return { type: 'evidence', title: plain(title), content: compact(inline([...el.childNodes].slice(1))) };
  }
  if (cls && !['small', 'source-note'].includes(cls)) fail('unexpected paragraph class', el);
  const out = { type: 'paragraph' };
  if (cls) out.variant = cls;
  if (style) {
    if (style.replace(/\s+/g, '') !== 'text-align:center') fail('unexpected paragraph style', el);
    out.align = 'center';
  }
  out.content = compact(inline(el));
  return out;
}

function list(el) {
  const out = { type: 'list' };
  if (el.tagName === 'OL') out.ordered = true;
  out.items = elements(el).map(li => {
    if (li.tagName !== 'LI') fail('expected <li>', li);
    return compact(inline(li));
  });
  return out;
}

function table(wrap) {
  return el => {
    const out = { type: 'table' };
    if (wrap) out.wrap = wrap;
    const kids = elements(el);
    for (const k of kids) if (!['THEAD', 'TBODY'].includes(k.tagName)) fail('unexpected table child', k);
    const thead = kids.find(k => k.tagName === 'THEAD'), tbody = kids.find(k => k.tagName === 'TBODY');
    if (!tbody) fail('table without <tbody>', el);
    const row = tr => elements(tr).map(cell => {
      if (!['TH', 'TD'].includes(cell.tagName) || cell.hasAttribute('colspan') || cell.hasAttribute('rowspan')) fail('unexpected table cell', cell);
      return compact(inline(cell));
    });
    if (thead) out.head = elements(thead).map(row);
    out.rows = elements(tbody).map(row);
    return out;
  };
}

function code(el) {
  const kids = elements(el);
  if (kids.length !== 1 || kids[0].tagName !== 'CODE') fail('expected <pre><code>', el);
  return { type: 'code', content: compact(inline(kids[0], { pre: true })) };
}

function note(el) {
  const kids = elements(el), out = { type: 'note' };
  let i = 0;
  if (kids[0] && kids[0].tagName === 'STRONG') { out.title = plain(kids[0]); i = 1; }
  out.blocks = kids.slice(i).map(block);
  return out;
}

function priority(level) {
  return el => {
    const nodes = [...el.childNodes], tag = el.firstElementChild;
    if (!tag || tag.tagName !== 'SPAN' || tag.className !== 'tag ' + level || nodes[0] !== tag) fail('priority box must start with its tag', el);
    const out = { type: 'priority', level, tag: plain(tag) };
    let i = 1;
    while (i < nodes.length && !(nodes[i].nodeType === 1 && BLOCK_TAGS.has(nodes[i].tagName.toLowerCase()))) i++;
    const lead = inline(nodes.slice(1, i));
    if (lead.length) out.content = compact(lead);
    const rest = nodes.slice(i);
    for (const n of rest) if (n.nodeType === 3 && n.data.trim()) fail('unexpected text in priority box', el);
    const blocks = rest.filter(n => n.nodeType === 1).map(block);
    if (blocks.length) out.blocks = blocks;
    return out;
  };
}

function priorityNote(level) {
  return el => {
    const nodes = [...el.childNodes], title = el.firstElementChild;
    if (!title || title.tagName !== 'STRONG' || el.children.length !== 1) fail('priority note must be one <strong> label followed by text', el);
    return { type: 'priority-note', level, title: plain(title), content: compact(inline(nodes.slice(nodes.indexOf(title) + 1))) };
  };
}

function diagram(el) {
  const kids = elements(el), svg = kids.find(k => k.tagName === 'svg'), cap = kids.find(k => k.tagName === 'P' && k.className === 'caption');
  if (kids.length !== 2 || !svg || !cap) fail('diagram must be <svg> + <p class="caption">', el);
  return { type: 'diagram', svg: svg.outerHTML, caption: plain(cap) };
}

function figure(el) {
  const kids = elements(el), svg = kids.find(k => k.tagName === 'svg'), cap = kids.find(k => k.tagName === 'FIGCAPTION');
  if (!svg || kids.length > 2 || (kids.length === 2 && !cap)) fail('figure must be <svg> + optional <figcaption>', el);
  const out = { type: 'figure', svg: svg.outerHTML };
  if (cap) out.caption = plain(cap);
  return out;
}

function resourceCard(a) {
  if (a.tagName !== 'A' || !/^resource-card( video)?$/.test(a.className)) fail('unexpected resource card', a);
  const kids = elements(a);
  if (kids.length !== 3 || kids[0].className !== 'resource-kind' || kids[1].tagName !== 'STRONG' || kids[2].tagName !== 'SMALL') fail('resource card layout changed', a);
  const out = { kind: plain(kids[0]), title: plain(kids[1]), text: plain(kids[2]), href: link(a) };
  if (has(a, 'video')) out.video = true;
  return out;
}

function resources(el) {
  const kids = elements(el), groups = [], blocks = [];
  for (let i = 0; i < kids.length; i++) {
    if (kids[i].tagName !== 'H3') { blocks.push(block(kids[i])); continue; }
    const grid = kids[i + 1];
    if (!grid || grid.className !== 'resource-grid') fail('resource group needs a .resource-grid', kids[i]);
    groups.push({ title: plain(kids[i]), items: elements(grid).map(resourceCard) });
    i++;
  }
  if (!groups.length) fail('resource panel without groups', el);
  const out = { type: 'resources', groups };
  if (blocks.length) out.blocks = blocks;
  return out;
}

function reading(panel) {
  return el => {
    const out = { type: 'reading' };
    if (panel) out.panel = true;
    out.blocks = elements(el).map(block);
    return out;
  };
}

function video(el) {
  const nodes = [...el.childNodes], [head, desc, ...rest] = nodes.filter(n => n.nodeType === 1);
  if (!head || head.tagName !== 'P' || !desc || desc.tagName !== 'P') fail('video card must start with a title and a description', el);
  const title = head.firstElementChild;
  if (!title || title.tagName !== 'STRONG' || head.firstChild !== title || head.children.length > 2) fail('unexpected video title', head);
  const out = { type: 'video', title: plain(title) };
  const badge = head.children[1];
  if (badge) {
    if (!/^(r|y|b)$/.test(badge.className)) fail('unexpected video badge', badge);
    out.badge = { level: { r: 'red', y: 'yellow', b: 'black' }[badge.className], text: plain(badge) };
  }
  out.description = compact(inline(desc));
  let i = 0;
  if (rest[i] && rest[i].className === 'video-frame') {
    const f = rest[i].firstElementChild;
    if (!f || f.tagName !== 'IFRAME' || rest[i].children.length !== 1) fail('unexpected video frame', rest[i]);
    if (f.getAttribute('allow') !== EMBED_ALLOW || !f.hasAttribute('allowfullscreen') || f.getAttribute('loading') !== 'lazy') fail('unexpected iframe attributes', f);
    out.embed = { src: f.getAttribute('src'), title: f.getAttribute('title') };
    i++;
  }
  out.links = rest.slice(i).map(a => {
    if (a.tagName !== 'A' || a.children.length) fail('expected a link', a);
    return { text: plain(a), href: link(a) };
  });
  // text is only allowed as the " · " separator between two links
  nodes.forEach((n, k) => {
    if (n.nodeType !== 3 || !n.data.trim()) return;
    const prev = nodes[k - 1], next = nodes[k + 1];
    if (norm(n.data) !== '·' || !prev || prev.tagName !== 'A' || !next || next.tagName !== 'A') fail('unexpected text in video card', el);
  });
  return out;
}

function section(el) {
  const out = { type: 'section' };
  if (el.id) out.id = el.id;
  if (el.className) {
    const m = /^tp (tr|ty|tb)$/.exec(el.className);
    if (!m) fail('unexpected section class', el);
    out.priority = { tr: 'red', ty: 'yellow', tb: 'black' }[m[1]];
  }
  out.blocks = elements(el).map(block);
  return out;
}

function unitEnd(el) {
  const kids = elements(el), title = kids[0], br = kids[kids.length - 2], last = kids[kids.length - 1];
  if (!title || title.tagName !== 'STRONG' || !br || br.tagName !== 'BR' || !last || last.tagName !== 'A') fail('unit end layout changed', el);
  return { type: 'unit-end', title: plain(title), blocks: kids.slice(1, -2).map(block), link: { text: plain(last), href: link(last) } };
}

function panel(el) {
  if (!/^panel( focus)?$/.test(el.className)) fail('unexpected panel', el);
  const kids = elements(el), title = kids[0];
  if (!title || title.tagName !== 'H2') fail('panel needs an <h2> title', el);
  const out = { type: 'panel', title: plain(title) };
  if (has(el, 'focus')) out.focus = true;
  const rest = kids.slice(1);
  if (rest.length === 1 && rest[0].className === 'legend') {
    out.legend = elements(rest[0]).map(d => {
      const level = { lr: 'red', ly: 'yellow', lb: 'black' }[d.className], b = d.firstElementChild;
      if (!level || !b || b.tagName !== 'B' || d.children.length !== 1 || plain(b) !== level.toUpperCase()) fail('unexpected legend item', d);
      return { level, text: norm([...d.childNodes].slice(1).map(n => n.textContent).join('')) };
    });
  } else out.blocks = rest.map(block);
  return out;
}

const wrappedTable = wrap => el => {
  const kids = elements(el);
  if (kids.length !== 1 || kids[0].tagName !== 'TABLE') fail('table wrapper must hold exactly one table', el);
  return table(wrap)(kids[0]);
};
const DIV_BLOCKS = {
  'note': note,
  'priority pr': priority('red'),
  'priority py': priority('yellow'),
  'priority pb': priority('black'),
  'priority-note red-note': priorityNote('red'),
  'priority-note yellow-note': priorityNote('yellow'),
  'priority-note black-note': priorityNote('black'),
  'formula': el => ({ type: 'formula', content: compact(inline(el)) }),
  'diagram': diagram,
  'fig': figure,
  'answer-block': el => ({ type: 'answer', blocks: elements(el).map(block) }),
  'exam-box': el => ({ type: 'exam-box', blocks: elements(el).map(block) }),
  'resource-panel': resources,
  'resource-card': el => ({ type: 'resource-card', blocks: elements(el).map(block) }),
  'reading-sources': reading(false),
  'reading-sources resource-panel': reading(true),
  'video-help': video,
  'unit-end': unitEnd,
  'floral-divider': el => {
    if (el.children.length || norm(el.textContent) !== DIVIDER) fail('unexpected floral divider', el);
    return { type: 'divider' };
  },
  'tw': wrappedTable('tw'),
  'tw wide': wrappedTable('wide')
};

function block(el) {
  const tag = el.tagName.toLowerCase();
  if (tag === 'h2' || tag === 'h3') {
    const out = { type: 'heading', level: +tag[1], text: plain(el) };
    if (el.id) out.id = el.id;
    return out;
  }
  if (tag === 'p') return paragraph(el);
  if (tag === 'ul' || tag === 'ol') return list(el);
  if (tag === 'table') return table(null)(el);
  if (tag === 'pre') return code(el);
  if (tag === 'hr') return { type: 'rule' };
  if (tag === 'section') return section(el);
  if (tag === 'div' && DIV_BLOCKS[el.className]) return DIV_BLOCKS[el.className](el);
  fail('unexpected block', el);
}

function topic(sec) {
  const m = /^topic-section tp (tm|tr|ty|tb)$/.exec(sec.className);
  if (!m || !sec.id) fail('unexpected topic section', sec);
  const priority = { tm: 'mixed', tr: 'red', ty: 'yellow', tb: 'black' }[m[1]];
  const kids = elements(sec);
  let i = 0;
  const out = { id: sec.id, n: 0, label: '', title: '', priority };   // label is only kept until the topic count is known
  if (kids[0] && kids[0].className === 'floral-divider') {
    if (kids[0].children.length || norm(kids[0].textContent) !== DIVIDER) fail('unexpected floral divider', kids[0]);
    out.divider = true;
    i = 1;
  }
  const head = kids[i++];
  if (!head || head.className !== 'topic-title') fail('topic needs its title', sec);
  const hk = elements(head);
  if (hk.length !== 3 || hk[0].className !== 'tnum' || hk[1].tagName !== 'SPAN' || hk[2].className !== 'tprio' || hk[1].children.length !== 1 || hk[1].firstElementChild.className !== 'tlabel')
    fail('topic title layout changed', head);
  if (plain(hk[2]) !== priority.toUpperCase() + ' PRIORITY') fail('topic priority label does not match its colour', head);
  out.n = Number(plain(hk[0]));
  out.label = plain(hk[1].firstElementChild);
  out.title = norm([...hk[1].childNodes].slice(1).map(n => n.textContent).join(''));
  out.summary = '';        // filled in from the quick-index card
  out.priorityNote = '';   // filled in from the quick-index card
  out.blocks = kids.slice(i, -1).map(block);   // the last child is the back-to-index line, which the template adds
  return out;
}

function convert(html) {
  const doc = new JSDOM(html).window.document, main = doc.querySelector('main.sheet');
  if (!main || doc.body.children.length !== 1) fail('expected the document body to hold a single <main class="sheet">');
  const kids = elements(main);
  let i = 0;
  const hero = kids[i++];
  if (!hero || hero.tagName !== 'HEADER' || hero.className !== 'hero') fail('expected the hero header first', hero);
  const hk = elements(hero);
  if (hk.length !== 4 || hk[0].className !== 'eyebrow' || hk[1].tagName !== 'H1' || hk[2].className !== 'sub' || hk[3].className !== 'chips') fail('hero layout changed', hero);
  const note = {
    version: 1,
    eyebrow: plain(hk[0]),
    title: plain(hk[1]),
    subtitle: plain(hk[2]),
    chips: elements(hk[3]).map(c => {
      if (!/^chip( hot)?$/.test(c.className)) fail('unexpected chip', c);
      return has(c, 'hot') ? { text: plain(c), hot: true } : { text: plain(c) };
    }),
    intro: []
  };
  while (kids[i] && kids[i].tagName === 'DIV' && /^panel/.test(kids[i].className)) note.intro.push(panel(kids[i++]));

  let cards = [];
  if (kids[i] && kids[i].tagName === 'NAV') {
    const nav = kids[i++], nk = elements(nav);
    if (nav.className !== 'quick-index' || nk.length !== 2 || nk[0].tagName !== 'H2' || nk[1].className !== 'index-grid') fail('quick index layout changed', nav);
    note.index = { title: plain(nk[0]), label: nav.getAttribute('aria-label') || '' };
    cards = elements(nk[1]);
  }

  const sections = [];
  while (kids[i] && kids[i].tagName === 'SECTION') sections.push(kids[i++]);
  note.topics = sections.map(topic);
  note.outro = kids.slice(i).map(block);

  // The template derives the index cards and the back-to-index line from the topics, so check that the
  // HTML agrees with what will be generated.
  if (cards.length !== note.topics.length) fail('the quick index and the topics differ in number');
  note.topics.forEach((t, k) => {
    const card = cards[k], nodes = [...card.childNodes];
    if (card.tagName !== 'A' || card.getAttribute('href') !== '#' + t.id || card.className !== `index-card ${t.priority}-card`) fail('index card does not match its topic', card);
    if (nodes.length !== 4 || nodes[0].className !== 'num' || nodes[1].tagName !== 'STRONG' || nodes[2].nodeType !== 3 || nodes[3].className !== `index-priority ${t.priority}`) fail('index card layout changed', card);
    if (plain(nodes[0]) !== String(t.n) || plain(nodes[1]) !== t.title) fail('index card does not match its topic', card);
    t.summary = norm(nodes[2].data);
    t.priorityNote = plain(nodes[3]);

    const last = sections[k].lastElementChild, next = note.topics[k + 1];
    if (!last || last.className !== 'back-top') fail('every topic must end with the back-to-index line', sections[k]);
    const ln = [...last.childNodes], a = last.lastElementChild;
    if (!a || a.tagName !== 'A' || plain(a) !== BACK_LINK.text || a.getAttribute('href') !== BACK_LINK.href) fail('back link changed', last);
    if (!next) {
      if (last.children.length !== 1) fail('the last topic should only link back to the index', last);
      return;
    }
    const label = last.firstElementChild;
    if (last.children.length !== 2 || !label || label.tagName !== 'STRONG' || plain(label) !== 'Next →') fail('back-to-index line changed', last);
    const between = norm(ln.slice(ln.indexOf(label) + 1, ln.indexOf(a)).map(n => n.textContent).join(''));
    if (between !== next.title + ' ·') fail('back-to-index line does not name the next topic', last);
  });
  if (!note.topics.length) fail('no topic sections found');
  // "Topic N of M" is generated by the template from the topic's position, so it is not stored
  note.topics.forEach((t, k) => {
    const label = `Topic ${t.n} of ${note.topics.length}`;
    if (t.label !== label) fail('topic label should be "' + label + '"', sections[k]);
    delete t.label;
  });
  return note;
}

// JSON that stays readable: text-bearing values (paragraphs, list items, table rows, inline runs) each
// stay on one line; containers of blocks are expanded one item per line.
const EXPAND = new Set(['intro', 'outro', 'topics', 'blocks', 'groups', 'items', 'rows', 'head', 'chips', 'legend', 'links']);
const isRunLike = o => !Array.isArray(o) && !('type' in o) && Object.values(o).every(v => typeof v !== 'object' || v === null);
const isInline = v => typeof v === 'string' || (Array.isArray(v) && v.every(x => typeof x === 'string' || (x && isRunLike(x))));
const isRow = v => Array.isArray(v) && v.every(x => typeof x === 'string' || isInline(x));
const isFlat = o => !Array.isArray(o) && !('svg' in o) && Object.entries(o).every(([k, v]) => typeof v !== 'object' || v === null || (isInline(v) && !EXPAND.has(k)));

function stringify(value, indent = '', expand = false) {
  const flat = JSON.stringify(value);
  if (typeof value !== 'object' || value === null) return flat;
  if (!expand && (isRunLike(value) || isInline(value) || isRow(value) || isFlat(value))) return flat;
  if (flat.length + indent.length <= 120) return flat;
  const inner = indent + '  ';
  if (Array.isArray(value)) return '[\n' + value.map(v => inner + stringify(v, inner)).join(',\n') + '\n' + indent + ']';
  return '{\n' + Object.entries(value).map(([k, v]) => inner + JSON.stringify(k) + ': ' + stringify(v, inner, EXPAND.has(k))).join(',\n') + '\n' + indent + '}';
}

module.exports = { convert, stringify };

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
