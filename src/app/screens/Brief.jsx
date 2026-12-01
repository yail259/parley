import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Dialog from '../ui/Dialog.jsx';
import Coach from '../ui/Coach.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { brief } from '../../salary2/index.js';
import { store } from '../store.js';
import { go, replace } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { currentUnit, knownUnit, sceneBrief, topicList, topicOfUnitId } from '../lessons.js';
import { nextUp } from '../progress.js';
import { topicInfo } from '../../scenes/topics.js';
import { isSceneUnit } from '../../scenes/index.js';

const known = knownUnit;

// The words of a brief, shared by the page and by the drawer in the room: the meta line, the skill, the text
// (or "Where things stand" for a later capstone sitting). `data` is engine.brief(...).
export function BriefText(props) {
  const d = () => props.data;
  const later = () => d().standing.length > 0;
  return (
    <div class="briefpage">
      <div class="lead">
        <Coach size={64} mood="neutral" />
        <div class="lead__text">
          <Show when={d().topic}><p class="eyebrow briefpage__topic">{d().topic.title}</p></Show>
          <p class="briefpage__meta">{d().kind === 'scene' ? copy.brief.sceneMeta(d().n, d().of, d().moves, d().minutes) : d().kind === 'lesson' ? copy.brief.lessonMeta(d().n, d().of, d().moves, d().minutes) : copy.brief.sittingMeta(d().sitting.label, d().sitting.max, d().minutes)}</p>
          <Show when={d().skill}><p class="briefpage__skill">{d().skill}</p></Show>
        </div>
      </div>
      <Show when={later()} fallback={<div class="briefpage__text"><For each={d().text.split(/\n\s*\n/)}>{(p) => <p>{p}</p>}</For></div>}>
        <div class="briefpage__text">
          <h2 class="label">{copy.brief.standing}</h2>
          <ul class="plain"><For each={d().standing}>{(line) => <li>{line}</li>}</For></ul>
        </div>
      </Show>
    </div>
  );
}

export function MoreBlocks(props) {
  return (
    <div class="moreblocks">
      <For each={props.more}>
        {(m) => (
          <section class="moreblock">
            <h3 class="label">{m.label}</h3>
            <p>{m.text}</p>
          </section>
        )}
      </For>
    </div>
  );
}

// The brief as a page, before play (REBUILD-SPEC 5.2). One screen, one "More" link, one tap to the meeting.
export default function Brief(props) {
  const st = () => store.state();
  // "#/brief" alone goes to the next lesson not yet done.
  const fallback = () => { const u = nextUp(st(), topicList()); return u && u.unit ? u.unit : 'capstone'; };
  // A generated lesson whose number now has a hand-written lesson opens the hand-written one.
  const unitId = createMemo(() => (props.route.param && known(props.route.param) ? currentUnit(props.route.param) : fallback()));
  const open = () => st().run;
  const mine = () => !!open() && open().state.unit === unitId();
  const waiting = () => (unitId() === 'capstone' ? store.waiting() : null);
  const data = createMemo(() => {
    if (isSceneUnit(unitId())) return sceneBrief(unitId());
    if (mine()) return brief(open().state);
    const w = waiting();
    if (w) return brief(w.state);
    return brief(unitId(), { offer: st().settings.offer });
  });
  // Back goes to the topic the lesson belongs to.
  const topicId = () => topicOfUnitId(unitId());
  const more = () => props.route.sub === 'more';
  let openedHere = false;
  const openMore = () => { openedHere = true; go(paths.briefMoreOf(unitId())); };
  const closeMore = () => { if (openedHere) { openedHere = false; history.back(); } else replace(paths.briefOf(unitId())); };
  const [asking, setAsking] = createSignal(false);

  function begin() {
    setAsking(false);
    if (store.peek().run) store.abandonRun();
    const w = waiting();
    if (!(w && store.continueCapstone(w.id))) store.startUnit(unitId(), { now: new Date() });
    go(paths.room);
  }
  function start() {
    if (mine()) { go(paths.room); return; }
    if (store.peek().run) { setAsking(true); return; }   // another unit is open: ask before putting it away
    begin();
  }

  onSettled(() => { if (props.route.param && !known(props.route.param)) replace(paths.brief); });

  return (
    <>
      <Shell
        top={<TopBar title={data().title} back={{ label: copy.brief.backTopic(topicInfo(topicId()).title), href: paths.topicOf(topicId()) }} right={<ThemeToggle />} />}
        dock={<Button onClick={start}>{mine() ? copy.brief.backToMeeting : copy.brief.start}</Button>}
      >
        <div class="page page--brief" data-unit={unitId()}>
          <BriefText data={data()} />
          <Show when={data().more.length}>
            <div class="briefpage__more">
              <button class="link" type="button" onClick={openMore}>{copy.brief.more}</button>
            </div>
          </Show>
        </div>
      </Shell>
      <Dialog drawer open={more()} title={copy.brief.moreTitle} onClose={closeMore}>
        <MoreBlocks more={data().more} />
      </Dialog>
      <Dialog open={asking()} title={copy.start.dialogTitle} onClose={() => setAsking(false)}>
        <p>{copy.start.dialogText}</p>
        <div class="dialog__actions">
          <Button kind="quiet" onClick={() => setAsking(false)}>{copy.start.dialogNo}</Button>
          <Button onClick={begin}>{copy.start.dialogYes}</Button>
        </div>
      </Dialog>
    </>
  );
}
