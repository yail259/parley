// The lessons the screens show, topic by topic. In the first topic a hand-written lesson (src/scenes) takes the place of
// the generated lesson with the same number as soon as its file exists. Every other topic is hand-written only.
import { units } from '../salary2/index.js';
import { scenes, sceneByUnit, sceneByN, sceneTopics, unitOf, canonUnit, topicOf } from '../scenes/index.js';
import { COMING, DEFAULT_TOPIC, topicInfo, topicOrder } from '../scenes/topics.js';
import { ahead, isTree } from '../scenes/engine.js';
// The number of moves to show for a lesson: a tree's main line (every pick Best), or every move of a line.
const moveCount = (s) => (isTree(s) ? ahead(s, 0) : s.moves.length);

const OLD = units().filter((u) => u.kind === 'lesson');
const card = (s, topic) => ({ id: unitOf(s), n: s.n, title: s.title, skill: s.card || s.skill || '', moves: moveCount(s), minutes: s.minutes, scene: true, topic, boss: !!s.boss, endings: Array.isArray(s.endings) ? s.endings.length : 0 });

// The first topic's path: seven lessons, hand-written where the file exists.
export function lessonPath() {
  const ns = [...new Set([...OLD.map((u) => u.n), ...scenes(DEFAULT_TOPIC).map((l) => l.n)])].sort((a, b) => a - b);
  return ns.map((n) => {
    const s = sceneByN(n);
    if (s) return card(s, DEFAULT_TOPIC);
    return { ...OLD.find((u) => u.n === n), scene: false, topic: DEFAULT_TOPIC };
  });
}

// The lessons of one topic, in order.
export function topicPath(topic) {
  if (topic === DEFAULT_TOPIC) return lessonPath();
  return scenes(topic).map((s) => card(s, topic));
}

// Every topic that can be opened, in display order, with its lessons.
export function topicList() {
  const ids = [...new Set([DEFAULT_TOPIC, ...sceneTopics()])].sort(topicOrder);
  return ids.map((id) => ({ ...topicInfo(id), lessons: topicPath(id) })).filter((t) => t.lessons.length > 0);
}
export const knownTopic = (id) => topicList().some((t) => t.id === id);
export const comingNext = () => COMING.slice();

// The topic a unit belongs to. The generated lessons and the whole conversation are the first topic's.
export function topicOfUnitId(unitId) {
  const s = sceneByUnit(unitId);
  return s ? topicOf(s) : DEFAULT_TOPIC;
}

// The unit to open for an id: a generated lesson whose number now has a hand-written lesson opens that one, and an id
// saved before there were topics opens the lesson it meant.
export function currentUnit(id) {
  const old = OLD.find((u) => u.id === id);
  const s = old ? sceneByN(old.n) : null;
  return s ? unitOf(s) : canonUnit(id);
}

export const knownUnit = (id) => id === 'capstone' || OLD.some((u) => u.id === id) || !!sceneByUnit(id);

// The brief of a hand-written lesson, in the shape the brief page draws.
export function sceneBrief(unitId) {
  const s = sceneByUnit(unitId);
  if (!s) return null;
  const topic = topicOf(s);
  return {
    unitId: unitOf(s), kind: 'scene', title: s.title, n: s.n, of: topicPath(topic).length, skill: s.skill || '', moves: moveCount(s), minutes: s.minutes, boss: !!s.boss,
    endings: Array.isArray(s.endings) ? s.endings.map((e) => ({ id: e.id, tone: e.tone, title: e.title })) : [],
    topic: topicInfo(topic), sitting: null, text: (s.brief || []).join('\n\n'), more: [], standing: [],
  };
}

// What comes after lesson n of the first topic in the generated game: the next lesson on the path, or the whole conversation.
export function afterLesson(n) {
  const nx = lessonPath().find((l) => l.n === n + 1);
  return nx ? { kind: 'lesson', id: nx.id } : { kind: 'capstone', id: 'capstone' };
}

// What comes after a hand-written lesson: the next lesson of its topic, or home when the topic has no more.
export function afterUnit(unitId) {
  const topic = topicOfUnitId(unitId);
  const path = topicPath(topic);
  const i = path.findIndex((l) => l.id === currentUnit(unitId));
  const nx = i >= 0 ? path[i + 1] : null;
  return nx ? { kind: 'lesson', id: nx.id, topic } : { kind: 'home', id: null, topic };
}
