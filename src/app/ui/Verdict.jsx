import { Match, Show, Switch } from 'solid-js';
import { VERDICT_LABEL } from '../../salary2/index.js';

// Never colour alone: each verdict has its own shape and glyph, and the word beside it.
// Strong: check in a circle. Defensible: half-filled ring. Mistake: cross in a circle.
// Breach: exclamation in an octagon. Best recovery: a turning arrow, in the Defensible colours.
export default function Verdict(props) {
  return (
    <span class={['verdict', 'v-' + props.verdict, { 'verdict--sm': props.size === 'sm', 'verdict--pop': !!props.pop }]}>
      <svg class="badge" viewBox="0 0 24 24" aria-hidden="true">
        <Show when={props.verdict === 'breach'} fallback={<circle class="badge__shape" cx="12" cy="12" r="11" />}>
          <path class="badge__shape" d="M8 1.2h8l6.8 6.8v8L16 22.8H8L1.2 16V8z" />
        </Show>
        <Switch>
          <Match when={props.verdict === 'strong'}>
            <path class="badge__glyph" stroke-width="2.6" d="M7 12.4l3.4 3.4L17 9" />
          </Match>
          <Match when={props.verdict === 'defensible'}>
            <circle class="badge__glyph" stroke-width="2.2" cx="12" cy="12" r="5.4" />
            <path class="badge__dot" d="M12 6.6a5.4 5.4 0 0 0 0 10.8z" />
          </Match>
          <Match when={props.verdict === 'mistake'}>
            <path class="badge__glyph" stroke-width="2.6" d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" />
          </Match>
          <Match when={props.verdict === 'breach'}>
            <path class="badge__glyph" stroke-width="2.8" d="M12 6.4v6.8" />
            <circle class="badge__dot" cx="12" cy="17.2" r="1.5" />
          </Match>
          <Match when={props.verdict === 'recovery'}>
            <path class="badge__glyph" stroke-width="2.4" d="M8 10.4h6a3.2 3.2 0 0 1 0 6.4h-2.4M10.6 7.6L7.8 10.4l2.8 2.8" />
          </Match>
        </Switch>
      </svg>
      <Show when={props.word !== false} fallback={<span class="vh">{VERDICT_LABEL[props.verdict]}</span>}>
        <span class="verdict__word">{VERDICT_LABEL[props.verdict]}</span>
      </Show>
    </span>
  );
}
