// Small DOM helpers. Anything that came from another phone only ever goes through text nodes.
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

/** h('div.a.b', {props}, ...kids). Strings become text nodes, never markup. */
export function h(sel, props, ...kids) {
  if (props && (typeof props !== 'object' || props.nodeType || Array.isArray(props))) { kids.unshift(props); props = null; }
  const [tag, ...cls] = sel.split('.'), el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (tag === 'button') el.type = 'button';
  for (const k in props) {
    const v = props[k];
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'text') el.textContent = v;
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
export function add(el, kids) {
  for (const k of kids.flat(3)) if (k !== null && k !== undefined && k !== false) el.append(k.nodeType ? k : String(k));
  return el;
}
/** Parse a constant SVG string from our own source. Never call this with outside text. */
export function svg(markup) { const t = document.createElement('template'); t.innerHTML = markup.trim(); return t.content.firstElementChild; }

/** Write to the DOM only when the value changed. */
export function setText(el, s) { if (el._t !== s) { el._t = s; el.textContent = s; } }
export function setCls(el, c, on) { on = !!on; const m = el._c ||= {}; if (m[c] !== on) { m[c] = on; el.classList.toggle(c, on); } }
export function setVar(el, k, v) { const m = el._v ||= {}; if (m[k] !== v) { m[k] = v; el.style.setProperty(k, v); } }
export function setPos(el, x, y) { const s = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; if (el._p !== s) { el._p = s; el.style.transform = s; } }

export function emitter() {
  const map = new Map();
  return {
    on(ev, fn) { if (!map.has(ev)) map.set(ev, new Set()); map.get(ev).add(fn); return () => map.get(ev).delete(fn); },
    emit(ev, data = {}) { for (const k of [ev, '*']) for (const fn of map.get(k) ?? []) { try { k === '*' ? fn(ev, data) : fn(data); } catch (e) { console.error(e); } } },
    clear() { map.clear(); },
  };
}
