import { createSignal, For, onCleanup, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Grade from '../ui/Grade.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { store } from '../store.js';
import { replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { dayOf } from '../habit.js';
import { scenes } from '../../scenes/index.js';
import { coachReady, gradeMove } from '../coach.js';
import { KINDS, QUICK_SECONDS, fixCases, quickDeck, rng, sideQuestions, slipCase } from '../practice.js';

const SLIP_ROUNDS = 3;
const newSeed = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]; } catch { return Date.now() >>> 0; } };

// One drill. Every drill ends on a score screen and records itself (store.recordDrill), which also moves each item
// through the review queue.
export default function Drill(props) {
  const kind = () => (KINDS.includes(props.route.param) ? props.route.param : null);
  const [round, setRound] = createSignal(0);   // bumps on "Play again", so the drill below is built afresh
  const title = () => (kind() ? copy.practice.kinds[kind()].title : '');
  onSettled(() => { if (!kind()) replace(paths.practice); });
  return (
    <Shell noDock top={<TopBar title={title()} back={{ label: copy.practice.title, href: paths.practice }} right={<ThemeToggle />} />}>
      <div class="page drill" data-drill={kind() || ''}>
        {/* One keyed Show, and its child takes the key: a child function with no argument is not called by Show. It is
            handed to the page as a live expression, which builds the drill again and again and throws away each pick. */}
        <Show when={kind() && kind() + ':' + round()} keyed>
          {(key) => {
            const k = key.split(':')[0];
            const again = () => setRound(round() + 1);
            const r = rng(newSeed());   // a fresh shuffle for every round
            return (k === 'quick' ? <Quick rand={r} again={again} />
              : k === 'slip' ? <Slip rand={r} again={again} />
                : k === 'fix' ? <Fix rand={r} again={again} />
                  : <Side rand={r} again={again} />);
          }}
        </Show>
      </div>
    </Shell>
  );
}

function Them(props) {
  return (
    <>
      <Show when={props.scene}><p class="scene__aside">{props.scene}</p></Show>
      <article class="msg msg--them">
        <p class="msg__who">{props.speaker}</p>
        <div class="bubble"><p>{props.text}</p></div>
      </article>
    </>
  );
}

function Score(props) {
  return (
    <section class="drill__end">
      <p class="drill__score">{props.score}</p>
      <Show when={props.text}><p>{props.text}</p></Show>
      <div class="selfrate">
        <Button onClick={props.again}>{copy.practice.again}</Button>
        <a class="btn btn--quiet" href={paths.practice}>{copy.practice.done}</a>
      </div>
    </section>
  );
}

// ---------- quick fire ----------
function Quick(props) {
  const deck = quickDeck(scenes(), store.peek(), dayOf(new Date()), props.rand);
  const [at, setAt] = createSignal(0);
  const [picked, setPicked] = createSignal(null);
  const [left, setLeft] = createSignal(QUICK_SECONDS);
  const [over, setOver] = createSignal(false);
  const items = [];
  let right = 0;
  const end = performance.now() + QUICK_SECONDS * 1000;
  const timer = setInterval(() => {
    const s = Math.max(0, Math.ceil((end - performance.now()) / 1000));
    setLeft(s);
    if (s <= 0) finish();
  }, 250);
  onCleanup(() => clearInterval(timer));
  function finish() {
    if (over()) return;
    clearInterval(timer);
    setOver(true);
    store.recordDrill('quick', { score: right, items });
  }
  const card = () => deck[at()] || null;
  function pick(o) {
    if (picked() || over()) return;
    setPicked(o.id);
    const ok = o.grade === 'best';
    if (ok) right += 1;
    items.push({ key: card().key, right: ok });
  }
  function next() {
    setPicked(null);
    if (at() + 1 >= deck.length) finish(); else setAt(at() + 1);
  }
  return (
    <Show when={deck.length} fallback={<p>{copy.practice.empty}</p>}>
      <Show when={!over()} fallback={<Score score={copy.practice.quickScore(right)} text={copy.practice.score(right, items.length)} again={props.again} />}>
        <p class={['clock', { 'is-low': left() <= 10 }]} role="timer">
          <span class="clock__bar"><span class="clock__fill" style={{ transform: 'scaleX(' + left() / QUICK_SECONDS + ')' }} /></span>
          <span>{copy.practice.timeLeft(left())}</span>
        </p>
        <Show when={card()} keyed>
          {(c) => (
            <>
              <p class="drill__context">{c.title}</p>
              <Them speaker={c.speaker} scene={c.scene} text={c.text} />
              <div class="drill__opts">
                <For each={c.options}>
                  {(o) => (
                    <button type="button" class={['drill__opt', { 'is-right': !!picked() && o.grade === 'best', 'is-wrong': picked() === o.id && o.grade !== 'best' }]} disabled={!!picked()} onClick={() => pick(o)}>
                      {o.text}
                    </button>
                  )}
                </For>
              </div>
              <Show when={picked()}>
                {(() => { const o = () => c.options.find((x) => x.id === picked()); return (
                  <div class="drill__why">
                    <b><Grade grade={o().grade} size="sm" /> {o().approach}</b>
                    {o().other}
                  </div>
                ); })()}
                <div><Button onClick={next}>{copy.practice.next}</Button></div>
              </Show>
            </>
          )}
        </Show>
      </Show>
    </Show>
  );
}

