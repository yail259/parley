// The registry of screens (REBUILD-SPEC section 5).
import Home from './screens/Home.jsx';
import Topic from './screens/Topic.jsx';
import Brief from './screens/Brief.jsx';
import Room from './screens/RoomRoute.jsx';
import Debrief from './screens/Debrief.jsx';
import Moves from './screens/Moves.jsx';
import Methods from './screens/Methods.jsx';
import Worksheet from './screens/Worksheet.jsx';
import Settings from './screens/Settings.jsx';
import NotFound from './screens/NotFound.jsx';
import Custom from './screens/Custom.jsx';
import Practice from './screens/Practice.jsx';
import Drill from './screens/Drill.jsx';

export const routes = { home: Home, topic: Topic, brief: Brief, room: Room, debrief: Debrief, moves: Moves, methods: Methods, worksheet: Worksheet, settings: Settings, custom: Custom, practice: Practice, drill: Drill, notfound: NotFound };
export const paths = {
  home: '#/', brief: '#/brief', room: '#/room', roomBrief: '#/room/brief', debrief: '#/debrief', methods: '#/methods', worksheet: '#/worksheet', settings: '#/settings', custom: '#/custom', practice: '#/practice',
  drillOf: (kind) => '#/drill/' + encodeURIComponent(kind),
  topicOf: (topicId) => '#/topic/' + encodeURIComponent(topicId),
  briefOf: (unitId) => '#/brief/' + encodeURIComponent(unitId),
  briefMoreOf: (unitId) => '#/brief/' + encodeURIComponent(unitId) + '/more',
  debriefOf: (runId) => '#/debrief/' + encodeURIComponent(runId),
  movesOf: (runId, n) => '#/moves/' + encodeURIComponent(runId) + (n ? '/' + n : ''),
};
