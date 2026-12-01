import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Coach from '../ui/Coach.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { GoalRing } from '../ui/Habit.jsx';
import { topicList } from '../lessons.js';
import { topicStats, suggestedTier } from '../progress.js';
import { journey } from '../journey.js';
import { dueKeys } from '../practice.js';
import { Stars } from './Topic.jsx';
import { lastSeen, setSeen } from '../seen.js';
import { store } from '../store.js';
import { go } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { text } from '../content/loopcopy.js';
import { dayOf, goal, streak } from '../habit.js';
import '../css/custom.css';


// Home: one glance answers "what do I do next?". The card at the top is the next lesson, with the one big button.
// Under it: today, the topics, your skills, what is coming. Everything is open from the first visit.
export default function Home() {
  // Read when the screen opens, so a scenario uploaded a moment ago is there.
  const TOPICS = topicList();
  const st = () => store.state();
  const [now, setNow] = createSignal(dayOf(new Date()));
  const n = createMemo(() => streak(st().sessions, now()));
  const best = () => Math.max(st().bestStreak || 0, n());
  const g = createMemo(() => goal(st().sessions, now(), st().settings.dailyGoal));
  const stats = createMemo(() => Object.fromEntries(TOPICS.map((t) => [t.id, topicStats(st(), t)])));

  // What home showed last time, to fill from. Read once, when the screen opens.
  const before = lastSeen();
  const goalFresh = !!before && goal(store.peek().sessions, dayOf(new Date()), store.peek().settings.dailyGoal).done > before.goal;

  const jr = createMemo(() => journey(st()));
  const due = createMemo(() => dueKeys(st(), now()).length);
  // The one big card: carry on with an open run, else the next lesson on the path, else the next level of a lesson
  // that has one left, else a drill.
  const hero = createMemo(() => {
    const s = st();
    if (s.run && s.run.state) {
      const nd = jr().chapters.flatMap((c) => c.nodes).find((x) => x.unit === s.run.state.unit);
      return { unit: s.run.state.unit, eyebrow: copy.home.hero.resume, title: nd ? nd.title : '', text: '', go: copy.home.heroGo.resume, href: paths.room };
    }
    const cur = jr().current;
    if (cur) return { unit: cur.unit, eyebrow: jr().stars ? copy.home.hero.next : copy.home.hero.start, title: cur.title, text: cur.card, lesson: cur, go: copy.home.heroGo.next, href: paths.briefOf(cur.unit) };
    const up = jr().chapters.flatMap((c) => c.nodes).find((x) => !x.locked && x.stars < 3);
    if (up) { const t = suggestedTier(s, up.unit); return { unit: up.unit, eyebrow: copy.journey.levelUp(copy.tiers.names[t]), title: up.title, text: copy.tiers.blurbs[t], go: copy.journey.play(copy.tiers.names[t]), href: paths.briefOf(up.unit) }; }
    return { unit: '', eyebrow: copy.practice.title, title: copy.practice.kinds.quick.title, text: copy.practice.kinds.quick.text, go: copy.practice.start, href: paths.drillOf('quick') };
  });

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
        <Show when={!store.persistent()}><p class="persist" role="status">{copy.start.notSaving}</p></Show>

        <section class="rank" aria-label={copy.journey.rankLabel}>
          <div class="rank__badge" aria-hidden="true">{jr().rank.level}</div>
          <div class="rank__text">
            <p class="eyebrow">{copy.journey.rank(jr().rank.level)}</p>
            <h2 class="rank__name">{jr().rank.name}</h2>
            <div class="rank__bar" role="progressbar" aria-label={copy.journey.toNext} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(jr().rank.ratio * 100)}>
              <span class="rank__fill" style={{ width: Math.round(jr().rank.ratio * 100) + '%' }} />
            </div>
            <p class="rank__meta">
              <span>{copy.journey.stars(jr().stars, jr().maxStars)}</span>
              <span>{copy.journey.endings(jr().endings, jr().maxEndings)}</span>
              <Show when={jr().rank.next !== null}><span>{copy.journey.next(jr().rank.next - jr().stars, jr().rank.nextName)}</span></Show>
            </p>
          </div>
        </section>

        <Show when={hero()}>
          <section class="nextcard" data-unit={hero().unit} aria-label={hero().eyebrow}>
            <div class="nextcard__text">
              <p class="eyebrow nextcard__eyebrow">{hero().eyebrow}</p>
              <h2 class="nextcard__title">{hero().title}</h2>
              <Show when={hero().text}><p class="nextcard__skill">{hero().text}</p></Show>
              <Show when={hero().lesson} keyed>{(l) => <p class="nextcard__meta">{copy.home.sceneMeta(l.moves, l.minutes)}</p>}</Show>
            </div>
            <div class="nextcard__go">
              <Button act="primary" onClick={() => go(hero().href)}>{hero().go}</Button>
            </div>
          </section>
        </Show>

        <div class="homerow">
          <a class="minicard" href={paths.practice}>
            <span class="minicard__title">{copy.practice.homeLink}<Show when={due() > 0}><span class="due">{copy.practice.due(due())}</span></Show></span>
            <span class="minicard__text">{due() > 0 ? copy.journey.reviewDue : copy.journey.drills}</span>
          </a>
          <div class="minicard minicard--today">
            <GoalRing ratio={g().ratio} met={g().met} done={g().done} fresh={goalFresh} />
            <span class="minicard__text">
              {g().met && g().done === g().goal ? text.habit.met : text.habit.today(g().done, g().goal)}
              <br />{n() > 0 ? text.habit.streak(n()) : text.habit.none}<Show when={n() > 0 && best() > n()}>{'. ' + text.habit.best(best())}</Show>
            </span>
          </div>
        </div>

        <section class="journey" aria-labelledby="journey-title">
          <h2 class="sechead" id="journey-title">{copy.journey.title}</h2>
          <For each={jr().chapters}>
            {(c, ci) => (
              <section class={['chapter', { 'is-locked': !c.open }]} data-chapter={c.id}>
                <header class="chapter__head">
                  <p class="eyebrow">{copy.journey.chapter(ci() + 1)}</p>
                  <h3 class="chapter__title">{c.title}</h3>
                  <p class="chapter__blurb">{c.blurb}</p>
                  <p class="chapter__count">{copy.journey.done(c.done, c.nodes.length)}</p>
                </header>
                <ol class="trail">
                  <For each={c.nodes}>
                    {(nd, k) => (
                      <li class={['node', { 'is-boss': nd.boss, 'is-locked': nd.locked, 'is-current': nd.current, 'is-played': nd.played }]} style={{ '--k': k() }}>
                        <a class="node__link" href={nd.locked ? undefined : paths.briefOf(nd.unit)} aria-disabled={nd.locked ? 'true' : undefined} data-unit={nd.unit}>
                          <span class="node__dot" aria-hidden="true">
                            <Show when={nd.locked} fallback={<Show when={nd.boss} fallback={<Show when={nd.played} fallback={k() + 1}><Icon name="check" /></Show>}>★</Show>}>
                              <svg viewBox="0 0 24 24" class="node__lock"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" /></svg>
                            </Show>
                          </span>
                          <span class="node__body">
                            <Show when={nd.boss || nd.current}>
                              <span class="node__tags">
                                      <Show when={nd.boss}><span class="step__boss">{copy.boss.tag}</span></Show>
                              </span>
                            </Show>
                            <span class="node__title">{nd.title}</span>
                            <span class="node__meta">
                              <Show when={nd.played} fallback={<span>{nd.locked ? copy.journey.lockedShort : nd.card}</span>}>
                                <Stars n={nd.stars} />
                                <Show when={nd.of}><span>{copy.endings.found(nd.endings, nd.of)}</span></Show>
                              </Show>
                            </span>
                          </span>
                        </a>
                      </li>
                    )}
                  </For>
                </ol>
              </section>
            )}
          </For>
        </section>

        <section class="topicsec" aria-labelledby="topics-title">
          <h2 class="sechead" id="topics-title">{copy.journey.byTopic}</h2>
          <ul class="topicchips">
            <For each={TOPICS}>
              {(t) => (
                <li>
                  <a class="topicchip" href={paths.topicOf(t.id)} data-topic={t.id}>
                    <span>{t.title}</span>
                    <span class="topicchip__count">{stats()[t.id].done + '/' + stats()[t.id].of}</span>
                  </a>
                </li>
              )}
            </For>
            <li><a class="topicchip topicchip--add" href={paths.custom} data-topic="add">{copy.home.ownTitle}</a></li>
          </ul>
        </section>

        <footer class="homefoot">
          <p class="small"><a class="link link--small" href={paths.methods}>{copy.home.methods}</a></p>
          <p class="small">{copy.home.about}</p>
        </footer>
      </div>
    </Shell>
  );
}