// ---------- spot the slip ----------
function Slip(props) {
  const cases = [];
  for (let k = 0; k < SLIP_ROUNDS; k++) { const c = slipCase(scenes(), store.peek(), props.rand); if (c) cases.push(c); }
  const [at, setAt] = createSignal(0);
  const [tapped, setTapped] = createSignal(null);
  const [over, setOver] = createSignal(false);
  const items = [];
  let right = 0;
  const c = () => cases[at()] || null;
  function tap(k) {
    if (tapped() !== null) return;
    setTapped(k);
    const ok = k === c().slip;
    if (ok) right += 1;
    items.push({ key: c().key, right: ok });
  }
  function next() {
    setTapped(null);
    if (at() + 1 >= cases.length) { setOver(true); store.recordDrill('slip', { score: right, items }); } else setAt(at() + 1);
  }
  return (
    <Show when={cases.length} fallback={<p>{copy.practice.empty}</p>}>
      <Show when={!over()} fallback={<Score score={copy.practice.score(right, cases.length)} again={props.again} />}>
        <Show when={c()} keyed>
          {(cs) => (
            <>
              <p class="drill__count">{copy.practice.round(at() + 1, cases.length) + ' · ' + cs.title}</p>
              <p class="drill__ask">{copy.practice.tapSlip}</p>
              <div class="talk">
                <For each={cs.lines}>
                  {(l) => (
                    <div class="turn">
                      <Show when={l.scene}><p class="scene__aside">{l.scene}</p></Show>
                      <Show when={l.grey}><p class="scene__aside">{l.grey}</p></Show>
                      <Show when={l.them}><Them speaker={l.speaker} text={l.them} /></Show>
                      <button type="button" class={['slipline', { 'is-right': tapped() !== null && l.k === cs.slip, 'is-wrong': tapped() === l.k && l.k !== cs.slip }]} disabled={tapped() !== null} onClick={() => tap(l.k)}>
                        <article class="msg msg--you">
                          <p class="msg__who msg__who--you"><span class="msg__you">{copy.room.you}</span></p>
                          <div class="bubble"><p>{l.you}</p></div>
                        </article>
                      </button>
                      <article class="msg msg--them msg--reply">
                        <p class="msg__who">{l.speaker}</p>
                        <div class="bubble"><p>{l.reply}</p></div>
                      </article>
                    </div>
                  )}
                </For>
              </div>
              <Show when={tapped() !== null}>
                <div class="drill__why" role="status">
                  <b>{tapped() === cs.slip ? copy.practice.slipRight : copy.practice.slipWrong}</b>
                  <p><b>{cs.approach}.</b> {cs.why}</p>
                  <p><b>{copy.practice.better}:</b> "{cs.better}"</p>
                  <Show when={cs.ending}><p class="small">{copy.practice.endedWith(cs.ending.title)}</p></Show>
                </div>
                <div><Button onClick={next}>{at() + 1 >= cases.length ? copy.practice.finish : copy.practice.next}</Button></div>
              </Show>
            </>
          )}
        </Show>
      </Show>
    </Show>
  );
}

