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

function Element({ node }) {
  const ref = useLeadingComment(node.comment);
  const props = { ...toProps(node.attrs), ref };
  // a script or a stylesheet is text; React inserts it without running it, as innerHTML does
  if (node.tag === 'script' || node.tag === 'style') return createElement(node.tag, { ...props, dangerouslySetInnerHTML: { __html: node.text || '' } });
  const children = node.text !== undefined ? node.text : node.children ? node.children.map((child, i) => <Node key={i} node={child} />) : undefined;
  return createElement(node.tag, props, children);
}

function Node({ node }) {
  if (typeof node === 'string') return node;
  if (node.svg !== undefined) return <Svg node={node} />;
  if (node.tag === 'img') return <Img node={node} />;
  return <Element node={node} />;
}

export default function NoteTemplate({ note }) {
  return <div className="nb-body">{(note.body || []).map((node, i) => <Node key={i} node={node} />)}</div>;
}
