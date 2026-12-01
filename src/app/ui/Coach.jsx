import { dynamic } from '@solidjs/web';
import One from './coach/One.jsx';
import Two from './coach/Two.jsx';
import Three from './coach/Three.jsx';
import Four from './coach/Four.jsx';
import { chosen } from './coach/index.js';

const FACES = { 1: One, 2: Two, 3: Three, 4: Four };

// The coach's face. Decorative: the grade is always in words beside it. The box is fixed by `size`, so a change of
// mood never moves anything. mood: neutral, best, fine, costly or cheer. size: 40, 64 or 96.
export default function Coach(props) {
  const Face = dynamic(() => FACES[chosen()] || One);
  return (
    <span class="coachface" style={{ width: props.size + 'px', height: props.size + 'px' }}>
      <Face mood={props.mood || 'neutral'} size={props.size} />
    </span>
  );
}
