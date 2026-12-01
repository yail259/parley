// The frame every screen sits in: a fixed top bar, one scrolling area, a slot for the coach sheet, a fixed dock.
// The grid rows are constants, so nothing in the frame moves between states. A screen whose main button sits in the page
// (home, a topic) has no dock: noDock leaves the row out.
export default function Shell(props) {
  return (
    <div class={['shell', { 'shell--nodock': !!props.noDock }]} data-tone={props.tone || undefined} ref={(el) => props.shellRef && props.shellRef(el)}>
      <header class="top">{props.top}</header>
      <main class="scroll" tabindex="-1" ref={(el) => props.scrollRef && props.scrollRef(el)}>
        <div class="col">{props.children}</div>
      </main>
      <div class="sheet-slot">{props.sheet}</div>
      {props.noDock ? null : (
        <footer class="dock">
          <div class={['dock__in', props.dockClass]}>{props.dock}</div>
        </footer>
      )}
    </div>
  );
}
