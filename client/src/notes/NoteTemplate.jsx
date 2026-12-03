// Renders a note stored as JSON (format: docs/note-format.md).
// The markup and class names are the ones note.css styles, so a JSON note looks exactly like the HTML
// note it was converted from. Everything the reader adds around a topic (the floral divider, the topic
// title, the index cards, the "back to index" line) is derived from the topic list, not stored.
import { Fragment, useMemo } from 'react';

const PRIORITY = { red: 'r', yellow: 'y', black: 'b' };                 // .r .y .b, .priority.pr, section.tp.tr …
const TOPIC_CLASS = { red: 'tr', yellow: 'ty', black: 'tb', mixed: 'tm' };   // section.topic-section.tp.tm
const LEVEL = { red: 'RED', yellow: 'YELLOW', black: 'BLACK', mixed: 'MIXED' };
const DIVIDER = '✿ ❀ ✿ ❀ ✿ ❀ ✿';
const EMBED_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
const isExternal = href => /^https?:\/\//i.test(href);
const external = href => (isExternal(href) ? { target: '_blank', rel: 'noopener' } : null);

// ---- inline content: a string, or a list of runs (strings and { t, ...marks }) ----
// Neighbouring runs that share a mark are wrapped in one element, so [{ t: 'x', b: true }, { t: 'i', b: true, sub: true }]
// renders as <strong>x<sub>i</sub></strong> and not as two separate <strong> elements.
const MARKS = ['href', 'tag', 'prio', 'b', 'code', 'math', 'sub', 'sup', 'k', 'f', 'c'];   // outermost first

function toTree(runs) {
  const root = { children: [] };
  for (const run of runs) {
    const marks = typeof run === 'string' || run.br ? [] : MARKS.filter(k => run[k] !== undefined);
    let node = root;
    for (const mark of marks) {
      const last = node.children[node.children.length - 1];
      if (last && last.mark === mark && last.value === run[mark]) node = last;
      else { const next = { mark, value: run[mark], children: [] }; node.children.push(next); node = next; }
    }
    node.children.push({ run });
  }
  return root.children;
}

function InlineNode({ node }) {
  if ('run' in node) return typeof node.run === 'string' ? node.run : node.run.br ? <br /> : node.run.t;
  const children = node.children.map((child, i) => <InlineNode key={i} node={child} />);
  switch (node.mark) {
    case 'href': return <a href={node.value} {...external(node.value)}>{children}</a>;
    case 'tag': return <span className={'tag ' + node.value}>{children}</span>;
    case 'prio': return <span className={PRIORITY[node.value]}>{children}</span>;
    case 'b': return <strong>{children}</strong>;
    case 'code': return <code>{children}</code>;
    case 'math': return <span className="math-inline">{children}</span>;
    case 'sub': return <sub>{children}</sub>;
    case 'sup': return <sup>{children}</sup>;
    default: return <span className={node.mark}>{children}</span>;   // k, f, c: code highlighting
  }
}

function Runs({ content }) {
  if (typeof content === 'string') return content;
  return toTree(content || []).map((node, i) => <InlineNode key={i} node={node} />);
}

// ---- blocks ----
// An SVG is stored as markup. Its content is inserted as markup; the attributes of the <svg> element itself
// go through React, which spells a few of them differently.
const SVG_ATTR = { class: 'className', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink' };
const cssToObject = css => Object.fromEntries(css.split(';').map(d => d.trim()).filter(Boolean).map(d => {
  const i = d.indexOf(':'), name = d.slice(0, i).trim();
  return [name.startsWith('--') ? name : name.replace(/^-(\w)/, (m, c) => c.toUpperCase()), d.slice(i + 1).trim()];   // --custom stays, -webkit-x becomes WebkitX
}));

function Svg({ markup }) {
  const svg = useMemo(() => {
    const el = new DOMParser().parseFromString(markup, 'text/html').querySelector('svg');
    const attrs = {};
    for (const a of el.attributes) attrs[SVG_ATTR[a.name] || a.name] = a.name === 'style' ? cssToObject(a.value) : a.value;
    return { attrs, inner: el.innerHTML };
  }, [markup]);
  return <svg {...svg.attrs} dangerouslySetInnerHTML={{ __html: svg.inner }} />;
}

function Table({ block }) {
  const table = (
    <table>
      {block.head && <thead>{block.head.map((row, i) => <tr key={i}>{row.map((cell, j) => <th key={j}><Runs content={cell} /></th>)}</tr>)}</thead>}
      <tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}><Runs content={cell} /></td>)}</tr>)}</tbody>
    </table>
  );
  return block.wrap ? <div className={block.wrap === 'wide' ? 'tw wide' : 'tw'}>{table}</div> : table;
}

function Panel({ block }) {
  return (
    <div className={'panel' + (block.focus ? ' focus' : '')}>
      <h2>{block.title}</h2>
      {block.legend
        ? <div className="legend">{block.legend.map((item, i) => <div key={i} className={'l' + PRIORITY[item.level]}><b>{LEVEL[item.level]}</b>{item.text}</div>)}</div>
        : <Blocks blocks={block.blocks} />}
    </div>
  );
}

function Resources({ block }) {
  return (
    <div className="resource-panel">
      {block.groups.map((group, i) => (
        <Fragment key={i}>
          <h3>{group.title}</h3>
          <div className="resource-grid">
            {group.items.map((item, j) => (
              <a key={j} className={'resource-card' + (item.video ? ' video' : '')} href={item.href} {...external(item.href)}>
                <span className="resource-kind">{item.kind}</span><strong>{item.title}</strong><small>{item.text}</small>
              </a>
            ))}
          </div>
        </Fragment>
      ))}
      <Blocks blocks={block.blocks} />
    </div>
  );
}

