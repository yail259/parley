// The registry of hand-written lessons. A file src/scenes/<topic>/lessonN.js appears here as soon as it exists,
// grouped by topic (the folder) and in order of n.
// Under Vite the files are found at build time. Outside Vite (node tests, scripts) nothing is found, and the caller
// hands the lessons in with setScenes().
import { DEFAULT_TOPIC, topicOrder } from './topics.js';
import { CUSTOM_TOPIC, clearScenarios, storedScenarios } from './scenario.js';

let found = {};
try {
  found = import.meta.glob('./*/lesson*.js', { eager: true });
} catch {
  found = {};
}

const usable = (l) => !!l && typeof l === 'object' && typeof l.id === 'string' && Number.isFinite(l.n) && Array.isArray(l.moves) && l.moves.length > 0;

// topic -> its lessons in order of n. The topic of a lesson is kept beside it, not inside it: lesson files do not name their folder.
let byTopic = new Map();
let topicOfLesson = new WeakMap();
let list = [];

function fill(groups) {
  byTopic = new Map();
  topicOfLesson = new WeakMap();
  for (const topic of Object.keys(groups).sort(topicOrder)) {
    const lessons = (groups[topic] || []).filter(usable).slice().sort((a, b) => a.n - b.n);
    if (!lessons.length) continue;
    byTopic.set(topic, lessons);
    for (const l of lessons) topicOfLesson.set(l, topic);
  }
  list = [...byTopic.values()].flat();
}

let groups = {};
for (const [file, mod] of Object.entries(found)) {
  const m = /^\.\/([^/]+)\/lesson\d+\.js$/.exec(file);
  if (m) (groups[m[1]] = groups[m[1]] || []).push((mod && mod.default) || null);
}
// Scenarios the player uploaded live in their browser, not in src/scenes. They are read in before anything else asks.
groups[CUSTOM_TOPIC] = storedScenarios();
fill(groups);

// Reads the uploaded scenarios again, after one is added or removed.
export function refreshCustom(lessons = storedScenarios()) {
  groups = { ...groups, [CUSTOM_TOPIC]: lessons };
  fill(groups);
}

// "Reset everything": the uploaded scenarios go too, from the browser and from the lists on screen.
export function forgetCustom() {
  clearScenarios();
  refreshCustom([]);
}

export const UNIT_PREFIX = 'scene-';
export const isSceneUnit = (unitId) => typeof unitId === 'string' && unitId.startsWith(UNIT_PREFIX);
export const topicOf = (lesson) => topicOfLesson.get(lesson) || DEFAULT_TOPIC;
// A unit id names the topic and the lesson, so two topics can each have a lesson called "opening".
export const unitOf = (lesson) => UNIT_PREFIX + topicOf(lesson) + '-' + lesson.id;
// The id a lesson of the first topic had before there were topics: "scene-<id>". Saved data may still hold it.
const oldUnitOf = (lesson) => UNIT_PREFIX + lesson.id;

// Every lesson, or the lessons of one topic.
export const scenes = (topic) => (topic === undefined ? list : byTopic.get(topic) || []);
// The topics that have at least one lesson, in display order.
export const sceneTopics = () => [...byTopic.keys()];

export function sceneByUnit(unitId) {
  if (!isSceneUnit(unitId)) return null;
  return list.find((l) => unitOf(l) === unitId) || scenes(DEFAULT_TOPIC).find((l) => oldUnitOf(l) === unitId) || null;
}
// The current id for a unit id, old or new. An id no lesson answers to comes back as it is.
export function canonUnit(unitId) {
  const l = sceneByUnit(unitId);
  return l ? unitOf(l) : unitId;
}
export const topicOfUnit = (unitId) => { const l = sceneByUnit(unitId); return l ? topicOf(l) : null; };
export const sceneByN = (n, topic = DEFAULT_TOPIC) => scenes(topic).find((l) => l.n === n) || null;

// For tests and scripts, which run outside Vite. A list is the first topic's lessons; an object is { topic: lessons }.
export function setScenes(lessons) {
  fill(Array.isArray(lessons) || !lessons ? { [DEFAULT_TOPIC]: lessons || [] } : lessons);
}
