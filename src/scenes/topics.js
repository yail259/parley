// The topics. A topic is a folder under src/scenes with lessonN.js files in it. The folder name is the topic id.
// A topic shows on the home screen as soon as it has one lesson. COMING is a plain list of what is planned next:
// it is never a card and cannot be opened.
export const DEFAULT_TOPIC = 'salary';

export const TOPICS = [
  { id: 'custom', title: 'Your scenarios', blurb: 'Scenarios you made and uploaded. They stay in this browser.' },
  { id: 'salary', title: 'Pay and work', blurb: 'Ask for a raise, answer an offer, read the letter.' },
  { id: 'home', title: 'Home and housemates', blurb: 'Rent rises, and the people you live with.' },
  { id: 'family', title: 'Partners and family', blurb: 'Holidays, visits and favours, without the guilt.' },
  { id: 'friends', title: 'Friends', blurb: 'Money and plans with friends, kept friendly.' },
  { id: 'bills', title: 'Everyday services', blurb: 'Bills, faulty goods and tradies.' },
];

export const COMING = ['Clients and freelance work', 'Saying no at work', 'Neighbours'];

const ORDER = TOPICS.map((t) => t.id);
// Known topics in the order above, then any folder this file does not name yet, by name.
export function topicOrder(a, b) {
  const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
  if (ia >= 0 || ib >= 0) return (ia < 0 ? ORDER.length : ia) - (ib < 0 ? ORDER.length : ib);
  return a < b ? -1 : a > b ? 1 : 0;
}

// A folder with no entry above still gets a card: its name with a capital, and no blurb.
export function topicInfo(id) {
  const t = TOPICS.find((x) => x.id === id);
  if (t) return t;
  const name = String(id || '').replace(/[-_]+/g, ' ').trim();
  return { id, title: name ? name[0].toUpperCase() + name.slice(1) : '', blurb: '' };
}

// ---------- who is speaking ----------
// A lesson may name the other person at each move (speaker) and say who they are (roles: { Dan: 'a buyer' }).
export const DEFAULT_ROLES = { Maya: 'your manager' };
export const roleOf = (lesson, speaker) => (lesson && lesson.roles && typeof lesson.roles[speaker] === 'string' && lesson.roles[speaker]) || DEFAULT_ROLES[speaker] || '';

// Each speaker keeps one avatar colour. Four tones, by number: 0 sun, 1 teal, 2 coral, 3 violet.
export const TONES = 4;
const TONE_OF = { Maya: 0, Dan: 1, Priya: 2, Jo: 3, Sam: 1, Mia: 3, Alex: 1, Dad: 2, Kai: 3, Ben: 1, Grace: 2, Tony: 0 };
function ownTone(name) {
  if (Object.hasOwn(TONE_OF, name)) return TONE_OF[name];
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h % TONES;
}
// The speakers of a lesson in order of first appearance, each with a tone no earlier speaker of that lesson has.
export function speakersOf(lesson) {
  const names = [];
  for (const m of (lesson && lesson.moves) || []) { const s = m.speaker || 'Maya'; if (!names.includes(s)) names.push(s); }
  const used = [];
  return names.map((name) => {
    let tone = ownTone(name);
    for (let k = 0; k < TONES && used.includes(tone); k++) tone = (tone + 1) % TONES;
    used.push(tone);
    return { name, initial: name ? name[0].toUpperCase() : '?', tone, role: roleOf(lesson, name) };
  });
}
export function speakerInfo(lesson, name) {
  return speakersOf(lesson).find((s) => s.name === name) || { name, initial: name ? String(name)[0].toUpperCase() : '?', tone: ownTone(name), role: roleOf(lesson, name) };
}