// ---------- fix the line ----------
function Fix(props) {
  const cases = fixCases(scenes(), store.peek(), props.rand);
  const [at, setAt] = createSignal(0);
  const [shown, setShown] = createSignal(false);
  const [draft, setDraft] = createSignal('');
  const [over, setOver] = createSignal(false);
  const [verdict, setVerdict] = createSignal(null);
  const [asking, setAsking] = createSignal(false);
  const ai = () => coachReady(store.peek().settings);
  async function askCoach() {
    if (!draft().trim() || asking()) return;
    setAsking(true);
    const r = await gradeMove(store.peek().settings.coachCode, c().lesson, c().i, draft().trim());
    setAsking(false);
    setVerdict(r);
  }
  const items = [];
  let right = 0;
  const c = () => cases[at()] || null;
  function rate(r) {
    items.push({ key: c().key, right: r === 'right' });
    if (r === 'right') right += 1;
    setShown(false);
    setDraft('');
    setVerdict(null);
    if (at() + 1 >= cases.length) { setOver(true); store.recordDrill('fix', { score: right, items }); } else setAt(at() + 1);
  }
  return (
    <Show when={cases.length} fallback={<p>{copy.practice.empty}</p>}>
      <Show when={!over()} fallback={<Score score={copy.practice.score(right, cases.length)} again={props.again} />}>
        <Show when={c()} keyed>
          {(cs) => (
            <>
              <p class="drill__count">{copy.practice.round(at() + 1, cases.length) + ' · ' + cs.title}</p>
              <Them speaker={cs.speaker} scene={cs.scene} text={cs.them} />
              <article class="msg msg--you">
                <p class="msg__who msg__who--you"><Grade grade="costly" size="sm" /><span class="msg__you">{copy.room.you}</span></p>
                <div class="bubble"><p>{cs.costly}</p></div>
              </article>
              <article class="msg msg--them msg--reply">
                <p class="msg__who">{cs.speaker}</p>
                <div class="bubble"><p>{cs.reply}</p></div>
              </article>
              <label class="label" for="fix-draft">{copy.practice.yourFix}</label>
              <textarea id="fix-draft" placeholder={copy.practice.fixPlaceholder} value={draft()} onInput={(e) => setDraft(e.currentTarget.value)} disabled={shown()} />
              <Show when={ai() && !shown()}>
                <div><Button kind="quiet" onClick={askCoach} disabled={!draft().trim() || asking()}>{asking() ? copy.aicoach.sending : copy.aicoach.ask}</Button></div>
              </Show>
              <Show when={verdict()}>
                <div class="drill__why" role="status">
                  <Show when={!verdict().error} fallback={<p>{verdict().error}</p>}>
                    <b><Grade grade={verdict().grade} size="sm" /> {copy.aicoach.closest}: {(cs.lesson.moves[cs.i].options.find((o) => o.id === verdict().closest) || {}).approach}</b>
                    <p>{verdict().feedback}</p>
                    <Show when={verdict().better}><p><b>{copy.aicoach.better}:</b> "{verdict().better}"</p></Show>
                  </Show>
                </div>
              </Show>
              <Show when={shown()} fallback={<div><Button onClick={() => setShown(true)}>{copy.practice.reveal}</Button></div>}>
                <div class="drill__why">
                  <b>{copy.practice.why}: {cs.costlyName}</b>
                  <p>{cs.costlyNote}</p>
                  <b>{copy.practice.better}: {cs.betterName}</b>
                  <p>"{cs.better}"</p>
                  <p class="small">{cs.betterNote}</p>
                </div>
                <p class="label">{copy.practice.rate}</p>
                <div class="selfrate">
                  <For each={['right', 'close', 'miss']}>{(r) => <Button kind={r === 'right' ? 'primary' : 'quiet'} onClick={() => rate(r)}>{copy.practice.rates[r]}</Button>}</For>
                </div>
              </Show>
            </>
          )}
        </Show>
      </Show>
    </Show>
  );
}

// ---------- play the other side ----------
function Side(props) {
  const qs = sideQuestions(scenes(), store.peek(), props.rand);
  const [at, setAt] = createSignal(0);
  const [picked, setPicked] = createSignal(null);
  const [over, setOver] = createSignal(false);
  let right = 0;
  const q = () => qs[at()] || null;
  function pick(k) {
    if (picked() !== null) return;
    setPicked(k);
    if (q().options[k].right) right += 1;
  }
  function next() {
    setPicked(null);
    if (at() + 1 >= qs.length) { setOver(true); store.recordDrill('side', { score: right }); } else setAt(at() + 1);
  }
  return (
    <Show when={qs.length} fallback={<p>{copy.practice.empty}</p>}>
      <Show when={!over()} fallback={<Score score={copy.practice.score(right, qs.length)} again={props.again} />}>
        <Show when={q()} keyed>
          {(cq) => (
            <>
              <p class="drill__count">{copy.practice.round(at() + 1, qs.length) + ' · ' + cq.title}</p>
              <Them speaker={cq.speaker} text={cq.them} />
              <p class="drill__ask">{cq.ask}</p>
              <div class="drill__opts">
                <For each={cq.options}>
                  {(o, k) => (
                    <button type="button" class={['drill__opt', { 'is-right': picked() !== null && o.right, 'is-wrong': picked() === k() && !o.right }]} disabled={picked() !== null} onClick={() => pick(k())}>
                      {o.text}
                    </button>
                  )}
                </For>
              </div>
              <Show when={picked() !== null}>
                <div class="drill__why" role="status">
                  <b>{cq.options[picked()].right ? copy.practice.sideRight : copy.practice.sideWrong}</b>
                  <p>{cq.options[picked()].why}</p>
                  <Show when={!cq.options[picked()].right}><p>{cq.options.find((o) => o.right).why}</p></Show>
                </div>
                <div><Button onClick={next}>{at() + 1 >= qs.length ? copy.practice.finish : copy.practice.next}</Button></div>
              </Show>
            </>
          )}
        </Show>
      </Show>
    </Show>
  );
}
