// Entry. The store is read synchronously and the app renders once: the first paint is the final styled screen.
import { createEffect, createMemo, Errored } from 'solid-js';
import { render, dynamic } from '@solidjs/web';
import './app/css/tokens.css';
import './app/css/base.css';
import './app/css/room.css';
import './app/css/brief.css';
import './app/css/loop.css';
import './app/css/lessons.css';
import './app/css/scenes.css';
import './app/css/home.css';
import './app/css/levels.css';
import './app/css/motion.css';
import { route } from './app/router.js';
import { routes } from './app/routes.js';
import { theme, applyTheme } from './app/theme.js';
import Broken from './app/screens/Broken.jsx';
import { APP_NAME } from './app/name.js';

if (typeof document !== 'undefined') document.title = APP_NAME;

function App() {
  const name = createMemo(() => route().name);
  const Screen = dynamic(() => routes[name()] || routes.notfound);

  // Focus moves to the new screen's title on every route change (not on first load).
  createEffect(
    () => name(),
    (now, before) => {
      if (before === undefined) return;
      const h1 = document.querySelector('#app h1');
      if (h1) h1.focus({ preventScroll: true });
    },
  );
  createEffect(() => theme(), () => applyTheme());

  // A screen that cannot be drawn (saved data the app can no longer read) never leaves a blank page.
  return (
    <Errored fallback={(err, reset) => { console.error(err()); return <Broken reset={reset} />; }}>
      <Screen route={route()} />
    </Errored>
  );
}

render(() => <App />, document.getElementById('app'));
