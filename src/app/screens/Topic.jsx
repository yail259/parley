import { createMemo, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Icon from '../ui/Icon.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { TopicRing } from '../ui/Habit.jsx';
import { topicList } from '../lessons.js';
import { lessonResult, topicStats } from '../progress.js';
import { DEFAULT_TOPIC } from '../../scenes/topics.js';
import { CUSTOM_TOPIC } from '../../scenes/scenario.js';
import { store } from '../store.js';
import { replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { text } from '../content/loopcopy.js';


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
              <li class={['step', { 'is-done': result(l).played, 'is-next': stats().next === l }]}>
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
                    <span class="step__skill">{l.skill}</span>
                    <span class="step__foot">
                      <span class="step__meta">{l.scene ? copy.home.sceneMeta(l.moves, l.minutes) : copy.home.lessonMeta(l.moves, l.minutes)}</span>
                      <Show when={result(l).best}><span class="step__result">{copy.topic.result(result(l).best.best, result(l).best.total)}</span></Show>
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
