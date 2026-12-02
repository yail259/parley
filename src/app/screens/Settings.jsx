import { createSignal, For, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import { forgetCustom } from '../../scenes/index.js';
import { store } from '../store.js';
import { go } from '../router.js';
import { paths } from '../routes.js';
import { setTheme, applyTheme } from '../theme.js';
import { copy } from '../copy.js';
import { text } from '../content/loopcopy.js';
import { COACH_URL, checkCode } from '../coach.js';
import '../css/loop.css';

// A row of real radio buttons, drawn as one segmented control.
function Segmented(props) {
  return (
    <div class="seg3" role="radiogroup" aria-label={props.label}>
      <For each={props.options}>
        {(o) => (
          <label class="seg3__opt">
            <input type="radio" name={props.name} value={String(o.value)} checked={props.value === o.value} onChange={() => props.onPick(o.value)} />
            <span class="seg3__face">{o.label}</span>
          </label>
        )}
      </For>
    </div>
  );
}

// Settings (BUILD-SPEC 4.6): theme, daily goal, the friends-only AI coach, and reset behind a confirm.
// (The outside offer switch belonged to the old generated pay case, which home no longer opens. It is gone from here;
// the saved setting is kept.)
export default function Settings() {
  const s = () => store.state().settings;
  const [asking, setAsking] = createSignal(false);
  const t = text.settings;
  const [code, setCode] = createSignal(store.peek().settings.coachCode || '');
  const [status, setStatus] = createSignal('');
  async function saveCode() {
    const c = code().trim();
    if (!c) return;
    setStatus(copy.aicoach.checking);
    const r = await checkCode(c);
    if (r.error) { setStatus(r.error); return; }
    store.update((d) => { d.settings.coachCode = c; });
    setStatus(copy.aicoach.hello(r.name, r.left));
  }
  function removeCode() {
    store.update((d) => { d.settings.coachCode = ''; });
    setCode('');
    setStatus('');
  }

  function reset() {
    setAsking(false);
    store.reset();
    forgetCustom();
    applyTheme();
    go(paths.home);
  }

  return (
    <>
      <Shell top={<TopBar title={t.title} back={{ label: t.back, href: paths.home }} />} dock={<a class="btn btn--quiet" href={paths.home}>{t.back}</a>}>
        <div class="page">
          <Show when={!store.persistent()}><p class="persist" role="status">{copy.start.notSaving}</p></Show>
          <section class="card setrow">
            <h2 class="card__title">{t.theme}</h2>
            <Segmented
              name="theme" label={t.theme} value={s().theme} onPick={(v) => setTheme(v)}
              options={[{ value: 'device', label: t.themes.device }, { value: 'light', label: t.themes.light }, { value: 'dark', label: t.themes.dark }]}
            />
          </section>
          <section class="card setrow">
            <h2 class="card__title">{t.goal}</h2>
            <p class="small">{t.goalHint}</p>
            <Segmented
              name="goal" label={t.goal} value={s().dailyGoal} onPick={(v) => store.update((d) => { d.settings.dailyGoal = v; })}
              options={[{ value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }]}
            />
          </section>
          <Show when={COACH_URL}>
            <section class="card setrow coachset">
              <h2 class="card__title">{copy.aicoach.settingsTitle}</h2>
              <p class="small">{copy.aicoach.settingsText}</p>
              <label class="label" for="coach-code">{copy.aicoach.codeLabel}</label>
              <input id="coach-code" class="textin" type="text" autocomplete="off" spellcheck={false} value={code()} onInput={(e) => setCode(e.currentTarget.value)} />
              <div class="selfrate">
                <Button kind="quiet" onClick={saveCode}>{copy.aicoach.save}</Button>
                <Show when={s().coachCode}><Button kind="plain" onClick={removeCode}>{copy.aicoach.remove}</Button></Show>
              </div>
              <Show when={status()}><p class="small" role="status">{status()}</p></Show>
            </section>
          </Show>
          <section class="card setrow">
            <h2 class="card__title">{t.reset}</h2>
            <p>{t.resetText}</p>
            <div class="stack">
              <Button kind="quiet" class="btn--warn" onClick={() => setAsking(true)}>{t.resetButton}</Button>
            </div>
          </section>
          <p class="small"><a class="link link--small" href={paths.methods}>{copy.home.methods}</a></p>
          <p class="small">{t.footer}</p>
        </div>
      </Shell>
      <Dialog open={asking()} title={t.resetTitle} onClose={() => setAsking(false)}>
        <p>{t.resetBody}</p>
        <div class="dialog__actions">
          <Button kind="quiet" onClick={() => setAsking(false)}>{t.resetNo}</Button>
          <Button kind="danger" onClick={reset}>{t.resetYes}</Button>
        </div>
      </Dialog>
    </>
  );
}
