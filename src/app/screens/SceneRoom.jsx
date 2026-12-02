import { createEffect, createMemo, createSignal, For, onCleanup, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import Button from '../ui/Button.jsx';
import Progress from '../ui/Progress.jsx';
import Grade, { toneOf } from '../ui/Grade.jsx';
import Coach from '../ui/Coach.jsx';
import Icon from '../ui/Icon.jsx';
import Dialog from '../ui/Dialog.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { BriefText } from './Brief.jsx';
import { GRADE_LABEL } from '../../salary2/index.js';
import { coach as coachOf, rows as rowsOf, view, SAY_PROMPT, SAY_ALOUD, PICK_PROMPT, PRESSURE_SECONDS } from '../../scenes/engine.js';
import { sceneByUnit } from '../../scenes/index.js';
import { speakerInfo } from '../../scenes/topics.js';
import { sceneBrief } from '../lessons.js';
import { store } from '../store.js';
import { go, replace } from '../router.js';
import { paths } from '../routes.js';
import { announceLine } from '../voice.js';
import { copy } from '../copy.js';
import { gradeLine } from '../coach.js';

// The room for a hand-written lesson (src/scenes). It is the room of the generated lessons with one more step: before
// the options show, you say your own line out loud. The frame, the bubbles, the reply cards, the coach sheet and the way
// the conversation comes to rest are the same as in Room.jsx.
const KEYS = 'ABCD';
const GAP = 8;        // air above the row the conversation rests on, in px (the --rest-gap token)
const LOCK_MS = 400;  // a second activation inside this window is ignored
const READ_MS = 850;  // after Confirm, the next button waits this long: a stray second tap must not dismiss the coach unread
const GLIDE_MS = 240; // the same as --t-sheet, so the page and the sheet move as one

const NO_VIEW = { runId: '', title: '', n: 0, of: 0, step: '', settled: 0, scene: null, grey: null, speaker: '', text: '', options: [], tried: null, retrying: false };
const NO_COACH = { n: 0, grade: 'best', notHonest: false, fx: [], quiet: false, timedOut: false, approach: { name: '', kind: 'skill' }, note: '', others: [], canRetry: false, secondTry: false, final: true, wins: '', won: null, last: false };

const sameRun = (a, b) => (!a && !b) || (!!a && !!b && a.id === b.id && a.at === b.at && a.step === b.step && JSON.stringify(a.picks) === JSON.stringify(b.picks) && JSON.stringify(a.path) === JSON.stringify(b.path));

// The meters of a branching lesson, as chips: their value now.
export function Meters(props) {
  return (
    <Show when={props.meters && props.meters.length}>
      <ul class="meters" aria-label={copy.scene.meters}>
        <For each={props.meters}>
          {(m) => (
            <li class={['meter', { 'is-up': m.value > 0, 'is-down': m.value < 0 }]}>
              <span>{m.label}</span>
              <span class="meter__value">{m.value > 0 ? '+' + m.value : String(m.value)}</span>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}
const fxText = (f) => f.label + ' ' + (f.delta > 0 ? '+' + f.delta : String(f.delta));

function Line(props) {
  const who = () => speakerInfo(props.lesson, props.speaker);
  const role = () => who().role;
  return (
    <article class={['msg', 'msg--them', { 'msg--reply': !!props.reply }]}>
      <span class={['avatar', 'avatar--t' + who().tone]} aria-hidden="true">{who().initial}</span>
      <p class="msg__who">
        {props.speaker}<Show when={role()}> <span class="msg__role">· {role()}</span></Show>
      </p>
      <div class="bubble">
        <p>{props.text}</p>
      </div>
    </article>
  );
}

export default function SceneRoom(props) {
  const run = () => { const r = store.state().run; return r && r.scene ? r : null; };
  const rs = createMemo(() => (run() ? run().state : null), { equals: sameRun });
  const lesson = createMemo(() => (rs() ? sceneByUnit(rs().unit) : null));
  const step = () => (rs() ? rs().step : null);
  // The two halves of a move: you are answering her (say it, then pick), or the coach is up (held, or final).
  const phase = () => (step() === 'say' || step() === 'pick' ? 'pick' : step() === 'hold' || step() === 'final' ? 'coach' : null);
  const selected = () => (run() ? run().selected : null);
  const live = createMemo(() => (rs() && lesson() ? view(lesson(), rs()) : null));
  const vw = () => live() || NO_VIEW;
  const tier = () => (rs() && rs().tier) || 'learn';
  const quiet = () => tier() !== 'learn';
  const showMeters = () => tier() !== 'pressure';

  // ---------- the clock (pressure) ----------
  // It runs from the moment her line is on screen until you confirm. It is kept in memory only: a reload starts it again.
  const [left, setLeft] = createSignal(PRESSURE_SECONDS, { ownedWrite: true });
  let clockFor = '';
  let clockEnd = 0;
  let clockTimer = 0;
  const clockKey = () => (rs() && tier() === 'pressure' && (step() === 'say' || step() === 'pick') ? rs().id + ':' + rs().path.length : '');
  function stopClock() { clearInterval(clockTimer); clockTimer = 0; }
  createEffect(
    () => clockKey(),
    (k) => {
      if (!k) { stopClock(); clockFor = ''; return; }
      if (k === clockFor) return;
      clockFor = k;
      clockEnd = performance.now() + PRESSURE_SECONDS * 1000;
      setLeft(PRESSURE_SECONDS);
      stopClock();
      clockTimer = setInterval(() => {
        const s = Math.max(0, Math.ceil((clockEnd - performance.now()) / 1000));
        setLeft(s);
        if (s <= 0) { stopClock(); frozen(); }
      }, 250);
    },
  );
  onCleanup(stopClock);

  // Earlier moves keep their identity across moves, so their bubbles are never rebuilt. A move that was taken back
  // drops its row; the pick that replaces it gets a new one.
  let cache = { id: null, keys: [], rows: [] };
  const rows = createMemo(() => {
    const r = rs();
    if (!r || !lesson()) return [];
    const t = rowsOf(lesson(), r);
    if (cache.id !== r.id) cache = { id: r.id, keys: [], rows: [] };
    const keyOf = (x) => x.n + ':' + x.you.id + ':' + (x.secondTry ? 2 : 1);
    let keep = 0;
    while (keep < cache.rows.length && keep < t.length && cache.keys[keep] === keyOf(t[keep])) keep += 1;
    cache.rows.length = keep; cache.keys.length = keep;
    for (let i = keep; i < t.length; i++) { cache.rows.push(t[i]); cache.keys.push(keyOf(t[i])); }
    return cache.rows.slice();
  });
  const lastRow = () => rows()[rows().length - 1] || null;
  const coach = createMemo(() => (phase() === 'coach' && rs() && lesson() ? coachOf(lesson(), rs()) : null));
  const c = () => coach() || NO_COACH;
  const options = createMemo(() => (vw().options.map((o, i) => ({ ...o, key: KEYS[i] }))));
  const last = () => c().last;
  // A move that was not Best can be tried again until Best is found. Until it is kept (or taken back), the sheet says nothing about the other options.
  const full = () => c().final;
  const key = createMemo(() => (rs() ? rs().id + ':' + rs().at + ':' + rs().step + ':' + (vw().retrying ? 'again' : '') : ''));
  // Live: the grade shown is the coach's grade of your own words.
  const shownGrade = () => (c().ai ? c().ai.grade : c().grade);
  const tone = () => (coach() && !c().quiet ? toneOf(shownGrade(), c().ai ? false : c().notHonest) : null);
  const isLive = () => tier() === 'live';
  const [draft, setDraft] = createSignal('', { ownedWrite: true });
  const [sending, setSending] = createSignal(false, { ownedWrite: true });
  const [liveErr, setLiveErr] = createSignal('', { ownedWrite: true });
  const [coachLeft, setCoachLeft] = createSignal(null, { ownedWrite: true });
  const settledNow = () => vw().settled;
  // Learn: the reply cards stay where you read them and take their grades there. The sheet then holds one note.
  const cards = createMemo(() => (c().cards || []).map((o, i) => ({ ...o, key: KEYS[i] })));
  const inPlace = () => !!coach() && !c().quiet && !c().timedOut && cards().length > 0;

  const [fresh, setFresh] = createSignal(false, { ownedWrite: true });   // the coach sheet was reached by playing, so it may rise
  const [say, setSay] = createSignal('', { ownedWrite: true });
  const briefOpen = () => props.route.sub === 'brief';
  const briefData = createMemo(() => (briefOpen() && rs() ? sceneBrief(rs().unit) : null));

  let shell, scroller, tail, primary, sheet;
  let raf = 0;
  let lockUntil = 0;
  let heldTop = null;   // where the conversation was just before a move changed the page
  let openedHere = false;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- where the conversation rests (as in Room.jsx) ----------
  const offsetIn = (el) => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;

  function fitSheet() {
    if (!shell) return 0;
    if (!sheet || !sheet.isConnected) { shell.style.setProperty('--sheet-h', '0px'); return 0; }
    const h = sheet.offsetHeight;
    shell.style.setProperty('--sheet-h', h + 'px');
    return h;
  }

  function restTarget(sheetH) {
    tail.style.height = '0px';
    const visible = scroller.clientHeight - sheetH;
    const end = offsetIn(tail);
    if (end + GAP <= visible) return { to: 0, need: 0 };   // everything fits: do not move
    let target = 0;
    if (phase() === 'coach') {
      // Her reply starts at the top of what is still visible above the sheet. If your line fits above it, that shows too.
      const graded = scroller.querySelector('.turn--last .graded');
      const you = graded || scroller.querySelector('.turn--last .msg--you');
      const reply = scroller.querySelector('.turn--last .msg--reply');
      if (!you) return { to: 0, need: 0 };
      const youTop = offsetIn(you);
      const replyTop = reply ? offsetIn(reply) : youTop;
      // The graded cards rest with her reply at the bottom edge, so as many cards as fit stay in view above it.
      if (graded && reply && end - youTop + GAP > visible && end - replyTop + GAP <= visible) target = end - visible + GAP;
      else if (end - youTop + GAP <= visible || !reply) target = youTop - GAP;
      else if (end - replyTop + GAP <= visible) target = replyTop - GAP;
      else target = end - visible + GAP;
    } else {
      // What she said last is the thing you are answering: the top of this turn.
      const now = scroller.querySelector('.turn--now');
      if (!now) return { to: 0, need: 0 };
      target = offsetIn(now) - GAP;
      // If the options do not all fit under that, the grey lines scroll off first: a reply is a choice, and her words are what you answer.
      const bubble = now.querySelector('.msg--them');
      if (bubble && end - target + GAP > visible) target = offsetIn(bubble) - GAP;
      const lastChoice = [...now.querySelectorAll('.choice')].pop();
      const over = lastChoice ? offsetIn(lastChoice) + lastChoice.offsetHeight + 2 - (target + visible) : 0;
      if (over > 0 && over <= 24) target += over;
    }
    // Never further than the end of the conversation: what was said before stays in view above, and no blank space
    // opens under the last line.
    target = Math.min(target, end + GAP - visible);
    target = Math.max(0, Math.round(target));
    const need =Math.max(0, Math.ceil(target + scroller.clientHeight - scroller.scrollHeight));
    return { to: target, need };
  }

  function glide(to, animate, done) {
    cancelAnimationFrame(raf);
    const from = scroller.scrollTop;
    if (!animate || calm() || Math.abs(to - from) < 1) { scroller.scrollTop = to; done(); return; }
    const t0 = performance.now();
    const stepTo = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / GLIDE_MS));
      scroller.scrollTop = from + (to - from) * (1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(stepTo);
      else done();
    };
    raf = requestAnimationFrame(stepTo);
  }

  function settle(animate) {
    if (!scroller || !tail) return;
    const at = heldTop === null ? scroller.scrollTop : heldTop;
    heldTop = null;
    const h = fitSheet();
    const { to, need } = restTarget(h);
    const hold = Math.max(need, Math.ceil(at + scroller.clientHeight - scroller.scrollHeight));
    tail.style.height = hold + 'px';
    scroller.scrollTop = at;
    glide(to, animate, () => { if (hold !== need) tail.style.height = need + 'px'; });
  }

  function showPicked() {
    if (scroller && step() === 'pick' && selected()) reveal(scroller.querySelector('.choice input:checked'));
  }

  // A reply card is never left under the top bar or the dock when it is picked or focused.
  function reveal(input) {
    const card = input && input.nextElementSibling;
    if (card) card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  createEffect(
    () => key(),
    (k, prev) => {
      if (!k) return;
      const first = prev === undefined;
      settle(!first);
      if (sheet && sheet.isConnected) sheet.scrollTop = 0;
      if (first) showPicked();
      if (step() === 'say' && store.takeOpening() && vw().text) announceLine({ lineId: vw().runId + ':' + vw().n, speaker: vw().speaker, text: vw().text, runId: vw().runId });
      if (step() === 'pick' && !first) {
        const input = scroller.querySelector('.choice input:not(:disabled)');
        if (input) input.focus({ preventScroll: true });
      }
    },
  );

  // The run can end somewhere else: another tab pressed Finish, or reset everything. This screen then has nothing to show.
  createEffect(
    () => !!run(),
    (has, had) => { if (had && !has) { const s = store.peek(); replace(s.runs.length ? paths.debrief : paths.home); } },
  );

  // ---------- acting ----------
  function doConfirm() {
    if (scroller) heldTop = scroller.scrollTop;
    const events = store.confirm();
    if (!events) { heldTop = null; return; }
    setFresh(true);
    const cz = events.find((e) => e.type === 'coach');
    if (cz) setSay(cz.quiet ? copy.scene.quiet : copy.room.live(GRADE_LABEL[cz.grade], cz.approach.name));
    const row = lesson() ? rowsOf(lesson(), store.peek().run.state).pop() : null;
    if (row) announceLine({ lineId: row.n + ':' + row.you.id, speaker: row.speaker, text: row.reply, runId: store.peek().run.state.id });
    if (primary) primary.focus({ preventScroll: true, focusVisible: false });
  }

  // The clock ran out: the weakest line comes out, and the move is final.
  function frozen() {
    if (scroller) heldTop = scroller.scrollTop;
    const events = store.timeout();
    if (!events) { heldTop = null; return; }
    setFresh(true);
    setSay(copy.scene.froze);
    const row = lesson() ? rowsOf(lesson(), store.peek().run.state).pop() : null;
    if (row) announceLine({ lineId: row.n + ':' + row.you.id, speaker: row.speaker, text: row.reply, runId: store.peek().run.state.id });
    if (primary) primary.focus({ preventScroll: true, focusVisible: false });
  }

  // Live: send your own words to the coach. The scene follows the option it finds closest.
  async function sendOwn() {
    const words = draft().trim();
    const r = store.peek().run;
    if (!words || sending() || !r || !r.scene || r.state.step !== 'say') return;
    setSending(true);
    setLiveErr('');
    const res = await gradeLine(store.peek().settings.coachCode, lesson(), r.state, words);
    setSending(false);
    if (res.error) { setLiveErr(res.error); return; }
    if (Number.isFinite(res.left)) setCoachLeft(res.left);
    if (scroller) heldTop = scroller.scrollTop;
    const events = store.sayOwn(res.closest, words, res);
    if (!events) { heldTop = null; return; }
    setDraft('');
    setFresh(true);
    setSay(copy.room.live(GRADE_LABEL[res.grade], ''));
    const row = lesson() ? rowsOf(lesson(), store.peek().run.state).pop() : null;
    if (row) announceLine({ lineId: row.n + ':' + row.you.id, speaker: row.speaker, text: row.reply, runId: store.peek().run.state.id });
    if (primary) primary.focus({ preventScroll: true, focusVisible: false });
  }

  function doNext() {
    setFresh(false);
    setSay('');
    if (scroller) heldTop = scroller.scrollTop;
    const where = store.next(new Date());
    if (where !== 'room') heldTop = null;
    if (where === 'debrief') go(paths.debrief);
  }

  // One button, four jobs, one at a time. A double click or a held Enter does one of them, once.
  function act(e) {
    if (e && e.detail > 1) return;
    const now = performance.now();
    if (now < lockUntil) return;
    const r = store.peek().run;
    if (!r || !r.scene) return;
    const s = r.state.step;
    if (s === 'say' && r.state.tier === 'live') {
      lockUntil = now + LOCK_MS;
      sendOwn();
    } else if (s === 'say') {
      lockUntil = now + LOCK_MS;
      if (scroller) heldTop = scroller.scrollTop;
      if (!store.showOptions()) heldTop = null;
    } else if (s === 'pick') {
      if (!r.selected) return;
      lockUntil = now + READ_MS;
      doConfirm();
    } else if (s === 'hold') {
      // Keep the weaker move: the rest of the coach's sheet opens, and the second try is given up.
      lockUntil = now + READ_MS;
      if (scroller) heldTop = scroller.scrollTop;
      if (!store.keep()) heldTop = null;
    } else if (s === 'final') {
      lockUntil = now + LOCK_MS;
      doNext();
    }
  }

  // Try the move again: the same options in the same order, the tried one marked. The first pick still counts.
  function doRetry(e) {
    if (e && e.detail > 1) return;
    const now = performance.now();
    if (now < lockUntil) return;
    const r = store.peek().run;
    if (!r || !r.scene || r.state.step !== 'hold') return;
    lockUntil = now + LOCK_MS;
    setFresh(false);
    setSay('');
    if (scroller) heldTop = scroller.scrollTop;
    if (!store.retry()) heldTop = null;
  }

  function pick(id, input) {
    store.select(id);
    if (input) queueMicrotask(() => reveal(input));
  }

  function onKey(e) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    // Typing your own line (live): keys belong to the text box.
    if (e.target && e.target.closest && e.target.closest('textarea, input[type="text"]')) return;
    const r = store.peek().run;
    if (!r || !r.scene) return;
    const i = e.key.length === 1 ? KEYS.toLowerCase().indexOf(e.key.toLowerCase()) : -1;
    const opts = options();
    if (r.state.step === 'pick' && i >= 0 && i < opts.length) {
      if (opts[i].tried) return;
      const input = scroller.querySelectorAll('.choice input')[i];
      if (input) { input.focus({ preventScroll: true }); pick(opts[i].id, input); }
    } else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button, a'))) {
      e.preventDefault();
      act();
    }
  }

  function onKeyUp(e) {
    if (e.key !== 'Tab') return;
    const a = document.activeElement;
    if (a && a.matches && a.matches('.choice input')) reveal(a);
  }

  function openBrief() {
    openedHere = true;
    go(paths.roomBrief);
  }
  function closeBrief() {
    if (openedHere) { openedHere = false; history.back(); } else replace(paths.room);
  }

  onSettled(() => {
    const s = store.peek();
    if (!s.run) { replace(s.runs.length ? paths.debrief : paths.home); return; }
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onKeyUp);
    const onResize = () => settle(false);
    window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { settle(false); showPicked(); });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
    };
  });

  const top = (
    <div class="top__in top__in--room">
      <a class="iconbtn top__leave" href={paths.home} aria-label={copy.room.leave}>
        <Icon name="close" />
      </a>
      <h1 class="vh" tabindex="-1">{vw().title || copy.room.h1}</h1>
      <p class="chip top__stage">
        <span class="chip__main"><span>{vw().title}</span><Show when={quiet()}> <span class="tierchip">· {copy.tiers.names[tier()]}</span></Show></span>
      </p>
      <Progress value={vw().of ? settledNow() / vw().of : 0} label={copy.room.progress} />
      <span class="top__count">{copy.room.move(vw().n, vw().of)}</span>
      <button class="quiet top__brief" type="button" aria-label={copy.room.briefLabel} onClick={openBrief}>
        <Icon name="brief" />
        <span class="quiet__text">{copy.room.brief}</span>
      </button>
      <ThemeToggle />
    </div>
  );



  const quietSheet = (
    <section class={['coach', 'v-neutral', { 'is-rising': fresh() }]} role="region" aria-label={copy.room.coach} ref={sheet} data-final="yes">
      <div class="coach__in">
        <div class="coach__main">
          <div class="coach__head">
            <Coach size={32} mood="neutral" />
            <p class="coach__name">{copy.coach.name}</p>
          </div>
          <p class="coach__note">{c().timedOut ? copy.scene.froze : copy.scene.quiet}</p>
          <Show when={tier() === 'practice' && c().fx.length}>
            <ul class="fxlist"><For each={c().fx}>{(f) => <li class={['fx', f.delta > 0 ? 'is-up' : 'is-down']}>{fxText(f)}</li>}</For></ul>
          </Show>
        </div>
      </div>
    </section>
  );

  const sheetNode = (
    <Show when={coach() && !c().quiet} fallback={<Show when={coach()}>{quietSheet}</Show>}>
      <section class={['coach', 'v-' + tone(), { 'is-rising': fresh() }]} role="region" aria-label={copy.room.coach} ref={sheet} data-grade={c().grade} data-final={full() ? 'yes' : 'no'}>
        <div class="coach__in">
          <div class="coach__main">
            <div class="coach__head">
              <Coach size={32} mood={c().grade} />
              <p class="coach__name vh">{copy.coach.name}</p>
              <p class="coach__chips">
                <Grade grade={shownGrade()} chip pop={fresh()} />
                <Show when={c().notHonest && !c().ai}><Grade flag chip /></Show>
                <Show when={c().secondTry}><span class="coach__tag">{copy.room.secondTry}</span></Show>
              </p>
              <Show when={c().fx && c().fx.length}>
                <ul class="fxlist"><For each={c().fx}>{(f) => <li class={['fx', f.delta > 0 ? 'is-up' : 'is-down']}>{fxText(f)}</li>}</For></ul>
              </Show>
            </div>
            <h2 class="coach__move coach__move--lead">
              <span class={c().ai ? 'coach__movelabel' : 'vh'}>{c().ai ? copy.aicoach.closest : copy.room.yourMove}<span class="vh">:</span></span>{' '}
              <b>{c().approach.name}</b>
            </h2>
            <Show when={c().ai} fallback={<p class="coach__note">{c().note}</p>}>
              <p class="coach__note">{c().ai.feedback}</p>
              <Show when={c().ai.better}><p class="coach__better"><b>{copy.aicoach.better}:</b> "{c().ai.better}"</p></Show>
              <Show when={coachLeft() !== null}><p class="coach__hold">{copy.aicoach.left(coachLeft())}</p></Show>
            </Show>
            <Show when={!full()}><p class="coach__hold">{copy.scene.hold}</p></Show>
          </div>
        </div>
      </section>
    </Show>
  );

  const holding = () => step() === 'hold';
  // The dock says only what the screen does not: that nothing is said until you confirm.
  const hint = () => (step() === 'pick' && selected() ? copy.room.hintSelected : '');
  const mainLabel = () => (step() === 'say' && isLive() ? copy.aicoach.send : step() === 'say' ? copy.scene.showOptions : step() === 'pick' ? copy.room.confirm : holding() ? copy.room.keep : last() ? copy.room.finish : copy.room.next);
  const dock = (
    <>
      <p class="dock__hint">{hint()}</p>
      <Button kind="quiet" class={holding() ? 'dock__second' : 'dock__second is-off'} act="retry" onClick={doRetry}>{copy.room.retry}</Button>
      <Button kind="primary" class="dock__main" btnRef={(el) => { primary = el; }} act="primary" disabled={!step() || (step() === 'pick' && !selected()) || (step() === 'say' && isLive() && (!draft().trim() || sending()))} onClick={act}>
        {mainLabel()}
      </Button>
    </>
  );

  return (
    <>
      <Shell top={top} sheet={sheetNode} dock={dock} dockClass="dock__in--two" tone={tone()} shellRef={(el) => { shell = el; }} scrollRef={(el) => { scroller = el; }}>
        <div class="talk" role="group" aria-label={copy.room.conversation} data-step={step() || ''}>
          <For each={rows()}>
            {(t) => (
              <div class={['turn', { 'turn--last': lastRow() === t }]} data-move={t.n}>
                <Show when={t.scene}><p class="scene__aside">{t.scene}</p></Show>
                <Show when={t.grey}><p class="scene__aside">{t.grey}</p></Show>
                <Show when={t.text}><Line lesson={lesson()} speaker={t.speaker} text={t.text} /></Show>
                <Show when={!(lastRow() === t && inPlace()) || t.you.own}>
                  <article class="msg msg--you">
                    <p class="msg__who msg__who--you">
                      <Show when={!quiet()}><Grade grade={t.you.grade} size="sm" /></Show>
                      <Show when={t.secondTry}><span class="msg__retry">{copy.room.secondTry}</span></Show>
                      <span class="msg__you">{copy.room.you}</span>
                    </p>
                    <div class="bubble">
                      <p>
                        <span class="vh">{copy.room.youSaid}</span>
                        {t.you.text}
                      </p>
                    </div>
                  </article>
                </Show>
                <Show when={lastRow() === t && inPlace()}>
                  <ul class="graded" aria-label={copy.scene.replies}>
                    <For each={cards()}>
                      {(o) => (
                        <li class={['choice', 'choice--graded', { 'is-picked': o.picked, 'is-veiled': !o.revealed }, o.revealed ? 'v-' + toneOf(o.grade, o.notHonest) : '']}>
                          <span class="choice__card">
                            <span class="choice__key" aria-hidden="true">{o.key}</span>
                            <span class="choice__body">
                              <span class="choice__text">
                                <Show when={o.picked}><span class="vh">{t.you.own ? copy.aicoach.closest + ': ' : copy.room.youSaid}</span></Show>
                                {o.text}
                              </span>
                              <Show when={o.revealed}>
                                <span class="choice__why">
                                  <Grade grade={o.grade} size="sm" />
                                  <Show when={o.notHonest}><Grade flag size="sm" /></Show>
                                  <span class="choice__reason">{o.picked ? (t.you.own ? copy.aicoach.closest : copy.scene.yourPick) : o.line}</span>
                                </span>
                              </Show>
                            </span>
                          </span>
                        </li>
                      )}
                    </For>
                  </ul>
                </Show>
                <Line lesson={lesson()} speaker={t.speaker} text={t.reply} reply />
              </div>
            )}
          </For>
          <Show when={phase() === 'pick' && !!live()}>
            <div class="turn turn--now" data-move={vw().n}>
              <Show when={showMeters()}><Meters meters={vw().meters} /></Show>
              <Show when={tier() === 'pressure'}>
                <p class={['clock', { 'is-low': left() <= 5 }]} role="timer" aria-label={copy.scene.clock(left())}>
                  <span class="clock__bar"><span class="clock__fill" style={{ transform: 'scaleX(' + left() / PRESSURE_SECONDS + ')' }} /></span>
                  <span aria-hidden="true">{left()}s</span>
                </p>
              </Show>
              <Show when={vw().scene}><p class="scene__aside">{vw().scene}</p></Show>
              <Show when={vw().grey}><p class="scene__aside">{vw().grey}</p></Show>
              <Show when={vw().text}><Line lesson={lesson()} speaker={vw().speaker} text={vw().text} /></Show>
              <Show
                when={step() === 'pick' || isLive()}
                fallback={(
                  <button type="button" class="choose sayfirst" onClick={act}>
                    <span class="sayfirst__mic" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
                    </span>
                    <span class="sayfirst__words">
                      <span class="sayfirst__title">{SAY_PROMPT}</span>
                      <span class="sayfirst__text">{copy.scene.sayHint}</span>
                    </span>
                    <span class="sayfirst__go" aria-hidden="true">
                      <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>
                    </span>
                  </button>
                )}
              >
                <Show when={isLive() && step() === 'say'}>
                  <form class="choose ownline" autocomplete="off" onSubmit={(e) => { e.preventDefault(); sendOwn(); }}>
                    <label class="choose__title" for="own-line">{SAY_PROMPT}</label>
                    <textarea id="own-line" class="ownline__text" rows="3" maxlength="400" placeholder={copy.aicoach.placeholder} value={draft()} disabled={sending()}
                      onInput={(e) => setDraft(e.currentTarget.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); sendOwn(); } }} />
                    <Show when={sending()}><p class="small" role="status">{copy.aicoach.sending}</p></Show>
                    <Show when={liveErr()}><p class="small ownline__err" role="alert">{liveErr()}</p></Show>
                    <button type="button" class="link ownline__instead" onClick={() => { if (scroller) heldTop = scroller.scrollTop; if (!store.showOptions()) heldTop = null; }}>{copy.aicoach.instead}</button>
                  </form>
                </Show>
                <Show when={step() === 'pick'}>
                <form class="choose" autocomplete="off" onSubmit={(e) => e.preventDefault()}>
                  <h2 class="choose__title" id="choose-title">{PICK_PROMPT}</h2>
                  <fieldset class="choices" aria-labelledby="choose-title">
                    <For each={options()}>
                      {(o) => (
                        <label class={['choice', { 'choice--tried': o.tried, 'choice--toned': o.tried }, o.triedAs ? 'v-' + toneOf(o.triedAs.grade, o.triedAs.notHonest) : '']} aria-disabled={o.tried ? 'true' : undefined} onMouseDown={(e) => { if (e.detail > 1) e.preventDefault(); }}>
                          <input
                            type="radio"
                            name="reply"
                            value={o.id}
                            disabled={o.tried}
                            checked={selected() === o.id}
                            onChange={(e) => pick(o.id, e.currentTarget)}
                          />
                          <span class="choice__card">
                            <span class="choice__key" aria-hidden="true">{o.key}</span>
                            <span class="choice__body">
                              <span class="choice__text">{o.text}</span>
                            </span>
                            <Show when={o.triedAs}>
                              <span class="choice__tried">
                                <span class="vh">{copy.room.tried + ': '}</span>
                                <Grade grade={o.triedAs.grade} size="sm" />
                                <Show when={o.triedAs.notHonest}><Grade flag size="sm" /></Show>
                                <span class="choice__approach">{o.triedAs.approach.name}</span>
                              </span>
                            </Show>
                          </span>
                        </label>
                      )}
                    </For>
                  </fieldset>
                </form>
                </Show>
              </Show>
            </div>
          </Show>
          <div class="tail" ref={tail} aria-hidden="true" />
        </div>
      </Shell>
      <p class="vh" aria-live="polite">{say()}</p>
      <Dialog drawer open={briefOpen()} title={copy.brief.drawerTitle} closeLabel={copy.brief.close} onClose={closeBrief}>
        <Show when={briefData()}>
          <BriefText data={briefData()} />
        </Show>
      </Dialog>
    </>
  );
}
