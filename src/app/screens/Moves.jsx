import { createMemo, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Grade, { toneOf } from '../ui/Grade.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { moves } from '../../salary2/index.js';
import { store } from '../store.js';
import { replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { moves as sceneMoves } from '../../scenes/engine.js';
import { sceneByUnit } from '../../scenes/index.js';

// One option as the coach saw it: grade, name, kind, and its words in full.
function Option(props) {
  const o = () => props.o;
  return (
    <div class={['mopt', 'v-' + toneOf(o().grade, o().notHonest)]}>
      <p class="mopt__head">
        <Grade grade={o().grade} size="sm" />
        <Show when={o().notHonest}><Grade flag size="sm" /></Show>
        <b class="mopt__name">{o().approach}</b>
      </p>
      <p class="mopt__text">{o().text}</p>
      <Show when={props.line}><p class="mopt__line">{props.line}</p></Show>
    </div>
  );
}

// See every move (REBUILD-SPEC 5.4): every move of a run with all its options, names, grades and lines,
// and the first pick wherever a move was taken back. No word cap here. It scrolls.
export default function Moves(props) {
  const entry = createMemo(() => store.state().runs.find((x) => x.id === props.route.param) || null);
  // A hand-written lesson's run is read by the scene engine; the list it gives has the same shape.
  const list = createMemo(() => {
    const e = entry();
    if (!e) return [];
    if (!e.scene) return moves(e.state);
    const lesson = sceneByUnit(e.unit);
    return lesson ? sceneMoves(lesson, e.state) : [];
  });
  let scroller;

  onSettled(() => {
    if (!entry()) { replace(paths.debrief); return; }
    const n = props.route.sub;
    const el = n && scroller ? scroller.querySelector('[data-move="' + n + '"]') : null;
    if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  return (
    <Shell
      top={<TopBar title={copy.moves.title} back={{ label: copy.moves.back, href: entry() ? paths.debriefOf(entry().id) : paths.debrief }} right={<ThemeToggle />} />}
      dock={<a class="btn btn--quiet" href={entry() ? paths.debriefOf(entry().id) : paths.debrief}>{copy.moves.back}</a>}
      scrollRef={(el) => { scroller = el; }}
    >
      <div class="page moveslist">
        <Show when={entry()} fallback={<p>{copy.moves.none}</p>}>
          <For each={list()}>
            {(m) => (
              <section class="card mmove" data-move={m.n} aria-labelledby={'mmove-' + m.n}>
                <h2 class="mmove__title" id={'mmove-' + m.n}>
                  <span class="mmove__n">{copy.moves.move(m.k)}</span>
                  <span class="mmove__stage">{m.stage.label}</span>
                </h2>
                <Show when={m.recap}><p class="mmove__said">{m.recap}</p></Show>
                <For each={m.her}>{(l) => <p class="mmove__said"><Show when={l.speaker !== 'Scene'}><b>{l.speaker}:</b> </Show>{l.text}</p>}</For>
                <Show when={m.setup}><p class="mmove__setup">{m.setup}</p></Show>
                <p class="label">{copy.moves.you}</p>
                <Option o={m.you} />
                <Show when={m.first}>
                  <p class="label">{copy.moves.first}</p>
                  <Option o={m.first} line={m.first.note} />
                  <p class="small">{copy.moves.firstNote}</p>
                </Show>
                <For each={m.reply}>{(l) => <p class="mmove__said"><Show when={l.speaker !== 'Scene'}><b>{l.speaker}:</b> </Show>{l.text}</p>}</For>
                <div class={['mmove__coach', 'v-' + toneOf(m.you.grade, m.you.notHonest)]}>
                  <p class="label">{copy.moves.coach}</p>
                  <p>{m.note}</p>
                  <Show when={m.reveal}>
                    <p class="label">{copy.moves.reveal}</p>
                    <p>{m.reveal}</p>
                  </Show>
                </div>
                <Show when={m.others.length}>
                  <p class="label">{copy.moves.others}</p>
                  <For each={m.others}>{(o) => <Option o={o} line={o.line} />}</For>
                </Show>
              </section>
            )}
          </For>
        </Show>
      </div>
    </Shell>
  );
}
