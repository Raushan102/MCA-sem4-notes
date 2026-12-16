#!/usr/bin/env node
// Render all structured Python notes through the real React NoteTemplate and
// validate the teacher layer, topic anchors, and SVG marker references.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const CLIENT = path.join(ROOT, 'client');
const FILES = [
  ['idiomatic-python.json', 6, 2],
  ['core-data-structures.json', 7, 2],
  ['type-hints-models.json', 6, 2],
  ['core-concepts.json', 8, 8],
  ['exceptions.json', 16, 2],
  ['modules-packages.json', 12, 2],
  ['files-paths-env-serialization.json', 7, 1],
  ['asyncio.json', 29, 2],
  ['uv.json', 10, 1],
  ['testing-debugging.json', 6, 2],
  ['http-rest-json.json', 9, 2]
];

function fail(message) {
  throw new Error(message);
}

function count(root, selector) {
  return root.querySelectorAll(selector).length;
}

async function main() {
  const esbuild = require(require.resolve('esbuild', { paths: [CLIENT] }));
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-python-notes-'));
  const entry = path.join(temp, 'entry.jsx');
  const bundle = path.join(temp, 'render.cjs');

  fs.writeFileSync(entry, [
    "import { renderToStaticMarkup } from 'react-dom/server';",
    'import NoteTemplate from ' + JSON.stringify(path.join(CLIENT, 'src/notes/NoteTemplate.jsx')) + ';',
    'export const render = note => renderToStaticMarkup(<NoteTemplate note={note} />);'
  ].join('\n'));

  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: bundle,
    logLevel: 'warning',
    jsx: 'automatic',
    nodePaths: [path.join(CLIENT, 'node_modules')],
    define: { 'process.env.NODE_ENV': '"production"' }
  });

  globalThis.DOMParser = new JSDOM('').window.DOMParser;
  const { render } = require(bundle);
  let totalTopics = 0;
  let totalChecks = 0;
  let totalDiagrams = 0;
  const qaDir = path.join(ROOT, 'client', 'dist', 'qa-notes');
  fs.mkdirSync(qaDir, { recursive: true });
  const readerCss = fs.readFileSync(path.join(CLIENT, 'src/notes/reader.css'), 'utf8').replace(/:host/g, '#note-host');

  for (const [filename, expectedTopics, expectedDiagrams] of FILES) {
    const file = path.join(ROOT, 'content', 'python', filename);
    const note = JSON.parse(fs.readFileSync(file, 'utf8'));
    const doc = new JSDOM(render(note)).window.document;
    const body = doc.querySelector('.nb-body');
    if (!body) fail(filename + ': NoteTemplate did not render .nb-body');

    const headings = count(body, 'h3.teacher-expansion');
    const checks = count(body, 'details.teach-check');
    const diagrams = count(body, 'svg.teach-diagram');
    const codeSamples = count(body, 'pre.teach-code');

    if (note.topics.length !== expectedTopics) fail(filename + ': unexpected topic count');
    if (headings !== expectedTopics) fail(filename + ': expected ' + expectedTopics + ' walkthrough headings, got ' + headings);
    if (checks !== expectedTopics) fail(filename + ': expected ' + expectedTopics + ' prediction checks, got ' + checks);
    if (diagrams !== expectedDiagrams) fail(filename + ': expected ' + expectedDiagrams + ' new diagrams, got ' + diagrams);
    if (codeSamples < expectedTopics) fail(filename + ': one or more walkthrough code samples are missing');

    for (const topic of note.topics) {
      const found = [...body.querySelectorAll('[id]')].some(element => element.id === topic.id);
      if (!found) fail(filename + ': missing topic anchor ' + topic.id);
    }

    const markerIds = [];
    for (const svg of body.querySelectorAll('svg.teach-diagram')) {
      const markers = [...svg.querySelectorAll('marker[id]')];
      if (markers.length !== 1) fail(filename + ': each new diagram must contain exactly one arrow marker');
      const markerId = markers[0].id;
      markerIds.push(markerId);
      for (const line of svg.querySelectorAll('[marker-end]')) {
        const match = /url\(#([^)]+)\)/.exec(line.getAttribute('marker-end') || '');
        if (!match || match[1] !== markerId) fail(filename + ': unresolved or mismatched SVG marker reference');
      }
    }
    if (new Set(markerIds).size !== markerIds.length) fail(filename + ': duplicate SVG marker IDs');

    const css = note.css || '';
    if (!css.includes('prefers-reduced-motion:reduce')) fail(filename + ': reduced-motion support missing');


    // Save a standalone copy rendered by the real React template. This is used
    // for browser-level layout/animation checks without deploying the draft site.
    const scopedCss = (note.css || '')
      .replace(/:root/g, ':host')
      .replace(/(^|[\s,{}])html(?=[\s,{:.])/g, '$1:host')
      .replace(/(^|[\s,{}])body(?=[\s,{:.])/g, '$1.nb-body')
      .replace(/:host/g, '#note-host');
    const links = (note.links || []).map(href => '<link rel="stylesheet" href="' + href.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">').join('');
    const standalone = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
      String(note.title || filename).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
      '</title>' + links + '<style>html,body{margin:0;min-height:100%;}body{background:#f5f5f4;}#note-host{display:block;width:100%;min-height:100vh;}</style><style>' +
      scopedCss + '</style></head><body><div id="note-host" class="block">' + render(note) + '<style>' + readerCss + '</style></div></body></html>';
    fs.writeFileSync(path.join(qaDir, filename.replace(/\.json$/, '.html')), standalone, 'utf8');

    totalTopics += note.topics.length;
    totalChecks += checks;
    totalDiagrams += diagrams;
    process.stdout.write('PASS ' + filename + ': ' + expectedTopics + ' topics, ' + checks + ' checks, ' + diagrams + ' diagrams\n');
  }

  fs.rmSync(temp, { recursive: true, force: true });
  process.stdout.write('PASS rendered ' + totalTopics + ' topics, ' + totalChecks + ' interactive checks, and ' + totalDiagrams + ' animated diagrams.\n');
}

main().catch(error => {
  process.stderr.write((error && error.stack) || String(error));
  process.stderr.write('\n');
  process.exitCode = 1;
});