function Video({ block }) {
  return (
    <div className="video-help">
      <p><strong>{block.title}</strong>{block.badge && <>{' '}<span className={PRIORITY[block.badge.level]}>{block.badge.text}</span></>}</p>
      <p><Runs content={block.description} /></p>
      {block.embed && <div className="video-frame"><iframe src={block.embed.src} title={block.embed.title} allow={EMBED_ALLOW} allowFullScreen loading="lazy" /></div>}
      {block.links.map((link, i) => <Fragment key={i}>{i > 0 && ' · '}<a href={link.href} {...external(link.href)}>{link.text}</a></Fragment>)}
    </div>
  );
}

function Block({ block }) {
  switch (block.type) {
    case 'heading': { const H = 'h' + block.level; return <H id={block.id}>{block.text}</H>; }
    case 'paragraph': return <p className={block.variant} style={block.align ? { textAlign: block.align } : undefined}><Runs content={block.content} /></p>;
    case 'evidence': return <p className="evidence"><strong>{block.title}</strong>{' '}<Runs content={block.content} /></p>;
    case 'list': { const L = block.ordered ? 'ol' : 'ul'; return <L>{block.items.map((item, i) => <li key={i}><Runs content={item} /></li>)}</L>; }
    case 'table': return <Table block={block} />;
    case 'code': return <pre><code><Runs content={block.content} /></code></pre>;
    case 'formula': return <div className="formula"><Runs content={block.content} /></div>;
    case 'note': return <div className="note">{block.title && <strong>{block.title}</strong>}<Blocks blocks={block.blocks} /></div>;
    case 'priority':
      return (
        <div className={'priority p' + PRIORITY[block.level]}>
          <span className={'tag ' + block.level}>{block.tag}</span>
          {block.content && <>{' '}<Runs content={block.content} /></>}
          <Blocks blocks={block.blocks} />
        </div>
      );
    case 'priority-note': return <div className={'priority-note ' + block.level + '-note'}><strong>{block.title}</strong>{' '}<Runs content={block.content} /></div>;
    case 'diagram': return <div className="diagram"><Svg markup={block.svg} /><p className="caption">{block.caption}</p></div>;
    case 'figure': return <div className="fig"><Svg markup={block.svg} />{block.caption && <figcaption>{block.caption}</figcaption>}</div>;
    case 'answer': return <div className="answer-block"><Blocks blocks={block.blocks} /></div>;
    case 'exam-box': return <div className="exam-box"><Blocks blocks={block.blocks} /></div>;
    case 'resources': return <Resources block={block} />;
    case 'resource-card': return <div className="resource-card"><Blocks blocks={block.blocks} /></div>;
    case 'reading': return <div className={'reading-sources' + (block.panel ? ' resource-panel' : '')}><Blocks blocks={block.blocks} /></div>;
    case 'video': return <Video block={block} />;
    case 'section': return <section id={block.id} className={block.priority ? 'tp ' + TOPIC_CLASS[block.priority] : undefined}><Blocks blocks={block.blocks} /></section>;
    case 'panel': return <Panel block={block} />;
    case 'rule': return <hr />;
    case 'divider': return <div className="floral-divider">{DIVIDER}</div>;
    case 'unit-end':
      return (
        <div className="unit-end">
          <strong>{block.title}</strong>{' '}
          <Blocks blocks={block.blocks} />{' '}
          <br /><a href={block.link.href}>{block.link.text}</a>
        </div>
      );
    default: return null;
  }
}

function Blocks({ blocks }) {
  return (blocks || []).map((block, i) => <Block key={i} block={block} />);
}

// ---- the note ----
function Topic({ topic, next, total }) {
  return (
    <section id={topic.id} className={'topic-section tp ' + TOPIC_CLASS[topic.priority]}>
      {topic.divider && <div className="floral-divider">{DIVIDER}</div>}
      <h2 className="topic-title">
        <span className="tnum">{topic.n}</span>
        <span><span className="tlabel">Topic {topic.n} of {total}</span>{topic.title}</span>
        <span className="tprio">{LEVEL[topic.priority]} PRIORITY</span>
      </h2>
      <Blocks blocks={topic.blocks} />
      <p className="back-top">{next && <><strong>Next →</strong>{' '}{next.title}{' · '}</>}<a href="#top">↑ Back to index</a></p>
    </section>
  );
}

function Index({ index, topics }) {
  return (
    <nav className="quick-index" aria-label={index.label}>
      <h2>{index.title}</h2>
      <div className="index-grid">
        {topics.map(topic => (
          <a key={topic.id} className={'index-card ' + topic.priority + '-card'} href={'#' + topic.id}>
            <span className="num">{topic.n}</span><strong>{topic.title}</strong>{topic.summary}<span className={'index-priority ' + topic.priority}>{topic.priorityNote}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}

export default function NoteTemplate({ note }) {
  return (
    <div className="nb-body">
      <main id="top" className="sheet">
        <header className="hero">
          <div className="eyebrow">{note.eyebrow}</div>
          <h1>{note.title}</h1>
          <p className="sub">{note.subtitle}</p>
          <p className="chips">{note.chips.map((chip, i) => <span key={i} className={chip.hot ? 'chip hot' : 'chip'}>{chip.text}</span>)}</p>
        </header>
        <Blocks blocks={note.intro} />
        {note.index && <Index index={note.index} topics={note.topics} />}
        {note.topics.map((topic, i) => <Topic key={topic.id} topic={topic} next={note.topics[i + 1]} total={note.topics.length} />)}
        <Blocks blocks={note.outro} />
      </main>
    </div>
  );
}
