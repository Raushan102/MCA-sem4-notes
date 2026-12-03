// Helpers for notes stored as JSON (format: docs/note-format.md, rendered by client/src/notes/NoteTemplate.jsx).
// The same two functions are used by the server, the seed and the static export.
const SKIP = new Set(['version', 'type', 'id', 'level', 'priority', 'variant', 'align', 'wrap', 'n', 'href', 'src']);

function collect(node, out) {
  if (node === null || node === undefined) return;
  if (typeof node === 'string') { out.push(node); return; }
  if (Array.isArray(node)) { for (const n of node) collect(n, out); return; }
  for (const [key, value] of Object.entries(node)) {
    if (SKIP.has(key)) continue;
    if (key === 'svg') { out.push(String(value).replace(/<[^>]+>/g, ' ')); continue; }   // keep the diagram labels
    collect(value, out);
  }
}

// Plain lower-cased text of a note, for the search index.
const jsonText = json => { const out = []; collect(json, out); return out.join(' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase(); };

// Topic list for the sidebar, the subject page and search.
const jsonTopics = json => (json.topics || []).map(({ id, title, priority }) => ({ id, title, priority }));

module.exports = { jsonText, jsonTopics };
