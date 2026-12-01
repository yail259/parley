import { justMoved } from '../router.js';

// primary: the chunky ledge button. quiet: the violet outline button. plain: text only. danger: a destructive primary.
// A disabled button keeps its box and its place in the tab order (aria-disabled), so focus and layout never jump.
// One press does one thing: the second click of a double click is ignored, and so is any press in the first 450 ms
// after the screen changed (a double tap on the button that sat in the same place on the screen before).
export default function Button(props) {
  return (
    <button
      type={props.type || 'button'}
      class={['btn', 'btn--' + (props.kind || 'primary'), props.class]}
      aria-disabled={props.disabled ? 'true' : undefined}
      aria-label={props.label}
      data-act={props.act}
      ref={(el) => props.btnRef && props.btnRef(el)}
      onMouseDown={(e) => { if (e.detail > 1) e.preventDefault(); }}
      onKeyDown={(e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }}
      onClick={(e) => {
        if (props.disabled) { e.preventDefault(); return; }
        if (e.detail > 1 || justMoved()) { e.preventDefault(); return; }
        if (props.onClick) props.onClick(e);
      }}
    >
      {props.children}
    </button>
  );
}
