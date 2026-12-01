import { createEffect, createUniqueId } from 'solid-js';
import Icon from './Icon.jsx';
import { copy } from '../copy.js';

// A native modal dialog. `drawer` slides in from the right on wide screens and from the bottom on phones.
// The header is fixed, so Close never scrolls away. A press that starts on the dimmed page closes it;
// selecting text and letting go outside does not. The page behind cannot scroll (the document never scrolls).
export default function Dialog(props) {
  const id = createUniqueId();
  let el;
  let downOn = null;
  let shownAt = -Infinity;
  const OPEN_GUARD_MS = 350;   // the second click of a double click on the button that opened it must not close it
  createEffect(
    () => !!props.open,
    (open) => {
      if (!el) return;
      if (open && !el.open) { el.showModal(); shownAt = performance.now(); }
      else if (!open && el.open) el.close();
    },
  );
  return (
    <dialog
      ref={el}
      class={['dialog', { 'dialog--drawer': !!props.drawer }]}
      aria-labelledby={id}
      onPointerDown={(e) => { downOn = e.target; }}
      onClick={(e) => {
        const onBackdrop = e.target === el && (downOn === el || downOn === null);
        downOn = null;
        if (onBackdrop && e.detail <= 1 && performance.now() - shownAt > OPEN_GUARD_MS) el.close();
      }}
      onClose={() => { if (props.open && props.onClose) props.onClose(); }}
    >
      <div class="dialog__head">
        <h2 class="dialog__title" id={id}>{props.title}</h2>
        <button class="iconbtn" type="button" autofocus aria-label={props.closeLabel || copy.dialog.close} onClick={() => el.close()}>
          <Icon name="close" />
        </button>
      </div>
      <div class="dialog__body">{props.children}</div>
    </dialog>
  );
}
