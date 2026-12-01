// One continuous rounded bar. The number of moves is not known in advance, so there are no segments.
export default function Progress(props) {
  const value = () => Math.max(0, Math.min(1, Number(props.value) || 0));
  return (
    <div
      class="progress"
      role="progressbar"
      aria-label={props.label}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={Math.round(value() * 100)}
    >
      <span class="progress__fill" style={{ '--p': String(value()) }} />
    </div>
  );
}
