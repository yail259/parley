// Hash routes (BUILD-SPEC 3.2), so the back button works and the site stays static.
import { createSignal } from 'solid-js';

const KNOWN = ['topic', 'brief', 'room', 'debrief', 'moves', 'methods', 'worksheet', 'settings', 'custom', 'practice', 'drill'];

// A broken percent escape in the address must not stop the app loading.
const decode = (x) => { try { return decodeURIComponent(x); } catch { return null; } };
const NOT_FOUND = { name: 'notfound', sub: null, param: null };

export function parse(hash) {
  const parts = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { name: 'home', sub: null, param: null };
  const [name, second, ...rest] = parts;
  if (!KNOWN.includes(name)) return { name: 'notfound', sub: null, param: null };
  if (name === 'room') {
    if (!second) return { name, sub: null, param: null };
    if (second === 'brief' && rest.length === 0) return { name, sub: 'brief', param: null };
    return { name: 'notfound', sub: null, param: null };
  }
  // One topic's lessons: #/topic/<id>. One practice drill: #/drill/<kind>
  if (name === 'topic' || name === 'drill') {
    if (!second || rest.length) return NOT_FOUND;
    const param = decode(second);
    return param === null ? NOT_FOUND : { name, sub: null, param };
  }
  if (name === 'debrief' || name === 'brief') {
    // The brief's "More" drawer has its own address, so a reload keeps it open: #/brief/<unit>/more
    const more = name === 'brief' && rest.length === 1 && rest[0] === 'more';
    if (rest.length && !more) return NOT_FOUND;
    const param = second ? decode(second) : null;
    if (second && param === null) return NOT_FOUND;
    return { name, sub: more ? 'more' : null, param };
  }
  // Every move of one run, optionally opened at move n.
  if (name === 'moves') {
    if (!second || rest.length > 1 || (rest.length && !/^\d+$/.test(rest[0]))) return { name: 'notfound', sub: null, param: null };
    const param = decode(second);
    if (param === null) return NOT_FOUND;
    return { name, sub: rest.length ? rest[0] : null, param };
  }
  if (second) return { name: 'notfound', sub: null, param: null };
  return { name, sub: null, param: null };
}

const here = () => (typeof location === 'undefined' ? '' : location.hash);
const [current, setCurrent] = createSignal(parse(here()), { equals: (a, b) => a.name === b.name && a.sub === b.sub && a.param === b.param });

export const route = current;

// When the screen last changed. A press that lands just after is the tail of a double click or double tap on the
// screen before, so buttons ignore it (ui/Button.jsx).
let movedAt = -Infinity;
const clock = () => (typeof performance === 'undefined' ? Date.now() : performance.now());
export const NAV_GUARD_MS = 450;
export const justMoved = () => clock() - movedAt < NAV_GUARD_MS;

function sync() {
  const before = current();
  const next = parse(here());
  if (before.name !== next.name) movedAt = clock();
  setCurrent(next);
}
if (typeof window !== 'undefined') window.addEventListener('hashchange', sync);

export function go(path) {
  if (location.hash === path) return;
  location.hash = path;
  sync();
}

export function replace(path) {
  const url = location.pathname + location.search + path;
  history.replaceState(null, '', url);
  sync();
}

export function back(fallback) {
  if (history.length > 1) history.back();
  else replace(fallback);
}
