# Note JSON format

A note is one JSON file, `content/<subject>/<unit>.json`. It holds the body of the page as a tree of nodes, the stylesheet the page is shown with, the font stylesheets it loads and its topic list. `client/src/notes/NoteTemplate.jsx` renders that original content with React. In the site reader, `client/src/notes/reader.css` is applied after all embedded styles to remove paper textures, margin lines, background fills and panel shadows so the video shows through. The original fonts, content and diagram palettes are preserved; HTML ink, accents, captions and formulas are lightened for the transparent surface. A small text shadow separates words from the video without adding panel backgrounds. The landing page welcome, how-to and footer show the video without a dark overlay; only its subjects section has a softly faded, full-width tint behind the transparent cards. Subject/chapter indexes use a modest contrast tint, and actual note-reading pages use a slightly darker tint; the video stays sharp and visible in every mode, without backdrop blur. Scrolled note text is clipped below the measured toolbar height so navigation stays legible without an opaque bar.

## Add a note

1. Write `content/<subject>/<unit>.json` (start from the example at the end of this file).
2. Point the unit at it in `server/config.js`: `['unit-9', 'Title of the unit', 'unit-9.json']`.
3. `npm run seed`, then restart the server. For the static site run `npm run build:static`.

## The note

```json
{
  "version": 2,
  "title": "Computer Graphics — Unit I: Introduction",
  "links": ["https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&display=swap"],
  "css": "body { margin: 0; background: #dfe4ec; }\n.sheet { max-width: 880px; margin: 0 auto; }",
  "topics": [{ "id": "topic1-start", "title": "Raster Graphics Basics", "priority": "red" }],
  "body": [ /* nodes */ ]
}
```

| Field | Meaning |
| --- | --- |
| `version` | Always `2`. |
| `title` | The page title (`<title>`). Optional. |
| `links` | The stylesheets the page loads (`<link rel="stylesheet">`), usually its fonts. The reader adds them to the page. |
| `css` | The note's own stylesheet: every `<style>` of the page, joined with a newline. The reader shows the note inside a shadow root and scopes `html`, `body` and `:root` to it, so these styles cannot leak into the rest of the site. The shared reader overrides make its surfaces transparent, including notes with embedded styles or `!important` backgrounds. |
| `topics` | The topic list used by the sidebar, the subject page and search: `{ id, title, priority }`. `id` is the anchor of the topic inside the page; `priority` is `red`, `yellow`, `black` or `mixed`. A note without topics is fine. |
| `body` | The nodes of the page body, in order. |

## Nodes

| Node | JSON | Renders as |
| --- | --- | --- |
| Text | `"A pixel is the smallest addressable point."` | the text, exactly as written |
| Element with text | `{ "tag": "p", "attrs": { "class": "caption" }, "text": "Figure 1" }` | `<p class="caption">Figure 1</p>` |
| Element with children | `{ "tag": "ul", "children": [ { "tag": "li", "text": "Raster scan" } ] }` | `<ul><li>Raster scan</li></ul>` |
| Empty element | `{ "tag": "hr" }` | `<hr>` |
| Diagram | `{ "svg": "<svg viewBox=\"0 0 10 10\">…</svg>" }` | the SVG, inserted as markup |
| Image with a fallback | `{ "tag": "img", "attrs": { "src": "…", "alt": "…" }, "fallback": { "tag": "p", "attrs": { "class": "note img-fallback" }, "text": "Image could not be loaded." } }` | the image; if it fails to load, the fallback element takes its place |
| Comment | `"comment": "TOPIC 1"` on the element it precedes | an HTML comment, which renders nothing |

- `attrs` uses HTML attribute names (`class`, `for`, `colspan`, `allowfullscreen`, `referrerpolicy`, …) and string values, exactly as in HTML: `"allowfullscreen": ""` is the attribute without a value. `style` is CSS text, as in HTML.
- Use `text` when an element holds nothing but text, `children` when it holds other nodes. Text between elements is kept, because a space between two inline elements is visible.
- `<script>` and `<style>` elements are kept with their text in `text`. A script is not run.
- Event handler attributes (`onclick` and the like) cannot be stored. The image fallback is the one exception: it is what `<img onerror="this.outerHTML='…'">` does.

## A complete example

```json
{
  "version": 2,
  "title": "Computer Graphics — Unit I: Introduction",
  "links": [],
  "css": "body { margin: 0; background: #dfe4ec; font: 16px/1.6 Georgia, serif; }\n.sheet { max-width: 720px; margin: 0 auto; padding: 32px; background: #fff; }\n.red { color: #b3261e; font-weight: 700; }",
  "topics": [
    { "id": "topic1-start", "title": "Raster Graphics Basics", "priority": "red" },
    { "id": "topic2-start", "title": "Scan Converting Lines", "priority": "yellow" }
  ],
  "body": [
    { "comment": "TOPIC 1" },
    {
      "tag": "main",
      "attrs": { "id": "top", "class": "sheet" },
      "children": [
        { "tag": "h1", "text": "UNIT I — INTRODUCTION" },
        {
          "tag": "p",
          "children": [
            "A ",
            { "tag": "strong", "text": "pixel" },
            " is the smallest addressable point on the screen."
          ]
        },
        {
          "tag": "section",
          "attrs": { "id": "topic1-start" },
          "children": [
            { "tag": "h2", "text": "1. Raster Graphics Basics" },
            { "tag": "p", "attrs": { "class": "red" }, "text": "Asked directly in the 2022–24 paper." },
            {
              "tag": "ul",
              "children": [
                { "tag": "li", "text": "Raster scan display" },
                { "tag": "li", "text": "Random scan display" }
              ]
            },
            {
              "tag": "table",
              "children": [
                {
                  "tag": "thead",
                  "children": [
                    { "tag": "tr", "children": [ { "tag": "th", "text": "Term" }, { "tag": "th", "text": "Meaning" } ] }
                  ]
                },
                {
                  "tag": "tbody",
                  "children": [
                    { "tag": "tr", "children": [ { "tag": "td", "text": "Pixel" }, { "tag": "td", "text": "Smallest screen element" } ] }
                  ]
                }
              ]
            }
          ]
        },
        { "tag": "section", "attrs": { "id": "topic2-start" }, "children": [ { "tag": "h2", "text": "2. Scan Converting Lines" }, { "tag": "hr" } ] }
      ]
    }
  ]
}
```

## Convert an existing HTML page

    node scripts/html-to-json.js content/computer-graphics/unit-1.html            # writes unit-1.json
    node scripts/html-to-json.js <note.html> --force                               # overwrite an existing .json
    node scripts/html-to-json.js <note.html> --stdout                              # print instead of writing
    node scripts/verify-note.js content/computer-graphics/unit-1.html              # compare the JSON with the HTML

The converter never guesses. Any element or attribute it does not recognise stops the conversion with the place in the HTML where it was found, so a note cannot silently lose content. The verifier renders the JSON with the real template and compares the result, node by node, with the body of the HTML page, and also compares the stylesheet, the font stylesheets, the title and the topic list.
