import { createMemo, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Icon from '../ui/Icon.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { TopicRing } from '../ui/Habit.jsx';
import { topicList } from '../lessons.js';
import { journeyLocked } from '../journey.js';
import { bossLocked, endingsFound, lessonResult, tierStatus, topicStats } from '../progress.js';
import { DEFAULT_TOPIC } from '../../scenes/topics.js';
import { CUSTOM_TOPIC } from '../../scenes/scenario.js';
import { store } from '../store.js';
import { replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { text } from '../content/loopcopy.js';


// Three stars: one for each level cleared.
export function Stars(props) {
  return (
    <span class="stars" role="img" aria-label={copy.tiers.stars(props.n)}>
      <For each={[0, 1, 2]}>
        {(i) => (
          <svg class={['star', { 'is-on': i < props.n }]} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
          </svg>
        )}
      </For>
    </span>
  );
}

// One topic: its lessons as a path, top to bottom. Each stop shows what the lesson is, how long it takes and how your
// best run went. The first lesson not done yet is marked, and nothing is locked.
export default function Topic(props) {
  // Read when the screen opens, so a scenario uploaded a moment ago is there.
  const TOPICS = topicList();
  const st = () => store.state();
  const topic = createMemo(() => TOPICS.find((t) => t.id === props.route.param) || null);
  const lessons = () => (topic() ? topic().lessons : []);
  const stats = createMemo(() => (topic() ? topicStats(st(), topic()) : { done: 0, of: 0, best: 0, moves: 0, next: null }));
  const result = (l) => lessonResult(st(), l.id);
  const open = (l) => { const r = st().run; return !!r && r.state.unit === l.id; };
  const locked = (l) => (topic() ? bossLocked(st(), topic(), l) || journeyLocked(st(), l.id) : false);

  onSettled(() => { if (!topic()) replace(paths.home); });

  return (
    <Shell noDock top={<TopBar title={topic() ? topic().title : ''} back={{ label: copy.topic.back, href: paths.home }} right={<ThemeToggle />} />}>
      <div class="page topicpage" data-topic={topic() ? topic().id : ''}>
        <div class="topichead">
          <TopicRing done={stats().done} of={stats().of} label={copy.home.topicRing(topic() ? topic().title : '', stats().done, stats().of)} />
          <div class="topichead__text">
            <p class="topichead__blurb">{topic() ? topic().blurb : ''}</p>
            <Show when={stats().done > 0}><p class="small">{copy.home.topicBest(stats().best, stats().moves)}</p></Show>
          </div>
        </div>

        <ol class="course" aria-label={copy.topic.path}>
          <For each={lessons()}>
            {(l) => (
              <li class={['step', { 'is-done': result(l).played, 'is-next': stats().next === l, 'is-locked': locked(l) }]}>
                <a class="step__link" href={paths.briefOf(l.id)} data-unit={l.id}>
                  <span class="step__node" aria-hidden="true">
                    <Show when={result(l).played} fallback={l.n}><Icon name="check" /></Show>
                  </span>
                  <span class="step__card">
                    <span class="step__top">
                      <span class="step__title"><span class="vh">{copy.home.lessonLabel(l.n) + ': '}</span>{l.title}</span>
                      <Show when={result(l).played}><span class="step__done"><Icon name="check" />{copy.home.done}</span></Show>
                      <Show when={!result(l).played && stats().next === l}><span class="step__next">{open(l) ? copy.home.primaryContinue : copy.topic.start}</span></Show>
                    </span>
                    <Show when={l.boss}><span class="step__boss">{copy.boss.tag}</span></Show>
                    <span class="step__skill">{locked(l) ? (l.boss ? copy.boss.locked : copy.journey.locked) : l.skill}</span>
                    <span class="step__foot">
                      <span class="step__meta">{l.scene ? copy.home.sceneMeta(l.moves, l.minutes) : copy.home.lessonMeta(l.moves, l.minutes)}</span>
                      <Show when={l.scene && result(l).played}><Stars n={tierStatus(st(), l.id).stars} /></Show>
                      <Show when={l.endings && result(l).played}><span class="step__result">{copy.endings.found(endingsFound(st(), l.id).length, l.endings)}</span></Show>
                      <Show when={!l.endings && result(l).best}><span class="step__result">{copy.topic.result(result(l).best.best, result(l).best.total)}</span></Show>
                    </span>
                  </span>
                </a>
              </li>
            )}
          </For>
        </ol>

        <Show when={topic() && topic().id === CUSTOM_TOPIC}>
          <div class="stack"><a class="btn btn--quiet" href={paths.custom}>{copy.topic.manage}</a></div>
        </Show>

        <Show when={topic() && topic().id === DEFAULT_TOPIC}>
          <section class="card sheetcard">
            <h2 class="card__title">{text.home.sheetTitle}</h2>
            <p>{text.home.sheetText}</p>
            <div class="stack">
              <a class="btn btn--quiet" href={paths.worksheet}>{text.home.sheetOpen}</a>
            </div>
          </section>
        </Show>
      </div>
    </Shell>
  );
}
