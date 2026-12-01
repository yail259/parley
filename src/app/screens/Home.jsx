import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Coach from '../ui/Coach.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { GoalRing, TopicRing, Week } from '../ui/Habit.jsx';
import { units } from '../../salary2/index.js';
import { topicList, comingNext } from '../lessons.js';
import { nextUp, topicStats, lessonResult } from '../progress.js';
import { lastSeen, setSeen } from '../seen.js';
import { store } from '../store.js';
import { go } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { text } from '../content/loopcopy.js';
import { dayOf, goal, streak, streakAlive, week } from '../habit.js';
import '../css/custom.css';

const COMING = comingNext();
const UNITS = units();

// Home: one glance answers "what do I do next?". The card at the top is the next lesson, with the one big button.
// Under it: today, the topics, your skills, what is coming. Everything is open from the first visit.
export default function Home() {
  // Read when the screen opens, so a scenario uploaded a moment ago is there.
  const TOPICS = topicList();
  const st = () => store.state();
  const [now, setNow] = createSignal(dayOf(new Date()));
  const n = createMemo(() => streak(st().sessions, now()));
  const alive = createMemo(() => streakAlive(st().sessions, now()));
  const best = () => Math.max(st().bestStreak || 0, n());
  const g = createMemo(() => goal(st().sessions, now(), st().settings.dailyGoal));
  const days = createMemo(() => week(st().sessions, now()));
  const up = createMemo(() => nextUp(st(), TOPICS));
  const stats = createMemo(() => Object.fromEntries(TOPICS.map((t) => [t.id, topicStats(st(), t)])));

  // What home showed last time, to fill from. Read once, when the screen opens.
  const before = lastSeen();
  const was = (id) => (before && before.topics[id]) || null;
  const moved = (id) => { const w = was(id); const s = store.peek(); return !!w && topicStats(s, TOPICS.find((t) => t.id === id)).done > w.done; };
  const goalFresh = !!before && goal(store.peek().sessions, dayOf(new Date()), store.peek().settings.dailyGoal).done > before.goal;

  // The card at the top.
  const kind = () => { const u = up(); return !u ? 'next' : u.kind === 'next' && u.first ? 'start' : u.kind; };
  const heroTitle = () => { const u = up(); if (!u) return ''; if (u.lesson) return u.lesson.title; const old = UNITS.find((x) => x.id === u.unit); return old ? old.title : ''; };
  const heroWhere = () => { const u = up(); return u && u.lesson && u.topic ? copy.home.heroLesson(u.topic.title, u.lesson.n) : ''; };
  const heroMeta = () => { const l = up() && up().lesson; return l ? (l.scene ? copy.home.sceneMeta(l.moves, l.minutes) : copy.home.lessonMeta(l.moves, l.minutes)) : ''; };
  const heroText = () => {
    const u = up();
    if (!u || !u.lesson) return '';
    if (u.kind !== 'replay') return u.lesson.skill;
    const r = lessonResult(st(), u.lesson.id);
    return r.best ? copy.home.heroReplay(r.best.best, r.best.total) : u.lesson.skill;
  };
  function primary() {
    const u = nextUp(store.peek(), TOPICS);
    if (!u) return;
    go(u.kind === 'resume' ? paths.room : paths.briefOf(u.unit));
  }

  onSettled(() => {
    // The best streak is only ever raised. The same call twice changes nothing.
    const s = store.peek();
    const today = dayOf(new Date());
    const cur = streak(s.sessions, today);
    if (cur > (s.bestStreak || 0)) store.update((d) => { d.bestStreak = cur; });
    // Remember what this visit showed, so the next one can fill from it.
    const seen = { goal: goal(s.sessions, today, s.settings.dailyGoal).done, topics: {} };
    for (const t of TOPICS) { const x = topicStats(s, t); seen.topics[t.id] = { done: x.done, ratio: x.ratio }; }
    setSeen(seen);
    // A tab left open overnight shows the right day when you come back to it.
    const tick = () => { if (!document.hidden) setNow(dayOf(new Date())); };
    document.addEventListener('visibilitychange', tick);
    return () => document.removeEventListener('visibilitychange', tick);
  });

  return (
    <Shell
      noDock
      top={(
        <TopBar
          title={<span class="brand"><Coach size={36} mood="neutral" /><span class="brand__name">{copy.app.name}</span></span>}
          right={(
            <>
              <p class={['streakchip', { 'is-lit': n() > 0 }]} data-streak={n()}>
                <Icon name="spark" />
                <span aria-hidden="true">{n()}</span>
                <span class="vh">{n() > 0 ? copy.home.streakChip(n()) : copy.home.streakNone}</span>
              </p>
              <ThemeToggle />
              <a class="iconbtn" href={paths.settings} aria-label={text.home.settings}>
                {/* sliders, so it cannot be mistaken for the sun of the theme switch beside it */}
                <svg class="icon" viewBox="0 0 24 24" stroke-width="2.2" aria-hidden="true">
                  <path d="M4 7h9M18 7h2M4 17h2M11 17h9" />
                  <circle cx="15.5" cy="7" r="2.5" />
                  <circle cx="8.5" cy="17" r="2.5" />
                </svg>
              </a>
            </>
          )}
        />
      )}
    >
      <div class="page home">
        <p class="home__lead">{copy.home.lead}</p>
        <Show when={!store.persistent()}><p class="persist" role="status">{copy.start.notSaving}</p></Show>

        <Show when={up()}>
          <section class="nextcard" data-kind={up().kind} data-unit={up().unit} aria-label={copy.home.hero[kind()]}>
            <div class="nextcard__text">
              <p class="eyebrow nextcard__eyebrow">{copy.home.hero[kind()]}</p>
              <h2 class="nextcard__title">{heroTitle()}</h2>
              <Show when={heroWhere()}><p class="nextcard__where">{heroWhere()}</p></Show>
              <Show when={heroText()}><p class="nextcard__skill">{heroText()}</p></Show>
              <Show when={heroMeta()}><p class="nextcard__meta">{heroMeta()}</p></Show>
            </div>
            <div class="nextcard__face"><Coach size={96} mood={g().met ? 'cheer' : 'best'} /></div>
            <div class="nextcard__go">
              <Button act="primary" onClick={primary}>{copy.home.heroGo[kind()]}</Button>
            </div>
          </section>
        </Show>

        <section class="card today" aria-label={text.home.todayTitle}>
          <div class="today__goal">
            <GoalRing ratio={g().ratio} met={g().met} done={g().done} fresh={goalFresh} />
            <div class="today__text">
              <p class="today__goaltext">{g().met && g().done === g().goal ? text.habit.met : text.habit.today(g().done, g().goal)}</p>
              <p class="small today__streak" data-streak={n()}>
                {n() > 0 ? text.habit.streak(n()) : text.habit.none}
                <Show when={n() === 0}>{'. ' + text.habit.noneHint}</Show>
                <Show when={n() > 0 && best() > n()}>{'. ' + text.habit.best(best())}</Show>
                <Show when={alive()}>{'. ' + text.habit.keep}</Show>
              </p>
            </div>
          </div>
          <Week days={days()} label={text.habit.week(days().filter((d) => d.done).length)} />
        </section>

        <a class="drillcard homepractice" href={paths.practice}>
          <span class="drillcard__title">{copy.practice.homeLink}</span>
          <span class="drillcard__text">{copy.practice.lead}</span>
        </a>

        <section class="topicsec" aria-labelledby="topics-title">
          <h2 class="sechead" id="topics-title">{copy.home.topics}</h2>
          <ul class="topics">
            <For each={TOPICS}>
              {(t) => {
                const s = () => stats()[t.id];
                return (
                  <li>
                    <a class={['topiccard', { 'is-done': s().done === s().of }]} href={paths.topicOf(t.id)} data-topic={t.id}>
                      <span class="topiccard__head">
                        <span class="topiccard__title">{t.title}</span>
                        <TopicRing done={s().done} of={s().of} from={was(t.id) ? was(t.id).ratio : undefined} fresh={moved(t.id)} label={copy.home.topicRing(t.title, s().done, s().of)} />
                      </span>
                      <span class="topiccard__blurb">{t.blurb}</span>
                      <span class="topiccard__best">{s().done > 0 ? copy.home.topicBest(s().best, s().moves) : copy.home.topicNew}</span>
                    </a>
                  </li>
                );
              }}
            </For>
            <li>
              <a class="topiccard topiccard--add" href={paths.custom} data-topic="add">
                <span class="topiccard__title">{copy.home.ownTitle}</span>
                <span class="topiccard__blurb">{copy.home.ownBlurb}</span>
              </a>
            </li>
          </ul>
        </section>

        <Show when={COMING.length}>
          <section class="coming" aria-labelledby="coming-title">
            <h2 class="label" id="coming-title">{copy.home.coming}</h2>
            <ul class="coming__list">
              <For each={COMING}>{(c) => <li>{c}</li>}</For>
            </ul>
          </section>
        </Show>

        <footer class="homefoot">
          <p class="small"><a class="link link--small" href={paths.methods}>{copy.home.methods}</a></p>
          <p class="small">{copy.home.about}</p>
        </footer>
      </div>
    </Shell>
  );
}
