import { Show } from 'solid-js';
import Icon from './Icon.jsx';

// Left control (a way back, or nothing), the screen title, a right slot.
export default function TopBar(props) {
  return (
    <div class="top__in top__in--page">
      <Show when={props.back}>
        <a class="iconbtn top__lead" href={props.back.href} aria-label={props.back.label}>
          <Icon name="back" />
        </a>
      </Show>
      <h1 class="top__title" tabindex="-1">{props.title}</h1>
      {props.children}
      <div class="top__right">{props.right}</div>
    </div>
  );
}
