import { createMemo, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Verdict from '../ui/Verdict.jsx';
import Icon from '../ui/Icon.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { debrief, summary, VERDICTS } from '../../salary2/index.js';
import { store } from '../store.js';
import { go, replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';

// A plain but complete end of session: what happened, and one obvious next step.
// The Loop step's Debrief.jsx replaces this screen in routes.js with the full debrief, the streak and the skills.
const NO_ENTRY = null;
const money = (n) => 'A$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const TONE = { green: 'strong', amber: 'defensible', red: 'mistake' };
const TONE_WORD = { green: copy.ending.met, amber: copy.ending.mixed, red: copy.ending.notMet };

export default function Ending(props) {
  const entry = createMemo(() => {
    const runs = store.state().runs;
    if (props.route.param) return runs.find((r) => r.id === props.route.param) || NO_ENTRY;
    return runs[runs.length - 1] || NO_ENTRY;
  });
  const ended = () => !!entry() && entry().state.ended;
  const sum = createMemo(() => (entry() ? summary(entry().state) : null));
  const deb = createMemo(() => (entry() && entry().state.ended ? debrief(entry().state) : null));
  const counts = createMemo(() => {
    if (deb()) {
      const c = { strong: 0, defensible: 0, mistake: 0, breach: 0, recovery: 0, total: 0 };
      for (const m of deb().moves) { c[m.verdict] += 1; c.total += 1; }
      return c;
    }
    return sum() ? sum().counts : { strong: 0, total: 0 };
  });
  const nextLabel = () => (entry() && entry().state.paused === 'm2' ? copy.ending.nextClose : copy.ending.nextM2);

  onSettled(() => { if (!store.peek().runs.length) replace(paths.home); });

  function again(length) {
    store.startRun({ now: new Date(), length: typeof length === 'string' ? length : undefined });
    go(paths.room);
  }
  function primary() {
    const e = entry();
    if (e && e.state.paused && store.continueRun(e.id, 'meeting')) { go(paths.room); return; }
    again();
  }

  return (
    <Shell
      top={<TopBar title={ended() ? copy.ending.titleEnded : copy.ending.done(sum() ? sum().label : '')} back={{ label: copy.ending.back, href: paths.home }} right={<ThemeToggle />} />}
      dock={<Button onClick={primary}>{ended() || !entry() ? copy.ending.again : nextLabel()}</Button>}
    >
      <div class="page">
        <Show when={entry()} fallback={<p>{copy.ending.none}</p>}>
          <Show when={counts().breach}>
            <p class="notice v-breach">{copy.ending.breach}</p>
          </Show>

          <Show when={deb() && deb().ending}>
            <Show when={deb().ending.lead}>
              <p class="page__lead">{deb().ending.lead}</p>
            </Show>
            <section class={['band', 'v-' + TONE[deb().ending.colour]]}>
              <p class="band__word">{TONE_WORD[deb().ending.colour]}</p>
              <h2 class="band__title">{deb().ending.label}</h2>
              <Show when={deb().ending.metBrief}>
                <p>{deb().ending.metBrief}</p>
              </Show>
              <Show when={deb().ending.inWriting.length}>
                <p class="label band__sub">{copy.ending.inWriting}</p>
                <ul class="plain">
                  <For each={deb().ending.inWriting}>{(x) => <li>{x}</li>}</For>
                </ul>
              </Show>
              <Show when={deb().numbers.got}>
                <dl class="facts">
                  <div><dt class="label">{copy.ending.firstYear}</dt><dd>{money(deb().numbers.got.v1)}</dd></div>
                  <div><dt class="label">{copy.ending.yearTwo}</dt><dd>{money(deb().numbers.got.base2)}</dd></div>
                  <div><dt class="label">{copy.ending.average}</dt><dd>{money(deb().numbers.got.perYear)}</dd></div>
                </dl>
              </Show>
            </section>
            <For each={deb().ending.epilogue}>{(x) => <p class="small">{x}</p>}</For>
          </Show>

          <section class="hero">
            <p class="hero__n">{copy.ending.of(counts().strong, counts().total)}</p>
            <p class="hero__label">{copy.ending.heroLabel}</p>
            <ul class="tally">
              <For each={VERDICTS.filter((v) => counts()[v])}>
                {(v) => (
                  <li>
                    <Verdict verdict={v} size="sm" />
                    <span class="tally__n">{counts()[v]}</span>
                  </li>
                )}
              </For>
            </ul>
          </section>

          <Show when={sum() && sum().carrying.length}>
            <section class="card">
              <h2 class="card__title">{copy.ending.carrying}</h2>
              <ul class="plain">
                <For each={sum().carrying}>{(x) => <li>{x}</li>}</For>
              </ul>
            </section>
          </Show>

          <Show when={sum() && sum().takeaways.length}>
            <section class="card">
              <h2 class="card__title">{copy.ending.did}</h2>
              <ul class="checks">
                <For each={sum().takeaways}>
                  {(t) => (
                    <li class={{ 'checks--done': t.done }}>
                      <span class="checks__mark" aria-hidden="true"><Show when={t.done}><Icon name="check" /></Show></span>
                      <span>{t.label} <span class="checks__state">{t.done ? copy.ending.done1 : copy.ending.notYet}</span></span>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          </Show>

          <Show when={sum() && sum().rehearse.length}>
            <section class="card">
              <h2 class="card__title">{copy.ending.rehearse}</h2>
              <ul class="lines">
                <For each={sum().rehearse}>
                  {(r) => (
                    <li>
                      <p class="label">{r.label}</p>
                      <p class="lines__text">{r.text}</p>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          </Show>

          <Show when={deb()}>
            <section class="card">
              <h2 class="card__title">{copy.ending.relationship}</h2>
              <p>{deb().relationship}</p>
            </section>
          </Show>

          <div class="stack">
            <Button kind="quiet" onClick={() => again('meeting')}>{ended() ? copy.ending.quick : copy.ending.againQuick}</Button>
            <Button kind="plain" onClick={() => go(paths.home)}>{copy.ending.home}</Button>
          </div>
          <p class="small">{copy.ending.more}</p>
        </Show>
      </div>
    </Shell>
  );
}
