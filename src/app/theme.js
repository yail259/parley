// Light or dark: follows the device until the player chooses (BUILD-SPEC 3.4).
import { createSignal } from 'solid-js';
import { store } from './store.js';

const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
const [deviceDark, setDeviceDark] = createSignal(!!(media && media.matches));

export const theme = () => {
  const t = store.state().settings.theme;
  return t === 'light' || t === 'dark' ? t : (deviceDark() ? 'dark' : 'light');
};

// Everything changes colour in the same frame: transitions are off while the theme switches.
export function applyTheme() {
  const root = document.documentElement;
  const t = theme();
  if (root.dataset.theme !== t) {
    root.dataset.switching = '';
    root.dataset.theme = t;
    void root.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => { delete root.dataset.switching; }));
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
}

export function setTheme(choice) {
  store.update((d) => { d.settings.theme = choice; });
  applyTheme();
}

export function toggleTheme() {
  setTheme(theme() === 'dark' ? 'light' : 'dark');
}

if (media) {
  media.addEventListener('change', () => {
    setDeviceDark(media.matches);
    queueMicrotask(applyTheme);
  });
}
