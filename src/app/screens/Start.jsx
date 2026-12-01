import { createMemo, createSignal, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import CasePicture from '../ui/CasePicture.jsx';
import { view } from '../../salary2/index.js';
import { store } from '../store.js';
import { go } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';

// A plain home, so the game can be played before the Loop step adds the real one (streak, daily goal, skills).
// The Loop step's Home.jsx replaces this screen in routes.js.
export default function Start() {
  const st = () => store.state();
  const paused = createMemo(() => {
    const last = st().runs[st().runs.length - 1];
    return !st().run && last && last.state.paused ? last : null;
  });
  const mode = () => (st().run ? 'running' : paused() ? 'paused' : 'new');
  const meta = createMemo(() => {
    if (st().run) {
      const v = view(st().run.state);
      return copy.start.metaRunning(v.stage.label, st().run.state.path.length + (st().run.phase === 'pick' ? 1 : 0));
    }
    if (paused()) return copy.start.metaPaused[paused().state.paused] || copy.start.metaPaused.m1;
    return copy.start.metaNew;
  });
  const [asking, setAsking] = createSignal(null);

  function begin(length) {
    store.update((d) => { d.settings.length = length; });
    go(paths.brief);
  }
  function primary() {
    const s = store.peek();
    if (s.run) { go(paths.room); return; }
    const p = paused();
    if (p && store.continueRun(p.id, 'meeting')) { go(paths.room); return; }
    begin('meeting');
  }
  function startNew() {
    setAsking(null);
    store.abandonRun();
    begin('meeting');
  }
  function reset() {
    setAsking(null);
    store.reset();
  }

  return (
    <>
      <Shell
        top={<TopBar title={copy.app.name} right={<ThemeToggle />} />}
        dock={<Button onClick={primary}>{mode() === 'running' ? copy.start.primaryRunning : mode() === 'paused' ? copy.start.primaryPaused : copy.start.primaryNew}</Button>}
      >
        <div class="page">
          <p class="page__lead">{copy.start.lead}</p>
          <section class="card casecard">
            <CasePicture />
            <div class="casecard__text">
              <p class="eyebrow">{copy.caseCard.eyebrow}</p>
              <h2 class="casecard__title">{copy.caseCard.title}</h2>
              <p>{st().settings.offer ? copy.caseCard.withOffer : copy.caseCard.noOffer}</p>
              <p class="casecard__meta">{meta()}</p>
            </div>
            <Show when={mode() === 'new'}>
              <div class="casecard__more">
                <label class="switch">
                  <input
                    type="checkbox"
                    checked={!st().settings.offer}
                    onChange={(e) => { const off = e.currentTarget.checked; store.update((d) => { d.settings.offer = !off; }); }}
                  />
                  <span class="switch__track" aria-hidden="true"><span class="switch__thumb" /></span>
                  <span class="switch__text">
                    <span class="switch__label">{copy.start.switchLabel}</span>
                    <span class="switch__hint">{copy.start.switchHint}</span>
                  </span>
                </label>
                <div class="linkrow">
                  <button class="link" type="button" onClick={() => begin('full')}>{copy.start.full}</button>
                  <span class="linkrow__hint">{copy.start.fullHint}</span>
                </div>
              </div>
            </Show>
            <Show when={mode() !== 'new'}>
              <div class="casecard__more">
                <Button kind="quiet" onClick={() => setAsking('new')}>{mode() === 'running' ? copy.start.startOver : copy.start.newRun}</Button>
              </div>
            </Show>
          </section>
          <p class="small">{copy.start.more}</p>
          <p class="small">{copy.start.small}</p>
          <p class="small">
            {copy.start.saved}{' '}
            <button class="link link--small" type="button" onClick={() => setAsking('reset')}>{copy.start.reset}</button>
          </p>
        </div>
      </Shell>
      <Dialog open={asking() === 'new'} title={copy.start.dialogTitle} onClose={() => setAsking(null)}>
        <p>{copy.start.dialogText}</p>
        <div class="dialog__actions">
          <Button onClick={startNew}>{copy.start.dialogYes}</Button>
          <Button kind="quiet" onClick={() => setAsking(null)}>{copy.start.dialogNo}</Button>
        </div>
      </Dialog>
      <Dialog open={asking() === 'reset'} title={copy.start.resetTitle} onClose={() => setAsking(null)}>
        <p>{copy.start.resetText}</p>
        <div class="dialog__actions">
          <Button kind="quiet" onClick={() => setAsking(null)}>{copy.start.resetNo}</Button>
          <Button kind="danger" onClick={reset}>{copy.start.resetYes}</Button>
        </div>
      </Dialog>
    </>
  );
}
