import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import Button from '../ui/Button.jsx';
import Progress from '../ui/Progress.jsx';
import Grade, { toneOf } from '../ui/Grade.jsx';
import Coach from '../ui/Coach.jsx';
import Icon from '../ui/Icon.jsx';
import Dialog from '../ui/Dialog.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { BriefText, MoreBlocks } from './Brief.jsx';
import { brief, compare, moves, triedNow, view, GRADE_LABEL } from '../../salary2/index.js';
import { store } from '../store.js';
import { go, replace } from '../router.js';
import { paths } from '../routes.js';
import { announceLine } from '../voice.js';
import { copy } from '../copy.js';

const KEYS = 'ABCD';
const GAP = 8;        // air above the row the conversation rests on, in px (the --rest-gap token)
const LOCK_MS = 400;  // a second activation inside this window is ignored
const READ_MS = 850;  // after Confirm, Continue and Try again wait this long: a stray second tap must not dismiss the coach unread
const STAGE_SHORT = { 'The week of the deadline': 'Deadline week', 'The other company': 'Other company', 'After the decision': 'Afterwards' };   // a shorter chip label for phones
const GLIDE_MS = 240; // the same as --t-sheet, so the page and the sheet move as one

const NO_VIEW = { runId: '', stage: { id: '', label: '', when: '' }, scene: null, speakerLines: [], setup: null, options: [], progress: { step: 0, of: 0, fixed: false }, card: null, retrying: false, early: false };
const NO_COACH = { n: 0, grade: 'best', notHonest: false, approach: { name: '', kind: 'skill' }, note: '', reveal: null, others: [], canRetry: false, secondTry: false };
const NO_CARD = { kind: 'letter', title: '', columns: ['', ''], rows: [] };
const NO_SCENE = { title: '', note: '' };

const triedCount = (r) => Object.values(r.tried || {}).reduce((a, b) => a + b.length, 0);
const sameRun = (a, b) => (!a && !b) || (!!a && !!b && a.id === b.id && a.path.length === b.path.length && a.path[a.path.length - 1] === b.path[b.path.length - 1]
  && a.paused === b.paused && a.ended === b.ended && a.from === b.from && triedCount(a) === triedCount(b));

// A line with the speaker "Scene" is what happens between two bubbles (you read the letter): plain text, no face, never voiced.
const isScene = (l) => l.speaker === 'Scene';
// A bubble carries its speaker's name when it is the first of the list or the speaker has changed (Renee, then Maya).
const leads = (list, i) => i === 0 || list[i - 1].speaker !== list[i].speaker;

function Line(props) {
  return (
    <Show when={!isScene(props.line)} fallback={<p class={['scene__aside', { 'msg--reply': !!props.reply }]}>{props.line.text}</p>}>
    <article class={['msg', 'msg--them', { 'msg--reply': !!props.reply, 'msg--more': !props.first }]}>
      <Show when={props.first}>
        <span class="avatar" aria-hidden="true">{props.line.speaker[0]}</span>
        <p class="msg__who">
          {props.line.speaker} <span class="msg__role">· {props.line.role}</span>
        </p>
      </Show>
      <div class="bubble">
        <p>{props.line.text}</p>
      </div>
    </article>
    </Show>
  );
}

function Divider(props) {
  return (
    <div class="scene">
      <p class="scene__title">{props.title}</p>
      <Show when={props.note}>
        <p class="scene__note">{props.note}</p>
      </Show>
    </div>
  );
}

