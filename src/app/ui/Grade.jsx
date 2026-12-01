import { Match, Show, Switch } from 'solid-js';
import { GRADE_LABEL, NOT_HONEST } from '../../salary2/index.js';

// Never colour alone: each grade has its own shape, and the word is always beside it.
// Best: a check in a circle. Fine: a half-filled ring. Costly: a cross in a circle. Not honest: an exclamation in an octagon.
const TONE = { best: 'strong', fine: 'defensible', costly: 'mistake', nothonest: 'breach' };
export const toneOf = (grade, notHonest) => TONE[notHonest ? 'nothonest' : grade] || 'strong';

export default function Grade(props) {
  const kind = () => (props.flag ? 'nothonest' : props.grade);
  const word = () => (props.flag ? NOT_HONEST : GRADE_LABEL[props.grade]);
  return (
    <span class={['grade', 'v-' + TONE[kind()], { 'grade--sm': props.size === 'sm', 'grade--chip': !!props.chip, 'grade--pop': !!props.pop }]}>
      <svg class="badge" viewBox="0 0 24 24" aria-hidden="true">
        <Show when={kind() === 'nothonest'} fallback={<circle class="badge__shape" cx="12" cy="12" r="11" />}>
          <path class="badge__shape" d="M8 1.2h8l6.8 6.8v8L16 22.8H8L1.2 16V8z" />
        </Show>
        <Switch>
          <Match when={kind() === 'best'}>
            <path class="badge__glyph" stroke-width="2.6" d="M7 12.4l3.4 3.4L17 9" />
          </Match>
          <Match when={kind() === 'fine'}>
            <circle class="badge__glyph" stroke-width="2.2" cx="12" cy="12" r="5.4" />
            <path class="badge__dot" d="M12 6.6a5.4 5.4 0 0 0 0 10.8z" />
          </Match>
          <Match when={kind() === 'costly'}>
            <path class="badge__glyph" stroke-width="2.6" d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" />
          </Match>
          <Match when={kind() === 'nothonest'}>
            <path class="badge__glyph" stroke-width="2.8" d="M12 6.4v6.8" />
            <circle class="badge__dot" cx="12" cy="17.2" r="1.5" />
          </Match>
        </Switch>
      </svg>
      <span class="grade__word">{props.n !== undefined ? props.n + ' ' : ''}{props.lower ? word().toLowerCase() : word()}</span>
    </span>
  );
}
