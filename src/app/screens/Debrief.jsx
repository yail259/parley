import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Grade from '../ui/Grade.jsx';
import Coach from '../ui/Coach.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { debrief } from '../../salary2/index.js';
import { store, POCKET_MAX } from '../store.js';
import { go, replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { dayOf, goal, streak } from '../habit.js';
import { currentUnit } from '../lessons.js';
import SceneDebrief from './SceneDebrief.jsx';

// The debrief (REBUILD-SPEC 5.4): one screen, 100 words at most. The result, one thing done well, one thing to fix,
// one line to rehearse, the next button. Everything else is behind "See every move".
// A finished hand-written lesson has its own one-screen debrief. Everything else is the debrief below.
export default function Debrief(props) {
  const entry = createMemo(() => {
    const runs = store.state().runs;
    if (props.route.param) return runs.find((x) => x.id === props.route.param) || null;
    return runs[runs.length - 1] || null;
  });
  const scene = createMemo(() => !!entry() && !!entry().scene);
  return (
    <Show when={scene()} fallback={<RunDebrief route={props.route} />}>
      <SceneDebrief route={props.route} />
    </Show>
  );
}

function RunDebrief(props) {
  const st = () => store.state();
  const entry = createMemo(() => {
    const runs = st().runs;
    if (props.route.param) return runs.find((x) => x.id === props.route.param) || null;
    return runs[runs.length - 1] || null;
  });
  const d = createMemo(() => (entry() ? debrief(entry().state) : null));
  const today = dayOf(new Date());
  const n = createMemo(() => streak(st().sessions, today));
  const g = createMemo(() => goal(st().sessions, today, st().settings.dailyGoal));
  const [full, setFull] = createSignal(false, { ownedWrite: true });

  // The face follows the first picks: all Best cheers, no Costly is pleased, one Costly is level, more is calm.
  const mood = () => {
    const c = d().counts;
    if (c.best === 0 || c.notHonest > 0) return 'costly';   // nothing Best, or a lie: the face does not smile
    if (c.costly === 0 && c.fine === 0 && c.best > 0) return 'cheer';
    if (c.costly === 0) return 'best';
    return c.costly === 1 ? 'fine' : 'neutral';
  };
  const title = () => (d().short ? copy.debrief.early(d().title) : copy.debrief.done(d().sitting ? d().sitting.label : d().title));
  const onCard = () => st().pocket.includes(d().rehearse.text);
  function pocket() {
    if (onCard()) return;
    if (!store.addPocket(d().rehearse.text)) setFull(store.peek().pocket.length >= POCKET_MAX);
  }

  const nextLabel = () => ({ lesson: copy.debrief.nextLesson, sitting: copy.debrief.nextSitting, capstone: copy.debrief.nextCapstone, home: copy.debrief.home })[d().next.kind];
  function next() {
    const nx = d().next;
    if (nx.kind === 'lesson') go(paths.briefOf(currentUnit(nx.id)));
    else if (nx.kind === 'sitting' || nx.kind === 'capstone') go(paths.briefOf('capstone'));
    else go(paths.home);
  }
  // The same unit again, with a different Maya. A capstone that was waiting for its next sitting is put away first.
  function again() {
    if (d().kind === 'capstone') store.shelve();
    go(paths.briefOf(currentUnit(d().unitId)));
  }

  onSettled(() => {
    const s = store.peek();
    if (s.run && (s.run.state.paused || s.run.state.ended) && !props.route.param) { replace(paths.room); return; }   // Finish has not been pressed yet
    if (!entry() && props.route.param) replace(paths.debrief);
  });

  return (
    <Show
      when={d()}
      fallback={(
        <Shell top={<TopBar title={copy.debrief.none} back={{ label: copy.debrief.back, href: paths.home }} right={<ThemeToggle />} />} dock={<Button onClick={() => go(paths.home)}>{copy.debrief.noneGo}</Button>}>
          <div class="page"><p>{copy.debrief.noneText}</p></div>
        </Shell>
      )}
    >
      <Shell
        top={<TopBar title={title()} back={{ label: copy.debrief.back, href: paths.home }} right={<ThemeToggle />} />}
        dockClass="dock__in--two"
        dock={(
          <>
            <span class="dock__hint" />
            <Button kind="quiet" class="dock__second" act="again" onClick={again}>{copy.debrief.again}</Button>
            <Button act="primary" onClick={next}>{nextLabel()}</Button>
          </>
        )}
      >
        <div class="page debrief" data-run={entry().id}>
          <div class="debrief__top">
            <Coach size={96} mood={mood()} />
            <div class="debrief__result">
              <h2 class="debrief__headline">{d().result}</h2>
              <Show when={d().truth}><p class="debrief__truth">{d().truth}</p></Show>
              <p class="debrief__counts">
                <Show when={d().retried > 0}><span class="debrief__first">{copy.debrief.firstPicks}</span></Show>
                <Grade grade="best" size="sm" n={d().counts.best} />
                <Grade grade="fine" size="sm" n={d().counts.fine} />
                <Grade grade="costly" size="sm" n={d().counts.costly} />
                <Show when={d().counts.notHonest > 0}><span class="debrief__flag">{copy.debrief.notHonest(d().counts.notHonest)}</span></Show>
              </p>
            </div>
          </div>

          <div class="drow v-strong">
            <p class="label drow__label">{copy.debrief.well}</p>
            <Show when={d().well} fallback={<p class="drow__text">{d().wellRetry ? copy.debrief.wellRetry(d().wellRetry.k) : copy.debrief.wellNone}</p>}>
              <p class="drow__text"><b>{d().well.approach}</b><span class="drow__line">{d().well.line}</span></p>
              <a class="link drow__link" href={paths.movesOf(entry().id, d().well.n)}>{copy.debrief.move(d().well.k)}</a>
            </Show>
          </div>
          <div class={['drow', d().fix ? (d().fix.grade === 'fine' ? 'v-defensible' : d().fix.notHonest ? 'v-breach' : 'v-mistake') : 'v-strong']}>
            <p class="label drow__label">{copy.debrief.fix}</p>
            <Show when={d().fix} fallback={<p class="drow__text">{copy.debrief.fixNone}</p>}>
              <p class="drow__text"><b>{d().fix.approach}</b><span class="drow__line">{d().fix.line}</span></p>
              <a class="link drow__link" href={paths.movesOf(entry().id, d().fix.n)}>{copy.debrief.move(d().fix.k)}</a>
            </Show>
          </div>
          <div class="drow drow--say">
            <p class="label drow__label">{copy.debrief.rehearse}</p>
            <p class="drow__text drow__speech">{d().rehearse.text}</p>
            <button class={['iconbtn', 'sayadd', { 'is-on': onCard() }]} type="button" aria-label={onCard() ? copy.debrief.pocketOn : copy.debrief.pocketAdd} aria-pressed={onCard() ? 'true' : 'false'} onClick={pocket}>
              <Show when={onCard()} fallback={<svg class="icon" viewBox="0 0 24 24" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>}>
                <Icon name="check" />
              </Show>
            </button>
          </div>
          <Show when={full()}><p class="small" role="status">{copy.debrief.pocketFull}</p></Show>

          <div class="debrief__foot">
            <p class="debrief__habit"><span>{copy.debrief.streak(n())}</span><span>{copy.debrief.today(g().done, g().goal)}</span></p>
            <a class="link" href={paths.movesOf(entry().id)}>{copy.debrief.all}</a>
          </div>
        </div>
      </Shell>
    </Show>
  );
}
