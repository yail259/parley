import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';
import { APP_NAME, APP_TAGLINE } from './src/app/name.js';

// The name and the tagline in index.html come from src/app/name.js, so the name lives in one place.
const appName = () => ({
  name: 'app-name',
  transformIndexHtml: (html) => html.replaceAll('%APP_NAME%', APP_NAME).replaceAll('%APP_TAGLINE%', APP_TAGLINE),
});

// Relative asset paths, so the built site also works from a sub-folder (a project page, a shared drive, a file server).
// One file on purpose: the app is small and must start with no second request. Most of it is the case content.
export default defineConfig({ base: './', plugins: [solid(), appName()], build: { chunkSizeWarningLimit: 700 } });
