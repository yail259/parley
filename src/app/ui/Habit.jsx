import { createSignal, For, onSettled, Show } from 'solid-js';
import Icon from './Icon.jsx';

// The small habit pieces shared by the home screen and the end of a session: the streak mark, the goal ring,
// a skill bar, and a number that counts up once. All drawn for this project. Nothing here blocks practice.
export const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const COUNT_MS = 600;

// A number that runs from `from` to `to` once, after the screen has settled. With reduced motion it is `to` at once.
export function countUp(to, from, run, delay = 0) {
  const moving = run && from !== to && !calm();
  const [n, setN] = createSignal(moving ? from : to, { ownedWrite: true });
  if (moving) {
    onSettled(() => {
      let raf = 0;
      let t0 = 0;
      const tick = (t) => {
        if (!t0) t0 = t + delay;
        const k = Math.max(0, Math.min(1, (t - t0) / COUNT_MS));
        const eased = 1 - (1 - k) * (1 - k) * (1 - k);
        setN(Math.round(from + (to - from) * eased));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    });
  }
  return n;
}

// The streak mark: a four-point spark on a disc. Lit when there is a streak.
export function StreakMark(props) {
  return (
    <span class={['streakmark', { 'is-lit': !!props.lit, 'is-fresh': !!props.fresh }]} aria-hidden="true">
      <Icon name="spark" />
    </span>
  );
}

// The daily goal as a ring. The words beside it always say the same thing.
export function GoalRing(props) {
  return (
    <svg class={['ring', { 'is-met': !!props.met, 'is-fresh': !!props.fresh }]} viewBox="0 0 36 36" aria-hidden="true">
      <circle class="ring__track" cx="18" cy="18" r="15" />
      <circle class="ring__fill" cx="18" cy="18" r="15" pathLength="100" style={{ '--to': String(100 - Math.round((props.ratio || 0) * 100)) }} />
      <Show when={props.met} fallback={<text class="ring__n" x="18" y="18">{props.done}</text>}>
        <path class="ring__check" d="M11.5 18.6l4.3 4.3 8.7-9.4" />
      </Show>
    </svg>
  );
}

// Five segments, filled continuously: `score` is 0 to 1 across the whole bar, so one strong move shows as half a
// segment. `from` is the score before this session, so the new part can fill in.
const part = (score, i) => Math.max(0, Math.min(1, (Number(score) || 0) * 5 - i));
export function SkillBar(props) {
  const from = () => (props.from === undefined ? props.score : props.from);
  return (
    <span class={['segs', { 'is-fresh': !!props.fresh }]} role="img" aria-label={props.label}>
      <For each={[0, 1, 2, 3, 4]}>
        {(i) => (
          <span
            class={['seg', { 'seg--on': part(props.score, i) > 0, 'seg--new': part(props.score, i) > part(from(), i) }]}
            style={{ '--f': String(part(props.score, i)), '--f0': String(part(from(), i)) }}
          />
        )}
      </For>
    </span>
  );
}

// The last seven days as dots, today last.
export function Week(props) {
  return (
    <ol class="week" aria-label={props.label}>
      <For each={props.days}>
        {(d) => (
          <li class={['week__day', { 'is-done': d.done, 'is-today': d.today }]}>
            <span class="week__dot" aria-hidden="true"><Show when={d.done}><Icon name="check" /></Show></span>
            <span class="week__letter" aria-hidden="true">{d.letter}</span>
          </li>
        )}
      </For>
    </ol>
  );
}

// A topic's progress as a ring: lessons done of how many, with the count in the middle (a tick when all are done).
// `from` is the share it showed last time, so the new part can fill in when `fresh` is set.
export function TopicRing(props) {
  const ratio = () => (props.of ? Math.max(0, Math.min(1, props.done / props.of)) : 0);
  const from = () => (props.from === undefined ? ratio() : Math.max(0, Math.min(1, props.from)));
  const all = () => props.of > 0 && props.done >= props.of;
  return (
    <svg class={['tring', { 'is-all': all(), 'is-fresh': !!props.fresh }]} viewBox="0 0 36 36" role="img" aria-label={props.label}>
      <circle class="tring__track" cx="18" cy="18" r="15" />
      <Show when={ratio() > 0}>
        <circle class="tring__fill" cx="18" cy="18" r="15" pathLength="100" style={{ '--to': String(100 - Math.round(ratio() * 100)), '--from': String(100 - Math.round(from() * 100)) }} />
      </Show>
      <Show when={all()} fallback={<text class="tring__n" x="18" y="18">{props.done + '/' + props.of}</text>}>
        <path class="tring__check" d="M11.5 18.6l4.3 4.3 8.7-9.4" />
      </Show>
    </svg>
  );
}
