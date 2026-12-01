// The hand-written lessons, loaded the way node can (the app finds them through Vite).
import { readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const scenesRoot = join(root, 'src', 'scenes');
export const sceneDir = join(scenesRoot, 'salary');

// The lessons of one topic (the first topic when none is named), in order of n.
export async function loadScenes(topic = 'salary', base = scenesRoot) {
  const sceneDir = join(base, topic);
  const files = readdirSync(sceneDir).filter((f) => /^lesson\d+\.js$/.test(f)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  const out = [];
  for (const f of files) out.push((await import(pathToFileURL(join(sceneDir, f)).href)).default);
  return out;
}

// Every topic folder with its lessons: { salary: [...], selling: [...] }.
export async function loadAllScenes(base = scenesRoot) {
  const out = {};
  for (const d of readdirSync(base, { withFileTypes: true })) {
    if (!d.isDirectory() || !readdirSync(join(base, d.name)).some((f) => /^lesson\d+\.js$/.test(f))) continue;
    out[d.name] = await loadScenes(d.name, base);
  }
  return out;
}
// The lessons as they were before they could branch: a fixed set for the tests of the store and the home screen.
export const lineRoot = join(root, 'test', 'fixtures', 'line');

export function memory(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
    keys: () => [...data.keys()],
  };
}