// A document inside the story: your own note of the package, the letter beside it once read, or the two jobs side by side.
function Rows(props) {
  return (
    <table class="doc__table">
      <caption class="doc__title">{props.title}</caption>
      <tbody>
        <For each={props.rows}>
          {(row) => (
            <tr>
              <th scope="row">{row.label}</th>
              <td>{row.a}</td>
              <td>{row.b}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}

// Your own note of the package: one line, which opens to the full list. It is yours to open, so it starts folded and
// the replies under it stay in view.
function Note(props) {
  return (
    <details class="doc doc--fold">
      <summary class="doc__sum">
        <span class="doc__sumlabel">{copy.room.note}</span>
        <span class="doc__sumtext">{props.card.summary}</span>
        <Icon name="chevron" />
      </summary>
      <table class="doc__table doc__table--note">
        <caption class="vh">{props.card.title}</caption>
        <tbody>
          <For each={props.card.rows}>
            {(row) => (
              <tr>
                <th scope="row">{row.label}</th>
                <td>{row.listed}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
      <Show when={props.card.foot}><p class="doc__foot">{props.card.foot}</p></Show>
    </details>
  );
}

function Card(props) {
  const kind = () => props.card.kind;
  return (
    <Show when={kind() !== 'note'} fallback={<Note card={props.card} />}>
    <div class="doc">
      <table class={['doc__table', { 'doc__table--note': kind() === 'note' }]}>
        <caption class={kind() === 'decision' ? 'vh' : 'doc__title'}>{props.card.title}</caption>
        <Show when={kind() !== 'note'}>
          <thead>
            <tr>
              <td />
              <th scope="col">{props.card.columns[0]}</th>
              <th scope="col">{props.card.columns[1]}</th>
            </tr>
          </thead>
        </Show>
        <tbody>
          <For each={props.card.rows}>
            {(row) => (
              <tr class={{ 'doc__row--differs': !!row.differs }}>
                <th scope="row">{row.label}</th>
                <td>{kind() === 'decision' ? row.a : row.listed}</td>
                <Show when={kind() !== 'note'}><td>{kind() === 'decision' ? row.b : row.letter}</td></Show>
              </tr>
            )}
          </For>
        </tbody>
      </table>
      <Show when={props.card.foot}><p class="doc__foot">{props.card.foot}</p></Show>
    </div>
    </Show>
  );
}

export default function Room(props) {
  const run = () => store.state().run;
  const rs = createMemo(() => (run() ? run().state : null), { equals: sameRun });
  const phase = () => (run() ? run().phase : null);
  const selected = () => (run() ? run().selected : null);
  const live = createMemo(() => (rs() ? view(rs()) : null));
  const vw = () => live() || NO_VIEW;   // never null, so a binding that outlives its run cannot throw

  // Earlier moves keep their identity across moves, so their bubbles are never rebuilt. A move that was taken back
  // drops its row; the pick that replaces it gets a new one.
  let cache = { id: null, path: [], rows: [] };
  const rows = createMemo(() => {
    const r = rs();
    if (!r) return [];
    const t = moves(r);
    if (cache.id !== r.id) cache = { id: r.id, path: [], rows: [] };
    let keep = 0;
    while (keep < cache.rows.length && keep < t.length && cache.path[keep] === r.path[keep]) keep += 1;
    cache.rows.length = keep; cache.path.length = keep;
    for (let i = keep; i < t.length; i++) { cache.rows.push(t[i]); cache.path.push(r.path[i]); }
    return cache.rows.slice();
  });
  const lastRow = () => rows()[rows().length - 1] || null;
  const coach = createMemo(() => (phase() === 'coach' && rs() ? compare(rs()) : null));
  const c = () => coach() || NO_COACH;
  const tried = createMemo(() => (rs() && phase() === 'pick' ? triedNow(rs()) : []));
  const triedOf = (id) => tried().find((x) => x.id === id) || null;
  const scene = () => vw().scene || NO_SCENE;
  const options = createMemo(() => (vw().options.map((o, i) => ({ ...o, key: KEYS[i] }))));
  const stage = () => (phase() === 'coach' && lastRow() ? lastRow().stage : vw().stage);
  const idle = () => !!rs() && (!!rs().paused || rs().ended);
  const nowStageIsNew = () => !lastRow() || lastRow().stage.id !== vw().stage.id;
  const moveNumber = () => vw().progress.step + (phase() === 'pick' ? 1 : 0);
  const moveOf = () => Math.max(moveNumber(), vw().progress.of);
  // A lesson shows its move against the fixed figure from its card. A capstone sitting shows the move number alone.
  const countText = () => copy.room.move(moveNumber(), vw().progress.fixed ? moveOf() : null);
  // A Costly move can be taken back once. Until it is kept (or taken back), the sheet says nothing about the other replies.
  const kept = () => !!run() && !!rs() && run().kept === rs().path.length;
  const full = () => !c().canRetry || kept();
  const key = createMemo(() => (rs() ? rs().id + ':' + rs().path.length + ':' + phase() + ':' + triedCount(rs()) + (kept() ? ':kept' : '') : ''));
  const tone = () => (coach() ? toneOf(c().grade, c().notHonest) : null);

  const [fresh, setFresh] = createSignal(false, { ownedWrite: true });   // the coach sheet was reached by playing, so it may rise
  const [say, setSay] = createSignal('', { ownedWrite: true });
  const briefOpen = () => props.route.sub === 'brief';
  const briefData = createMemo(() => (briefOpen() && rs() ? brief(rs()) : null));

  let shell, scroller, tail, primary, sheet;
  let raf = 0;
  let lockUntil = 0;
  let heldTop = null;   // where the conversation was just before a move changed the page
  let openedHere = false;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- where the conversation rests ----------
  const offsetIn = (el) => el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;

  // The sheet lies over the bottom of the conversation. Its height becomes the scroller's bottom padding, so nothing
  // in the frame changes size when it opens.
  function fitSheet() {
    if (!shell) return 0;
    if (!sheet || !sheet.isConnected) { shell.style.setProperty('--sheet-h', '0px'); return 0; }
    const h = sheet.offsetHeight;
    shell.style.setProperty('--sheet-h', h + 'px');
    return h;
  }

  // Where to rest, and how much empty tail the scroller needs to be able to rest there. Measured with no tail.
  function restTarget(sheetH) {
    tail.style.height = '0px';
    const visible = scroller.clientHeight - sheetH;
    const end = offsetIn(tail);
    if (end + GAP <= visible) return { to: 0, need: 0 };   // everything fits: do not move
    let target = 0;
    if (phase() === 'coach') {
      // Her reply starts at the top of what is still visible above the sheet. If your line fits above it, that shows too.
      const you = scroller.querySelector('.turn--last .msg--you');
      const reply = scroller.querySelector('.turn--last .msg--reply');
      if (!you) return { to: 0, need: 0 };
      const youTop = offsetIn(you);
      const replyTop = reply ? offsetIn(reply) : youTop;
      if (end - youTop + GAP <= visible || !reply) target = youTop - GAP;
      else if (end - replyTop + GAP <= visible) target = replyTop - GAP;
      // Her reply is taller than the room above the sheet: its last bubble rests just above the sheet, and the start is one scroll up.
      else target = end - visible + GAP;
    } else {
      // What she said last is the thing you are answering: her opening line of this turn, or else her reply to your last move.
      const now = scroller.querySelector('.turn--now');
      if (!now) return { to: 0, need: 0 };
      const opens = now.querySelector('.scene, .msg--them');
      const anchor = opens ? now : scroller.querySelector('.turn--last .msg--reply') || scroller.querySelector('.turn--last .msg--you') || now;
      target = offsetIn(anchor) - GAP;
      // If the replies do not all fit under that, the scene line scrolls off first: it is context, and a reply is a choice.
      const scene = now.querySelector(':scope > .scene');
      const after = scene && scene.nextElementSibling;
      if (after && end - target + GAP > visible) target = offsetIn(after) - GAP;
      // A few pixels short still: the last reply rests just above the dock, since a reply is a choice. (More than that, and
      // her line stays at the top: you read it first and scroll to the replies.)
      const lastChoice = [...now.querySelectorAll('.choice')].pop();
      const over = lastChoice ? offsetIn(lastChoice) + lastChoice.offsetHeight + 2 - (target + visible) : 0;
      if (over > 0 && over <= 24) target += over;
    }
    // Never further than the end of the conversation: no blank space opens under the last line.
    target = Math.min(target, end + GAP - visible);
    target = Math.max(0, Math.round(target));
    // The scroller must be tall enough to rest there, or the browser stops short and slices a row.
    const need = Math.max(0, Math.ceil(target + scroller.clientHeight - scroller.scrollHeight));
    return { to: target, need };
  }

  function glide(to, animate, done) {
    cancelAnimationFrame(raf);
    const from = scroller.scrollTop;
    if (!animate || calm() || Math.abs(to - from) < 1) { scroller.scrollTop = to; done(); return; }
    const t0 = performance.now();
    const step = (now) => {
      // A frame's timestamp can be a little earlier than the moment the glide was asked for: never step backwards.
      const k = Math.max(0, Math.min(1, (now - t0) / GLIDE_MS));
      scroller.scrollTop = from + (to - from) * (1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(step);
      else done();
    };
    raf = requestAnimationFrame(step);
  }

  function settle(animate) {
    if (!scroller || !tail) return;
    const at = heldTop === null ? scroller.scrollTop : heldTop;
    heldTop = null;
    const h = fitSheet();
    const { to, need } = restTarget(h);
    // The page is shorter now (the reply cards are gone, or the sheet changed). Keep enough tail for the place the
    // conversation was at to stay reachable, so nothing jumps before the glide. The spare tail goes when the glide ends.
    const hold = Math.max(need, Math.ceil(at + scroller.clientHeight - scroller.scrollHeight));
    tail.style.height = hold + 'px';
    scroller.scrollTop = at;
    glide(to, animate, () => { if (hold !== need) tail.style.height = need + 'px'; });
  }

  // After a reload with a reply already picked, that card is brought into view: it is what Confirm will say.
  function showPicked() {
    if (scroller && phase() === 'pick' && selected()) reveal(scroller.querySelector('.choice input:checked'));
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
      if (phase() === 'pick') {
        if (store.takeOpening()) for (const l of vw().speakerLines) announceLine({ ...l, runId: vw().runId });
        if (!first) {
          const input = scroller.querySelector('.choice input:not(:disabled)');   // after a retry: the first option not yet tried
          if (input) input.focus({ preventScroll: true });
        }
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
    const runId = store.peek().run.state.id;
    for (const e of events) if (e.type === 'counterpartSpoke' && !isScene(e)) announceLine({ lineId: e.lineId, speaker: e.speaker, text: e.text, runId });
    const cz = events.find((e) => e.type === 'coach');
    if (cz) setSay(copy.room.live(GRADE_LABEL[cz.grade], cz.approach.name));
    if (primary) primary.focus({ preventScroll: true });
  }

  function doNext() {
    setFresh(false);
    setSay('');
    if (scroller) heldTop = scroller.scrollTop;
    const where = store.next(new Date());
    if (where !== 'room') heldTop = null;
    if (where === 'debrief') go(paths.debrief);
  }

  // One button, two jobs. A double click or a held Enter does one of them, once.
  function act(e) {
    if (e && e.detail > 1) return;
    const now = performance.now();
    if (now < lockUntil) return;
    const r = store.peek().run;
    if (!r) return;
    if (r.phase === 'pick') {
      if (!r.selected) return;
      lockUntil = now + READ_MS;
      doConfirm();
    } else if (retryOn()) {
      // Keep the Costly move: the rest of the coach's sheet opens, and the take-back is gone.
      lockUntil = now + READ_MS;
      if (scroller) heldTop = scroller.scrollTop;
      if (!store.keep()) heldTop = null;
    } else {
      lockUntil = now + LOCK_MS;
      doNext();
    }
  }

  // Take the Costly move back: the same options in the same order, the tried one marked. The first pick still counts.
  function doRetry(e) {
    if (e && e.detail > 1) return;
    const now = performance.now();
    if (now < lockUntil) return;
    const r = store.peek().run;
    if (!r || r.phase !== 'coach') return;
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
    const r = store.peek().run;
    if (!r) return;
    const i = e.key.length === 1 ? KEYS.toLowerCase().indexOf(e.key.toLowerCase()) : -1;
    const opts = options();
    if (r.phase === 'pick' && i >= 0 && i < opts.length) {
      if (opts[i].tried) return;
      const input = scroller.querySelectorAll('.choice input')[i];
      if (input) { input.focus({ preventScroll: true }); pick(opts[i].id, input); }
    } else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button, a'))) {
      e.preventDefault();
      act();
    }
  }

  // Tabbing onto a reply brings the whole card into view. (Not on every focus event: a window that regains focus
  // fires one too, and that must not move the conversation.)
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
    // No run open: after a lesson that is where Back from the debrief lands, so go to the debrief, not to a new brief.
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
        <span class="chip__main">
          <span class={{ 'chip__long': !!STAGE_SHORT[stage().label] }}>{stage().label}</span>
          <Show when={STAGE_SHORT[stage().label]}>
            <span class="chip__short" aria-hidden="true">{STAGE_SHORT[stage().label]}</span>
          </Show>
        </span>
        <Show when={stage().when}>
          <span class="chip__when"> · {stage().when}</span>
        </Show>
      </p>
      <Progress value={vw().progress.of ? vw().progress.step / moveOf() : 0} label={copy.room.progress} />
      <span class="top__count">{countText()}</span>
      <button class="quiet top__brief" type="button" aria-label={copy.room.briefLabel} onClick={openBrief}>
        <Icon name="brief" />
        <span class="quiet__text">{copy.room.brief}</span>
      </button>
      <ThemeToggle />
    </div>
  );

  const sheetNode = (
    <Show when={coach()}>
      <section class={['coach', 'v-' + tone(), { 'is-rising': fresh() }]} role="region" aria-label={copy.room.coach} ref={sheet} data-grade={c().grade}>
        <div class={['coach__in', { 'coach__in--two': full() }]}>
          <div class="coach__main">
          <div class="coach__head">
            <Coach size={40} mood={c().grade} />
            <p class="coach__name">{copy.coach.name}</p>
            <Show when={c().secondTry}><p class="coach__tag">{copy.room.secondTry}</p></Show>
            <p class="coach__chips">
              <Grade grade={c().grade} chip pop={fresh()} />
              <Show when={c().notHonest}><Grade flag chip /></Show>
            </p>
          </div>
          <h2 class="coach__move">
            <span class="coach__movelabel">{copy.room.yourMove}<span class="vh">:</span></span>{" "}
            <b>{c().approach.name}</b>
          </h2>
          <p class="coach__note">{c().note}</p>
          <Show when={!full()}><p class="coach__hold">{vw().early ? copy.room.holdEarly : copy.room.hold}</p></Show>
          <Show when={full() && c().reveal}>
            <div class="coach__reveal">
              <p class="label">{copy.room.reveal}</p>
              <p>{c().reveal}</p>
            </div>
          </Show>
          </div>
          <Show when={full()}>
          <div class="coach__rest">
          <p class="label coach__label">{copy.room.others}</p>
          <ul class="compare">
            <For each={c().others}>
              {(o) => (
                <li class={['compare__row', 'v-' + toneOf(o.grade, o.notHonest)]}>
                  <p class="compare__head">
                    <Grade grade={o.grade} size="sm" />
                    <Show when={o.notHonest}><Grade flag size="sm" /></Show>
                    <b class="compare__name">{o.approach.name}</b>
                  </p>
                  <p class="compare__line">{o.line}</p>
                  <p class="compare__quote">{'"' + o.text + '"'}</p>
                </li>
              )}
            </For>
          </ul>
          </div>
          </Show>
        </div>
      </section>
    </Show>
  );

  function retryOn() { return phase() === 'coach' && c().canRetry && !kept(); }
  const retryFirst = () => retryOn() && vw().early;
  const dock = (
    <>
      <p class="dock__hint">{phase() === 'pick' ? (selected() ? copy.room.hintSelected : copy.room.hintIdle(options().length)) : retryOn() ? copy.room.hintRetry : ''}</p>
      <Button kind={retryFirst() ? 'primary' : 'quiet'} class={retryOn() ? 'dock__second' : 'dock__second is-off'} act="retry" onClick={doRetry}>{copy.room.retry}</Button>
      <Button kind={retryFirst() ? 'quiet' : 'primary'} class="dock__main" btnRef={(el) => { primary = el; }} act="primary" disabled={!phase() || (phase() === 'pick' && !selected())} onClick={act}>
        {phase() === 'coach' ? (retryOn() ? copy.room.keep : idle() ? copy.room.finish : copy.room.next) : copy.room.confirm}
      </Button>
    </>
  );

  return (
    <>
      <Shell top={top} sheet={sheetNode} dock={dock} dockClass="dock__in--two" tone={tone()} shellRef={(el) => { shell = el; }} scrollRef={(el) => { scroller = el; }}>
        <div class="talk" role="group" aria-label={copy.room.conversation}>
          <For each={rows()}>
            {(t) => (
              <div class={['turn', { 'turn--last': lastRow() === t }]}>
                <Show when={t.scene} fallback={<Show when={t.newStage}><Divider title={t.stage.label} note={t.stage.when} /></Show>}>
                  <Divider title={t.scene.title} note={t.scene.note} />
                </Show>
                <Show when={t.recap}><p class="scene__aside scene__aside--recap">{t.recap}</p></Show>
                <For each={t.her}>{(l, i) => <Line line={l} first={leads(t.her, i())} />}</For>
                <article class="msg msg--you">
                  <p class="msg__who msg__who--you">
                    <Grade grade={t.you.grade} size="sm" />
                    <Show when={t.first}><span class="msg__retry">{copy.room.secondTry}</span></Show>
                    <span class="msg__you">{copy.room.you}</span>
                  </p>
                  <div class="bubble">
                    <p>
                      <span class="vh">{copy.room.youSaid}</span>
                      {t.you.text}
                    </p>
                  </div>
                </article>
                <For each={t.reply}>{(l, i) => <Line line={l} first={leads(t.reply, i())} reply={i() === 0} />}</For>
              </div>
            )}
          </For>
          <Show when={phase() === 'pick' && !!live() && !idle()}>
            <div class="turn turn--now">
              <Show when={vw().scene} fallback={<Show when={nowStageIsNew()}><Divider title={vw().stage.label} note={vw().stage.when} /></Show>}>
                <Divider title={scene().title} note={scene().note} />
              </Show>
              <Show when={vw().recap}><p class="scene__aside scene__aside--recap">{vw().recap}</p></Show>
              <For each={vw().speakerLines}>{(l, i) => <Line line={l} first={leads(vw().speakerLines, i())} />}</For>
              <Show when={vw().setup}>
                <p class="setup">
                  <svg class="icon setup__icon" viewBox="0 0 24 24" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle class="icon--fill" cx="12" cy="7.6" r="1.3" /></svg>
                  <span><span class="vh">{copy.room.setup}</span>{vw().setup}</span>
                </p>
              </Show>
              <Show when={vw().card}>
                <Card card={vw().card || NO_CARD} />
              </Show>
              <form class="choose" autocomplete="off" onSubmit={(e) => e.preventDefault()}>
                <h2 class="choose__title" id="choose-title">{copy.room.choose}</h2>
                <fieldset class="choices" aria-labelledby="choose-title">
                  <For each={options()}>
                    {(o) => (
                      <label class={['choice', { 'choice--tried': o.tried }]} aria-disabled={o.tried ? 'true' : undefined} onMouseDown={(e) => { if (e.detail > 1) e.preventDefault(); }}>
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
                            <Show when={o.aside}><span class="choice__aside">{copy.room.aside}</span></Show>
                            <Show when={o.to && !o.aside}><span class="choice__aside">{copy.room.to(o.to)}</span></Show>
                            <span class="choice__text">{o.text}</span>
                          </span>
                          <Show when={o.tried && triedOf(o.id)}>
                            <span class="choice__tried v-mistake">
                              <span class="vh">{copy.room.tried + ': '}</span>
                              <Grade grade="costly" size="sm" />
                              <Show when={triedOf(o.id).notHonest}><Grade flag size="sm" /></Show>
                              <span class="choice__approach">{triedOf(o.id).approach.name}</span>
                            </span>
                          </Show>
                        </span>
                      </label>
                    )}
                  </For>
                </fieldset>
              </form>
            </div>
          </Show>
          <div class="tail" ref={tail} aria-hidden="true" />
        </div>
      </Shell>
      <p class="vh" aria-live="polite">{say()}</p>
      <Dialog drawer open={briefOpen()} title={copy.brief.drawerTitle} closeLabel={copy.brief.close} onClose={closeBrief}>
        <Show when={briefData()}>
          <Show when={vw().card && vw().card.more}>
            <div class="doc doc--working"><Rows title={vw().card.more.title} rows={vw().card.more.rows} /></div>
          </Show>
          <BriefText data={briefData()} />
          <MoreBlocks more={briefData().more} />
        </Show>
      </Dialog>
    </>
  );
}
