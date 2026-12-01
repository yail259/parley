import { Match, Switch } from 'solid-js';

// Inline icons, all drawn for this project.
export default function Icon(props) {
  return (
    <svg class={['icon', props.class]} viewBox="0 0 24 24" stroke-width="2.2" aria-hidden="true">
      <Switch>
        <Match when={props.name === 'close'}><path stroke-width="2.4" d="M6 6l12 12M18 6L6 18" /></Match>
        <Match when={props.name === 'back'}><path stroke-width="2.4" d="M14.5 5.5L8 12l6.5 6.5" /></Match>
        <Match when={props.name === 'brief'}><rect x="5" y="3.5" width="14" height="17" rx="3" /><path d="M9 9h6M9 13h6M9 17h3" /></Match>
        <Match when={props.name === 'sun'}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></Match>
        <Match when={props.name === 'moon'}><path d="M20 14.2A8 8 0 0 1 9.8 4 8 8 0 1 0 20 14.2z" /></Match>
        <Match when={props.name === 'gear'}><circle cx="12" cy="12" r="3.2" /><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7" /></Match>
        <Match when={props.name === 'spark'}><path class="icon--fill" d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3-2.3 7.2-2.3-7.2L2.5 12l7.2-2.3z" /></Match>
        <Match when={props.name === 'star'}><path class="icon--fill" d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7z" /></Match>
        <Match when={props.name === 'check'}><path stroke-width="2.6" d="M5.5 12.5l4.2 4.2L18.5 8" /></Match>
        <Match when={props.name === 'print'}><path d="M7 8V4h10v4M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 5 8h14a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 19 17h-2" /><rect x="7" y="13.5" width="10" height="6.5" rx="1" /></Match>
        <Match when={props.name === 'chevron'}><path d="M6 9l6 6 6-6" /></Match>
        <Match when={props.name === 'question'}><path d="M9 9.2a3.1 3.1 0 1 1 4.9 2.5c-1.1.8-1.9 1.3-1.9 2.6" /><circle class="icon--fill" cx="12" cy="17.8" r="1.3" /></Match>
      </Switch>
    </svg>
  );
}
