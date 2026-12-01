import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Coach from '../ui/Coach.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { toneOf } from '../ui/Grade.jsx';
import { debrief } from '../../scenes/engine.js';
import { sceneByUnit } from '../../scenes/index.js';
import { afterUnit } from '../lessons.js';
import { endingsFound, tierStatus } from '../progress.js';
import { clearsTier } from '../store.js';
import { Meters } from './SceneRoom.jsx';
import { store, POCKET_MAX } from '../store.js';
import { go, replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { dayOf, goal, streak } from '../habit.js';

const NO_DEBRIEF = { title: '', lesson: { n: 0 }, headline: '', rows: [], counts: { best: 0, fine: 0, costly: 0, notHonest: 0 }, allWon: null, fix: null, takeaway: '', unitId: '' };

// The mark beside each thing the lesson could win: a tick, or a cross in the colour of the first pick's grade.
function Mark(props) {
  return (
    <span class={['grade', 'grade--sm', 'v-' + (props.won ? 'strong' : toneOf(props.grade, props.notHonest))]}>
      <svg class="badge" viewBox="0 0 24 24" aria-hidden="true">
        <circle class="badge__shape" cx="12" cy="12" r="11" />
        <Show when={props.won} fallback={<path class="badge__glyph" stroke-width="2.6" d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" />}>
          <path class="badge__glyph" stroke-width="2.6" d="M7 12.4l3.4 3.4L17 9" />
        </Show>
      </svg>
      <span class="vh">{(props.won ? copy.scene.tick : copy.scene.cross) + ': '}</span>
    </span>
  );
}

// The debrief of a hand-written lesson: one screen, built from the run. What you left the room with, one thing to fix,
// the line to say next time, and one sentence to take away.
export default function SceneDebrief(props) {
  const st = () => store.state();
  const entry = createMemo(() => {
    const runs = st().runs;
    const e = props.route.param ? runs.find((x) => x.id === props.route.param) : runs[runs.length - 1];
    return e && e.scene ? e : null;
  });
  const data = createMemo(() => {
    const e = entry();
    const lesson = e ? sceneByUnit(e.unit) : null;
    return lesson ? debrief(lesson, e.state) : null;
  });
  const d = () => data() || NO_DEBRIEF;
  const today = dayOf(new Date());
  const n = createMemo(() => streak(st().sessions, today));
  const g = createMemo(() => goal(st().sessions, today, st().settings.dailyGoal));
  const [full, setFull] = createSignal(false, { ownedWrite: true });

  const TIER_IDS = ['learn', 'practice', 'pressure'];
  const tier = () => d().tier || 'learn';
  const found = () => (d().ending ? endingsFound(st(), d().unitId).length : 0);
  // What this run did for the lesson's levels: cleared the level it was played at, and opened the next.
  const levelNote = () => {
    if (!data()) return '';
    const cleared = clearsTier(tier(), d().ending, d().won, d().total);
    if (!cleared) return copy.tiers.names[tier()] + ': ' + copy.tiers.goal[tier()];
    const nx = TIER_IDS[TIER_IDS.indexOf(tier()) + 1];
    return copy.tiers.clearedNow(copy.tiers.names[tier()]) + (nx && tierStatus(st(), d().unitId)[nx].open ? ' ' + copy.tiers.unlocked(copy.tiers.names[nx]) : '');
  };
  const mood = () => {
    const e = d().ending;
    if (e) return e.tone === 'great' ? 'cheer' : e.tone === 'good' ? 'best' : e.tone === 'mixed' ? 'fine' : 'costly';
    const c = d().counts;
    if (c.best === 0 || c.notHonest > 0) return 'costly';
    if (c.costly === 0 && c.fine === 0) return 'cheer';
    if (c.costly === 0) return 'best';
    return c.costly === 1 ? 'fine' : 'neutral';
  };
  // The "To fix" row takes the colour of the first pick it points at.
  const fixTone = () => { const r = d().fix ? d().rows.find((x) => x.n === d().fix.n) : null; return r ? toneOf(r.grade, r.notHonest) : 'defensible'; };
  const sayLine = () => (d().fix ? d().fix.say : '');
  const onCard = () => st().pocket.includes(sayLine());
  function pocket() {
    if (onCard() || !sayLine()) return;
    if (!store.addPocket(sayLine())) setFull(store.peek().pocket.length >= POCKET_MAX);
  }
  // The next lesson of the same topic. After the last one, home: the card at the top says what to do next.
  const nx = () => afterUnit(d().unitId);
  const next = () => go(nx().kind === 'lesson' ? paths.briefOf(nx().id) : paths.home);
  const again = () => go(paths.briefOf(d().unitId));

  onSettled(() => { if (!data()) replace(paths.home); });

  return (
    <Shell
      top={<TopBar title={copy.scene.done(d().title)} back={{ label: copy.debrief.back, href: paths.home }} right={<ThemeToggle />} />}
      dockClass="dock__in--two"
      dock={(
        <>
          <span class="dock__hint" />
          <Button kind="quiet" class="dock__second" act="again" onClick={again}>{copy.debrief.again}</Button>
          <Button act="primary" onClick={next}>{nx().kind === 'lesson' ? copy.debrief.nextLesson : copy.debrief.topicDone}</Button>
        </>
      )}
    >
      <div class="page debrief debrief--scene" data-run={entry() ? entry().id : ''}>
        <div class="debrief__top">
          <Coach size={96} mood={mood()} />
          <div class="debrief__result">
            <Show when={d().ending}><p class={['eyebrow', 'ending__tone', 'tone-' + d().ending.tone]}>{copy.endings.tones[d().ending.tone]}</p></Show>
            <h2 class="debrief__headline">{d().headline}</h2>
          </div>
        </div>

        <Show when={d().ending}>
          <div class={['ending', 'tone-' + d().ending.tone]}>
            <p class="ending__text">{d().ending.text}</p>
            <p class="ending__found">{copy.endings.found(found(), d().ending.of)}</p>
          </div>
        </Show>
        <Meters meters={d().meters} />
        <p class="levelnote">{levelNote()}</p>

        <ul class="wins">
          <For each={d().rows}>
            {(r) => (
              <li class={['wins__row', 'wins__row--' + r.state]} data-move={r.n} data-state={r.state}>
                <Show when={r.state !== 'second'} fallback={<span class="wins__second">{copy.scene.secondTry}<span class="vh">: </span></span>}>
                  <Mark won={r.state === 'won'} grade={r.grade} notHonest={r.notHonest} />
                </Show>
                <span class="wins__text">
                  {r.text}
                  <Show when={r.cross}><span class="wins__cross"> · {r.cross}</span></Show>
                </span>
              </li>
            )}
          </For>
        </ul>

        <Show when={d().allWon}><p class="debrief__truth">{d().allWon}</p></Show>

        <Show when={d().fix}>
          <div class={['drow', 'v-' + fixTone()]}>
            <p class="label drow__label">{copy.scene.fix}</p>
            <p class="drow__text drow__text--cap">{copy.scene.fixMove(d().fix.n)}</p>
            <a class="link drow__link" href={entry() ? paths.movesOf(entry().id, d().fix.n) : paths.home}>{copy.scene.seeAgain}</a>
          </div>
          <div class="drow drow--say">
            <p class="label drow__label">{copy.debrief.rehearse}</p>
            <p class="drow__text drow__speech">{sayLine()}</p>
            <button class={['iconbtn', 'sayadd', { 'is-on': onCard() }]} type="button" aria-label={onCard() ? copy.debrief.pocketOn : copy.debrief.pocketAdd} aria-pressed={onCard() ? 'true' : 'false'} onClick={pocket}>
              <Show when={onCard()} fallback={<svg class="icon" viewBox="0 0 24 24" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>}>
                <Icon name="check" />
              </Show>
            </button>
          </div>
          <Show when={full()}><p class="small" role="status">{copy.debrief.pocketFull}</p></Show>
        </Show>

        <div class="drow v-strong">
          <p class="label drow__label">{copy.scene.take}</p>
          <p class="drow__text drow__text--cap">{d().takeaway}</p>
        </div>

        <div class="debrief__foot">
          <p class="debrief__habit"><span>{copy.debrief.streak(n())}</span><span>{copy.debrief.today(g().done, g().goal)}</span></p>
          <a class="link" href={entry() ? paths.movesOf(entry().id) : paths.home}>{copy.debrief.all}</a>
        </div>
      </div>
    </Shell>
  );
}
