import { createEffect, createSignal } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { route, go } from '../router.js';
import { paths } from '../routes.js';
import { forgetCustom } from '../../scenes/index.js';
import { store } from '../store.js';
import { applyTheme } from '../theme.js';
import { copy } from '../copy.js';
import { text } from '../content/loopcopy.js';

// Shown in place of a screen that could not be drawn. There is always a way on: home, or a clean start.
export default function Broken(props) {
  const [asking, setAsking] = createSignal(false, { ownedWrite: true });
  const t = copy.broken;
  // Going anywhere else (a link, the back button) tries the screens again.
  createEffect(
    () => route().name + '/' + (route().param || ''),
    (now, before) => { if (before !== undefined && now !== before) props.reset(); },
  );
  function home() {
    if (route().name !== 'home') go(paths.home);
    props.reset();
  }
  function wipe() {
    setAsking(false);
    store.reset();
    forgetCustom();
    applyTheme();
    if (route().name !== 'home') go(paths.home);
    props.reset();
  }
  return (
    <>
      <Shell top={<TopBar title={t.title} right={<ThemeToggle />} />} dock={<Button onClick={home}>{t.home}</Button>}>
        <div class="page">
          <p class="page__lead">{t.lead}</p>
          <p>{t.text}</p>
          <div class="stack">
            <Button kind="quiet" class="btn--warn" onClick={() => setAsking(true)}>{t.reset}</Button>
          </div>
        </div>
      </Shell>
      <Dialog open={asking()} title={text.settings.resetTitle} onClose={() => setAsking(false)}>
        <p>{text.settings.resetText}</p>
        <p>{text.settings.resetBody}</p>
        <div class="dialog__actions">
          <Button kind="quiet" onClick={() => setAsking(false)}>{text.settings.resetNo}</Button>
          <Button kind="danger" onClick={wipe}>{text.settings.resetYes}</Button>
        </div>
      </Dialog>
    </>
  );
}
