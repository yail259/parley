// Endings (CASE.md section 5). Labels, "met the brief" sentences and colours are the CASE table, word for word.
import { E } from './core.js';
import { money } from './text.js';
import { letterLines } from './card.js';

const TABLE = {
  E1: ['Level and pay caught up.', 'Met the brief and reached the target.', 'green'],
  E2: ['A good deal, short of the target.', 'Met the brief.', 'green'],
  E3: ['Stayed on the signed part.', 'Met the brief.', 'green'],
  E4: ['Stayed on written commitments.', '', 'green'],
  E5: ['Stayed below your floor.', 'Did not meet the brief.', 'amber'],
  E14: ['Stayed on a close call.', 'Met the brief.', 'green'],
  E6: ['Unprotected.', 'This is what you got. It is not what you could count on when you chose.', 'amber'],
  E7: ['A figure and a promise.', '', 'amber'],
  E8: ['Waited on a freeze.', 'Did not meet the brief.', 'red'],
  E9: ['Left for the better offer.', 'Met the brief.', 'green'],
  E10: ['Left with more on the table.', '', 'amber'],
  E13: ['Left on a yes you did not mean.', '', 'amber'],
  E11: ['No offer on either side.', '', 'red'],
  E12: ['Signed nothing, changed nothing.', '', 'amber'],
};
export const ENDING_IDS = Object.keys(TABLE);
export const ENDING_LABEL = Object.fromEntries(ENDING_IDS.map((k) => [k, TABLE[k][0]]));

const WALK = { offer: 272000, nooffer: 250000 };
// Your walk-away over two years as it stood on the day you decided: the other offer as improved, or current pay.
export const walkOnDay = (s) => (s.mode === 'offer' ? 2 * E.haldenValue(s).v1 : WALK.nooffer);
export const walkInBrief = (s) => WALK[s.mode];
const slipStands = (s, l) => !!l && (l.subj || l.lvlslip) && !s.fixed;

export function endingId(s) {
  const two = s.v1 + s.v2;
  switch (s.end) {
    case 'stay': {
      if (s.variant === 'FREEZE') return 'E4';
      const w = walkOnDay(s);
      if (two <= w - E.TOL) return 'E5';
      if (two < w) return 'E14';
      const l = s.letter;
      const lead = l && l.lead && !(l.lvlslip && !s.fixed);
      return lead && s.base2 >= 145 ? 'E1' : 'E2';
    }
    case 'stayinterim': {
      const iv = E.letterValue(s.letter, true);
      return iv.v1 + iv.v2 <= walkOnDay(s) - E.TOL ? 'E6' : 'E3';
    }
    case 'unprot': return 'E6';
    case 'promise': return 'E7';
    case 'freezewait': return 'E8';
    case 'left': return 'E9';
    case 'lefttable': return 'E10';
    case 'both': return 'E13';
    case 'none': return 'E11';
    case 'soured': return 'E12';
    default: return null;
  }
}

const HALDEN_DAYS = { 4: 'four', 3: 'three', 2: 'two' };
function inWriting(s) {
  if (['left', 'lefttable', 'both'].includes(s.end)) return ['Halden: base of ' + money(s.hb) + ', ' + HALDEN_DAYS[s.hd] + ' days a week in the office.'];
  if (s.end === 'none') return ['Nothing. You withdrew from Halden on a spoken counter, and your base is still ' + money(125) + '.'];
  if (s.end === 'promise') return ['Nothing. A base of ' + money(s.base2) + ' was agreed aloud, with August as a spoken promise.'];
  if (s.end === 'freezewait' || !s.letter) return ['Nothing in writing.'];
  return letterLines(s, s.letter);
}

function epilogue(s, path) {
  const out = [];
  const l = s.letter;
  const stayed = ['stay', 'stayinterim', 'unprot', 'soured'].includes(s.end) && !!l;
  if (s.end === 'both') out.push("Halden's contract came back countersigned, with a start date. When Corrimal's letter was ready, Maya asked one question first: have you signed anything with them? You had. Tom withdrew the letter.");
  if (s.end === 'stayinterim') {
    const f = E.process(s);
    out.push('Tuesday 8 December: Finance answered. The full letter set base at ' + money(f.now) + (f.step === 'firm' ? ', with ' + money(f.stept) + ' from 1 September 2027' : '') + '.');
  }
  if (stayed) {
    const freeze = s.variant === 'FREEZE';
    const step = s.end === 'stayinterim' ? E.process(s).step : l.step;
    if (step === 'firm' && !freeze) out.push(slipStands(s, l) && l.subj ? 'Maya raised it. There was no room. It is on the list.' : '1 September 2027: the step was paid.');
    else if (step === 'cond') out.push('The three things were done. Tom signed.');
    else if (step === 'spoken' || step === 'weak') out.push('Maya raised it. There was no room. It is on the list.');
  }
  if (s.end === 'promise') out.push('Maya raised it. There was no room. It is on the list.');
  if (s.vendor && stayed) out.push('The vendor contracts were added to your objectives in January.');
  if ((s.end === 'left' || s.end === 'lefttable') && (s.lie === 'denied' || s.saidno)) out.push('Maya told Tom what you had told her.');
  if (path.includes('T24.b')) out.push('Monday: there was nothing. You started at Halden four weeks later.');
  return out;
}

const FREEZE_LEAD = {
  offer: 'There was no money this year, for anyone. In a run like this the choices are graded and the dollars are only reported. The best result available was the other job, on the best terms you could get from it.',
  nooffer: 'There was no money this year, for anyone. In a run like this the choices are graded and the dollars are only reported.',
};

// The part of the result that is written but not certain, in words. Null when everything counted is certain.
export function ifPaid(s) {
  const l = s.letter;
  if (!l || !['stay', 'stayinterim', 'unprot', 'soured'].includes(s.end)) return null;
  if (s.variant === 'FREEZE') return l.step === 'cond' || l.step === 'weak' ? money(l.stept) + ' from 1 July 2027, if the freeze lifts and it is paid' : null;
  if (l.step === 'firm' && l.subj && !s.fixed) return money(l.stept) + ' from 1 September 2027, if the budget allows';
  return null;
}

export function endingOf(s, path) {
  const id = endingId(s);
  if (!id) return null;
  let [label, metBrief, colour] = TABLE[id];
  if (id === 'E4') {
    if (s.mode === 'offer') { colour = 'amber'; metBrief = 'Below your floor. In a freeze this was the most Corrimal could write.'; }
    else metBrief = 'With no other offer, this is the best result there is in a freeze.';
  }
  if (id === 'E5' && (s.commit === 'cond' || s.commit === 'over') && !s.saidno) label = 'Stayed below your floor, and kept your word.';
  if (s.breach) {
    label = label.replace(/\.$/, '') + ', with a breach on the record.';
    if (colour === 'green') colour = 'amber';
  }
  return {
    id, label, metBrief, colour, breach: !!s.breach,
    inWriting: inWriting(s),
    v1: s.v1, base2: s.base2 * 1000, perYear: (s.v1 + s.v2) / 2,
    epilogue: epilogue(s, path),
    lead: s.variant === 'FREEZE' ? FREEZE_LEAD[s.mode] : null,
  };
}
