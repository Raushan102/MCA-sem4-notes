// Helpers for notes stored as JSON (format: docs/note-format.md, rendered by client/src/notes/NoteTemplate.jsx).
// The same two functions are used by the server, the seed and the static export.

// Plain lower-cased text of a note, for the search index: the title and every text node of the body, diagram
// labels and inline scripts included, stylesheets left out.
function jsonText(json) {
  const out = [];
  if (json.title) out.push(json.title);
  const walk = nodes => {
    for (const n of nodes) {
      if (typeof n === 'string') out.push(n);
      else if (n.svg !== undefined) out.push(n.svg.replace(/<[^>]+>/g, ' '));
      else if (n.tag === 'style') continue;
      else if (n.text !== undefined) out.push(n.text);
      else if (n.children) walk(n.children);
    }
  };
  walk(json.body || []);
  return out.join(' ').replace(/\s+/g, ' ').toLowerCase();
}

// Topic list for the sidebar, the subject page and search.
const jsonTopics = json => (json.topics || []).map(({ id, title, priority }) => ({ id, title, priority }));

module.exports = { jsonText, jsonTopics };
