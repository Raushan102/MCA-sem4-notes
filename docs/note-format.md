# Note JSON format

A note is one JSON file, `content/<subject>/<unit>.json`. It holds only the information: the title block, the intro panels, and the topics (each a heading with its answer). `client/src/notes/NoteTemplate.jsx` turns it into the page and `client/src/notes/note.css` styles it, so every JSON note looks like the HTML notes the site was built from.

The reader adds what is not information: the floral divider, the `Topic N of M` label, the `RED PRIORITY` badge, the index cards and the `Next → … ↑ Back to index` line are all generated from the topic list.

## Add a note

1. Write `content/<subject>/<unit>.json` (start from the example at the end of this file).
2. Point the unit at it in `server/config.js`: `['unit-9', 'Title of the unit', 'unit-9.json']`.
3. `npm run seed`, then restart the server. For the static site run `npm run build:static`.

The sidebar, the subject page and search read `topics[].id`, `topics[].title` and `topics[].priority`, so a note only has to list its topics to be searchable.

## The note

```json
{
  "version": 1,
  "eyebrow": "Core Course C10 · CCMCA403",
  "title": "UNIT I — INTRODUCTION",
  "subtitle": "What this unit covers and how to revise it.",
  "chips": [{ "text": "7 Topics" }, { "text": "UNIT PRIORITY: HIGH", "hot": true }],
  "intro": [ /* blocks */ ],
  "index": { "title": "✿ Quick Index — Unit I ✿", "label": "Unit I topic index" },
  "topics": [ /* topics */ ],
  "outro": [ /* blocks */ ]
}
```

| Field | Meaning |
| --- | --- |
| `version` | Always `1`. |
| `eyebrow`, `title`, `subtitle` | The three lines of the page header. |
| `chips` | Small labels under the header. `hot: true` highlights one. |
| `intro` | Blocks shown above the index (the panels). |
| `index` | Heading of the topic index. Omit it to show the topics without an index. |
| `topics` | The topics, in order. |
| `outro` | Blocks shown after the last topic. |

## A topic

```json
{
  "id": "topic1-start",
  "n": 1,
  "title": "Basic Raster Graphics Algorithms",
  "priority": "mixed",
  "divider": true,
  "summary": "One line shown on the index card.",
  "priorityNote": "Why this priority",
  "blocks": [ /* blocks */ ]
}
```

| Field | Meaning |
| --- | --- |
| `id` | Anchor of the topic. The reader links to it as `#/<subject>/<unit>/<id>`. |
| `n` | Topic number, shown in the header and on the index card. |
| `title` | The heading. |
| `priority` | `red`, `yellow`, `black` or `mixed`. |
| `divider` | `true` puts the floral divider above the header. |
| `summary` | The sentence on the index card. |
| `priorityNote` | The coloured line on the index card. |
| `blocks` | The answer: everything between the heading and the next topic. |

## Blocks

Every block has a `type`. Unknown types are ignored, so check the spelling.

| `type` | Fields | Renders as |
| --- | --- | --- |
| `heading` | `level` (`2` or `3`), `text`, `id`? | `<h2>` / `<h3>` |
| `paragraph` | `content`, `variant`? (`small` or `source-note`), `align`? (`center`) | `<p>` |
| `evidence` | `title`, `content` | A bold label followed by text |
| `list` | `items`, `ordered`? | `<ul>` / `<ol>` |
| `table` | `rows`, `head`?, `wrap`? (`tw` or `wide`) | `<table>`, optionally in a scrollable box |
| `code` | `content` | `<pre><code>`; spaces and line breaks are kept |
| `formula` | `content` | A centred formula |
| `note` | `blocks`, `title`? | A note box |
| `priority` | `level`, `tag`, `content`?, `blocks`? | A coloured priority box |
| `priority-note` | `level`, `title`, `content` | A `Why RED?` line |
| `answer` | `blocks` | An answer block |
| `exam-box` | `blocks` | An exam box |
| `section` | `blocks`, `id`?, `priority`? | A nested section |
| `panel` | `title`, `blocks`? or `legend`?, `focus`? | An intro panel |
| `resources` | `groups`, `blocks`? | A panel of resource cards |
| `resource-card` | `blocks` | A single resource card |
| `reading` | `blocks`, `panel`? | A reading-sources box |
| `video` | `title`, `description`, `links`, `badge`?, `embed`? | A video card |
| `diagram` | `svg`, `caption` | An inline SVG with a caption |
| `figure` | `svg`, `caption`? | An inline SVG figure |
| `rule` | — | A horizontal line |
| `divider` | — | The floral divider |
| `unit-end` | `title`, `blocks`, `link` (`text`, `href`) | The closing box |

`level` and `priority` take `red`, `yellow` or `black`.

A `resources` block is a list of groups, each a heading and a row of cards:

```json
{
  "type": "resources",
  "groups": [
    {
      "title": "Video lectures",
      "items": [
        { "kind": "VIDEO", "title": "DDA Line Drawing", "text": "Hindi · 12 min", "href": "https://example.com/dda", "video": true }
      ]
    }
  ]
}
```

A `video` block embeds one video and lists extra links:

```json
{
  "type": "video",
  "title": "DDA Line Drawing Algorithm — Gate Smashers",
  "badge": { "level": "red", "text": "HIGH PRIORITY CHANNEL" },
  "description": "Language: Hindi · Level: Beginner",
  "embed": { "src": "https://www.youtube.com/embed/abc", "title": "DDA Line Drawing Algorithm" },
  "links": [
    { "text": "Watch on YouTube", "href": "https://www.youtube.com/watch?v=abc" },
    { "text": "Notes PDF", "href": "https://example.com/notes.pdf" }
  ]
}
```

`svg` is the SVG markup as a string. It is inserted as markup, so only use SVG you wrote or converted.

## Inline content

Fields such as `content`, `items` and table cells hold inline content. Write it as a plain string when there is nothing to mark up:

```json
"content": "A pixel is the smallest addressable point on the screen."
```

Otherwise write a list of runs. A run is a string, a line break `{ "br": true }`, or an object with the text in `t` and any of these marks:

| Mark | Value | Renders as |
| --- | --- | --- |
| `b` | `true` | bold |
| `code` | `true` | inline code |
| `math` | `true` | a maths span |
| `sub`, `sup` | `true` | subscript, superscript |
| `k`, `f`, `c` | `true` | code highlighting (keyword, function, comment) |
| `prio` | `red`, `yellow` or `black` | coloured text |
| `tag` | `red`, `yellow` or `black` | a coloured tag |
| `href` | a URL | a link |

```json
"content": [
  "where ",
  { "t": "m", "b": true },
  " is the slope, and the centre is ",
  { "t": "(x", "math": true },
  { "t": "c", "math": true, "sub": true },
  { "t": ", y", "math": true },
  { "t": "c", "math": true, "sub": true },
  { "t": ")", "math": true },
  "."
]
```

Neighbouring runs that share a mark are wrapped in one element, so the maths runs above become a single `<span class="math-inline">(x<sub>c</sub>, y<sub>c</sub>)</span>`. A mark can also be combined with a text-only run: `{ "t": "x", "b": true, "sub": true }` is `x` in bold subscript.

Links that start with `http://` or `https://` open in a new tab; other links (such as `#top`) stay in the page.

## A complete example

```json
{
  "version": 1,
  "eyebrow": "Core Course C10 · CCMCA403",
  "title": "UNIT I — INTRODUCTION",
  "subtitle": "Raster graphics, primitives and basic drawing algorithms.",
  "chips": [{ "text": "2 Topics" }, { "text": "UNIT PRIORITY: HIGH", "hot": true }],
  "intro": [
    {
      "type": "panel",
      "title": "✿ Official Unit I syllabus ✿",
      "blocks": [
        { "type": "paragraph", "content": "Basic raster graphics algorithms for drawing 2D primitives." }
      ]
    }
  ],
  "index": { "title": "✿ Quick Index — Unit I ✿", "label": "Unit I topic index" },
  "topics": [
    {
      "id": "topic1-start",
      "n": 1,
      "title": "Raster Graphics Basics",
      "priority": "red",
      "divider": true,
      "summary": "Pixels, frame buffer and scan conversion.",
      "priorityNote": "Asked directly in the 2022–24 paper.",
      "blocks": [
        { "type": "heading", "level": 2, "text": "1.1 What is a pixel?" },
        {
          "type": "paragraph",
          "content": [
            "A ",
            { "t": "pixel", "b": true },
            " is the smallest addressable point on the screen."
          ]
        },
        {
          "type": "list",
          "items": ["Raster scan display", "Random scan display", "Frame buffer"]
        },
        {
          "type": "table",
          "head": [["Term", "Meaning"]],
          "rows": [["Pixel", "Smallest screen element"], ["Resolution", "Pixels per unit length"]]
        },
        {
          "type": "priority",
          "level": "red",
          "tag": "RED — DIRECT MCA PYQ EVIDENCE",
          "blocks": [
            { "type": "paragraph", "content": "The 2022–24 paper asks for a definition with a diagram." }
          ]
        }
      ]
    },
    {
      "id": "topic2-start",
      "n": 2,
      "title": "Scan Converting Lines",
      "priority": "yellow",
      "divider": true,
      "summary": "DDA and Bresenham line algorithms.",
      "priorityNote": "Related to questions on drawing primitives.",
      "blocks": [
        { "type": "heading", "level": 2, "text": "2.1 DDA algorithm" },
        {
          "type": "code",
          "content": [
            "dx = x2 - x1\n",
            { "t": "for", "k": true },
            " i in range(steps):\n    x += xinc\n    y += yinc\n"
          ]
        },
        {
          "type": "priority-note",
          "level": "yellow",
          "title": "Why YELLOW?",
          "content": "No direct question on this complete topic was found in the supplied papers."
        }
      ]
    }
  ],
  "outro": [
    {
      "type": "unit-end",
      "title": "✿ Unit I — Complete! ✿",
      "blocks": [{ "type": "paragraph", "content": "Move on to Unit II." }],
      "link": { "text": "↑ Back to index", "href": "#top" }
    }
  ]
}
```

## Convert an existing HTML note

    node scripts/html-to-json.js content/computer-graphics/unit-1.html            # writes unit-1.json
    node scripts/html-to-json.js <note.html> --force                               # overwrite an existing .json
    node scripts/html-to-json.js <note.html> --stdout                              # print instead of writing

The converter never guesses. Any element, class or attribute it does not recognise stops the conversion with the place in the HTML where it was found, so a note cannot silently lose content. It also checks that the index cards and the `Next →` lines in the HTML agree with the topics, because the template generates them.
