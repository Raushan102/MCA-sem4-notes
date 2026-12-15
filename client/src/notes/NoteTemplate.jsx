// Renders a note stored as JSON (format: docs/note-format.md).
// A note is the body of its page as a tree of nodes: a string is a text node, { tag, attrs, text | children } is
// an element and { svg } is a diagram kept as markup. The class names are the ones the note's own stylesheet
// (its "css" field) styles, so a JSON note looks exactly like the HTML note it was converted from.
import { createElement, useEffect, useMemo, useRef, useState } from 'react';

// Attribute names React spells differently from HTML.
const PROP = {
  class: 'className', for: 'htmlFor', colspan: 'colSpan', rowspan: 'rowSpan', allowfullscreen: 'allowFullScreen',
  referrerpolicy: 'referrerPolicy', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', minlength: 'minLength',
  autocomplete: 'autoComplete', autofocus: 'autoFocus', autocapitalize: 'autoCapitalize', spellcheck: 'spellCheck',
  contenteditable: 'contentEditable', inputmode: 'inputMode', enterkeyhint: 'enterKeyHint', novalidate: 'noValidate',
  formnovalidate: 'formNoValidate', srcset: 'srcSet', usemap: 'useMap', cellpadding: 'cellPadding', cellspacing: 'cellSpacing',
  datetime: 'dateTime', enctype: 'encType', formaction: 'formAction', formenctype: 'formEncType', formmethod: 'formMethod',
  formtarget: 'formTarget', frameborder: 'frameBorder', hreflang: 'hrefLang', 'http-equiv': 'httpEquiv',
  'accept-charset': 'acceptCharset', accesskey: 'accessKey', crossorigin: 'crossOrigin', playsinline: 'playsInline',
  srcdoc: 'srcDoc', srclang: 'srcLang', charset: 'charSet', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink',
  'xml:lang': 'xmlLang', 'xml:space': 'xmlSpace'
};
// Attributes that are only present or absent: HTML writes them as name="", React needs true.
const BOOLEAN = new Set(['allowfullscreen', 'async', 'autofocus', 'autoplay', 'checked', 'controls', 'default', 'defer', 'disabled',
  'formnovalidate', 'hidden', 'inert', 'ismap', 'itemscope', 'loop', 'multiple', 'muted', 'nomodule', 'novalidate', 'nowrap',
  'open', 'playsinline', 'readonly', 'required', 'reversed', 'seamless', 'selected']);
const SVG_ATTR = { class: 'className', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink' };

const cssToObject = css => Object.fromEntries(css.split(';').map(d => d.trim()).filter(Boolean).map(d => {
  const i = d.indexOf(':'), name = d.slice(0, i).trim();
  const key = name.startsWith('--') ? name : name.replace(/^-(\w)/, (m, c) => c.toUpperCase());
  return [key === 'float' ? 'cssFloat' : key, d.slice(i + 1).trim()];   // --custom stays, -webkit-x becomes WebkitX
}));

function toProps(attrs = {}) {
  const props = {};
  for (const [name, value] of Object.entries(attrs)) {
    if (/^on/i.test(name)) throw new Error('a JSON note cannot carry event handlers: ' + name);
    if (name === 'style') props.style = cssToObject(value);
    else props[PROP[name] || name] = BOOLEAN.has(name) && value === '' ? true : value;
  }
  return props;
}

// An HTML comment renders nothing, so it is put back in front of the element it was stored on.
function useLeadingComment(comment) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!comment || !el || !el.parentNode) return;
    const node = document.createComment(comment);
    el.parentNode.insertBefore(node, el);
    return () => node.remove();
  }, [comment]);
  return ref;
}

// A diagram is stored as markup. Its content is inserted as markup; the attributes of the <svg> element itself
// go through React, which spells a few of them differently.
function Svg({ node }) {
  const ref = useLeadingComment(node.comment);
  const svg = useMemo(() => {
    const el = new DOMParser().parseFromString(node.svg, 'text/html').querySelector('svg');
    const attrs = {};
    for (const a of el.attributes) attrs[SVG_ATTR[a.name] || a.name] = a.name === 'style' ? cssToObject(a.value) : a.value;
    return { attrs, inner: el.innerHTML };
  }, [node.svg]);
  return <svg ref={ref} {...svg.attrs} dangerouslySetInnerHTML={{ __html: svg.inner }} />;
}

// <img onerror="this.outerHTML='<p …>…</p>'"> in the HTML: the fallback note replaces a picture that fails to load.
function Img({ node }) {
  const ref = useLeadingComment(node.comment);
  const [failed, setFailed] = useState(false);
  if (failed && node.fallback) return <Element node={{ ...node.fallback, comment: node.comment }} />;
  return <img ref={ref} {...toProps(node.attrs)} onError={node.fallback ? () => setFailed(true) : undefined} />;
}

const PY_TOK = /(#[^\n]*)|((?:[frbuFRBU]{0,2})(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|\b(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case)\b|\b(int|float|str|bool|list|dict|set|tuple|bytes|object|type|len|range|print|open|enumerate|zip|map|filter|sorted|sum|min|max|abs|any|all|isinstance|issubclass|id|next|iter|super|property|classmethod|staticmethod|uv|pip|python|BaseException|KeyboardInterrupt|SystemExit|GeneratorExit|StopIteration|Path|TaskGroup|Semaphore|Lock|Queue|BaseSettings|BaseModel|[A-Z][A-Za-z0-9_]*(?:Error|Exception))\b|\b([a-z_][A-Za-z0-9_]*)(?=\s*\()|\b(\d+(?:\.\d+)?)\b/g;

function highlightCode(text) {
  const out = [];
  let last = 0, i = 0;
  PY_TOK.lastIndex = 0;
  for (const m of text.matchAll(PY_TOK)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] || m[6] ? 'f' : m[4] ? 'k' : m[5] ? 't' : 'n';
    out.push(<span key={i++} className={cls}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Element({ node, inPre = false }) {
  const ref = useLeadingComment(node.comment);
  const props = { ...toProps(node.attrs), ref };
  // a script or a stylesheet is text; React inserts it without running it, as innerHTML does
  if (node.tag === 'script' || node.tag === 'style') return createElement(node.tag, { ...props, dangerouslySetInnerHTML: { __html: node.text || '' } });
  const isPre = inPre || node.tag === 'pre';
  const children = node.text !== undefined
    ? (isPre && node.tag === 'code' ? highlightCode(node.text) : node.text)
    : node.children ? node.children.map((child, i) => <Node key={i} node={child} inPre={isPre} />) : undefined;
  return createElement(node.tag, props, children);
}

function Node({ node, inPre = false }) {
  if (typeof node === 'string') return node;
  if (node.svg !== undefined) return <Svg node={node} />;
  if (node.tag === 'img') return <Img node={node} />;
  return <Element node={node} inPre={inPre} />;
}

export default function NoteTemplate({ note }) {
  return <div className="nb-body">{(note.body || []).map((node, i) => <Node key={i} node={node} />)}</div>;
}
