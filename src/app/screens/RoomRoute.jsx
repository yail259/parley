import Room from './Room.jsx';
import SceneRoom from './SceneRoom.jsx';
import { store } from '../store.js';

// The room for the run that is open: a hand-written lesson has its own room, everything else is the room as it was.
// Decided once, when the screen opens: a run never changes kind while its room is on screen.
export default function RoomRoute(props) {
  const r = store.peek().run;
  if (r && r.scene) return <SceneRoom route={props.route} />;
  return <Room route={props.route} />;
}
