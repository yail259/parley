// The case picture: a calendar page, one marked day, a stack of coins. Original art made for this project.
export default function CasePicture(props) {
  return (
    <svg class={['spot', { 'spot--sm': props.size === 'sm' }]} viewBox="0 0 120 120" aria-hidden="true">
      <circle class="spot__blob" cx="56" cy="62" r="54" />
      <rect class="spot__page" x="20" y="26" width="62" height="68" rx="13" />
      <path class="spot__band" d="M20 39a13 13 0 0 1 13-13h36a13 13 0 0 1 13 13v9H20z" />
      <rect class="spot__ring" x="35" y="17" width="8" height="19" rx="4" />
      <rect class="spot__ring" x="59" y="17" width="8" height="19" rx="4" />
      <rect class="spot__day" x="30" y="57" width="13" height="10" rx="4" />
      <rect class="spot__day" x="48" y="57" width="13" height="10" rx="4" />
      <circle class="spot__due" cx="38" cy="80" r="9.5" />
      <rect class="spot__coin-edge" x="64" y="97" width="46" height="15" rx="7.5" />
      <rect class="spot__coin" x="64" y="92" width="46" height="15" rx="7.5" />
      <rect class="spot__coin-edge" x="69" y="82" width="46" height="15" rx="7.5" />
      <rect class="spot__coin" x="69" y="77" width="46" height="15" rx="7.5" />
      <rect class="spot__coin-edge" x="65" y="67" width="46" height="15" rx="7.5" />
      <rect class="spot__coin" x="65" y="62" width="46" height="15" rx="7.5" />
    </svg>
  );
}
