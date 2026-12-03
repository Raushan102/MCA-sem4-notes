# MCA Sem IV Notes: MERN app
Express + React (Vite) + optional MongoDB (Mongoose). Notes live in `content/<subject>/`; subjects and unit titles in `server/config.js`.

## Run locally (no database needed)
    npm install && npm run build && npm run seed && npm start      # http://localhost:3000

## Use MongoDB (e.g. free Atlas cluster)
    export MONGODB_URI="mongodb+srv://..."   # then:
    npm run seed      # uploads every note into MongoDB
    npm start         # now served from the database

## Add / update notes
1. Drop the file in `content/<subject>/` and set its file name in `server/config.js` (replace `null`). A note is one JSON file (`unit-1.json`, see below).
2. `npm run seed` then restart.

## JSON notes
Every note is one JSON file. It holds the page as a tree of nodes, the note's own stylesheet, the font stylesheets it loads and its topic list; `client/src/notes/NoteTemplate.jsx` renders it with React, so a note looks exactly like the HTML page it was converted from. The format, with a complete example, is in `docs/note-format.md`.
To convert an HTML page: `node scripts/html-to-json.js content/<subject>/<unit>.html`, then point the unit at the `.json` file in `server/config.js` and run `npm run seed`. Check the result with `node scripts/verify-note.js content/<subject>/<unit>`: it renders the JSON with the template and compares it, node by node, with the HTML page, its stylesheet and its topic list.

## Python notes
The `python` subject in `server/config.js` lists one notebook per unit in `content/python/`. The topic list of a notebook (sidebar, subject page and search) is the `topics` field of its JSON, so add a topic there whenever you add a section.
The handwritten PDF is a static asset, `client/public/files/python-exceptions-handwritten-notes.pdf`, embedded by the extra page `content/python/handwritten-notes.json`.

## Deploy (Render / Railway / Fly)
Build command: `npm install && npm run build && npm run seed`   Start command: `npm start`   Env: MONGODB_URI (optional)

## Change the background photo / video
Put your image in `client/public/bg.jpg` (a wide 2560px+ photo looks sharpest). For a video, put `bg.mp4` in `client/public` and set `BG.video='/bg.mp4'` in `client/src/App.jsx`. Then `npm run build`.
Designed & developed by Raushan Kumar Saw.

## Deploy on Netlify (static, no server needed)
`netlify.toml` is already set up. Push the repo to GitHub, then in Netlify: Add new site → Import from Git → pick the repo → Deploy.
Build command: `npm install && npm run build:static`   Publish directory: `client/dist`   (both are read from netlify.toml)
The build exports all notes, the topic index and the search index as static files, so Express/MongoDB are only needed for the optional server mode.
