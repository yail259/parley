// Story documents shown inside the conversation: the letter beside Thursday's list, and the decision card (BUILD-SPEC 2.8).
// Also the plain-words description of a letter, shared with the endings.
import { letterValue, haldenValue, oneoffAmt, ALLOW, LEADVAL, OFFICE_DAY } from './model/engine.js';
import { money } from './text.js';

const slipOn = (s) => !s.fixed; // a wrong line still stands until Dev has reissued the letter

// One line of a package or letter, in words. `x` is a package (what Maya listed) or a letter. `isLetter` adds what only a letter can say.
export function stepWords(s, x, isLetter) {
  const freeze = s.variant === 'FREEZE';
  if (freeze) {
    if (x.step === 'cond') return money(x.stept) + ' from 1 July 2027, with three named conditions, Tom deciding, subject to the freeze lifting';
    if (x.step === 'weak') return 'A July figure, subject to budget and nothing else';
    if (x.step === 'spoken') return 'Nothing written about July. A spoken promise.';
    return 'Nothing about July';
  }
  if (x.step === 'firm') return money(x.stept) + ' from 1 September 2027' + (isLetter && x.subj && slipOn(s) ? ', subject to budget' : '');
  if (x.step === 'pending') return money(x.stept) + ' from 1 September 2027, waiting on Finance';
  if (x.step === 'cond') return 'A review on 1 September 2027 against three named things, Tom deciding. No figure.';
  if (x.step === 'spoken') return 'Not written. August is a spoken promise.';
  return 'None';
}
export function levelWords(s, x, isLetter) {
  if (!x.lead) return 'Senior, unchanged';
  return isLetter && x.lvlslip && slipOn(s) ? 'Lead, to be confirmed at the August review' : 'Lead';
}
const backdate = (now) => (now >= 135 ? 2500 : now >= 130 ? 1250 : 0);
export const onceAmount = (x) => (x.oneoff ? oneoffAmt(x.now) : x.lieu ? Math.min(2500, oneoffAmt(x.now)) : 0);
export function onceWords(x) {
  const n = onceAmount(x);
  if (!n) return 'None';
  return money(n) + (x.oneoff ? '' : ', in place of back-pay');
}
function rowsOf(s, x, isLetter) {
  return {
    base: money(x.now),
    step: stepWords(s, x, isLetter),
    level: levelWords(s, x, isLetter),
    back: x.bd ? 'Back to 1 September 2026' : (isLetter && x.struckBd ? 'Not included' : 'None'),
    allow: x.allow ? money(ALLOW) + ' a year' : 'None',
    once: isLetter ? onceWords(x) : (x.oneoff ? 'A recognition payment' : x.inlieu ? 'A one-off in place of back-pay, if back-pay is refused' : 'None'),
    review: isLetter && x.aug ? 'Not eligible for the next August review' : 'Nothing said',
  };
}
const LABELS = [['base', 'Base now'], ['step', 'A later step'], ['level', 'Level'], ['back', 'Back-pay for the late review'], ['allow', 'On-call allowance'], ['once', 'One-off payment'], ['review', 'Review clause']];

// What is in writing, as a list of plain sentences (used on the ending screen).
export function letterLines(s, l) {
  const r = rowsOf(s, l, true);
  const out = ['Base of ' + r.base + ' now.'];
  if (!['None', 'Nothing about July', 'Not written. August is a spoken promise.', 'Nothing written about July. A spoken promise.'].includes(r.step)) out.push(/^A\$/.test(r.step) ? 'Base of ' + r.step + '.' : r.step.replace(/\.?$/, '.'));
  out.push(!l.lead ? 'No change of level.' : l.lvlslip && slipOn(s) ? 'The Lead level, to be confirmed at the August review.' : 'The Lead level.');
  if (l.bd) out.push('Back-pay to 1 September 2026.');
  if (l.allow) out.push('The on-call allowance, ' + r.allow + '.');
  if (onceAmount(l)) out.push('A one-off payment of ' + r.once + '.');
  if (l.aug) out.push('A line saying you are not eligible for the next August review.');
  if (l.interim) out.push("This is Tom's part only. Finance had not answered.");
  return out;
}

// Until the letter has been read, the screen shows only your own note of what Maya listed. The letter's lines are
// not shown: the screen says the letter is unread, and a card that printed it would say the opposite.
// summary: the list in one line, shown while the note is folded.
function noteCard(s) {
  const listed = rowsOf(s, s.pkg, false);
  const p = s.pkg, freeze = s.variant === 'FREEZE';
  const bits = [money(p.now) + ' now', p.lead ? 'Lead' : 'no change of level'];
  if (p.step === 'firm') bits.push(money(p.stept) + ' from September');
  else if (p.step === 'cond') bits.push(freeze ? 'a July letter with conditions' : 'a review next August');
  else if (p.step === 'weak') bits.push('July, subject to budget');
  if (p.allow) bits.push('on-call allowance');
  if (p.oneoff || p.inlieu) bits.push('a one-off');
  if (p.bd) bits.push('back-pay');
  // The sum behind "worth about ... a year" on the screen that asks if you are staying, so the figure can be checked.
  let foot = '';
  if (!freeze && s.mode === 'offer') {
    const v = letterValue({ ...p }, true);
    const counts = [];
    if (p.lead) counts.push('the Lead level as ' + money(LEADVAL) + ' a year');
    if (p.allow) counts.push('on-call as ' + money(ALLOW) + ' a year');
    if (p.oneoff) counts.push('the one-off as ' + money(oneoffAmt(p.now)) + ' (once)');
    if (p.bd && backdate(p.now)) counts.push('back-pay as ' + money(backdate(p.now)) + ' (once)');
    const list = counts.length > 1 ? counts.slice(0, -1).join(', ') + ' and ' + counts[counts.length - 1] : counts.join('');
    foot = 'Worth to you a year, as listed: the average of the first two years, ' + money(v.v1) + ' then ' + money(v.v2) + '.' + (list ? ' That counts ' + list + '.' : '');
  }
  return { kind: 'note', title: 'Your note of what Maya listed', summary: bits.join(', '), foot, columns: ['Maya listed', ''], rows: LABELS.filter(([k]) => k !== 'review').map(([k, label]) => ({ label, listed: listed[k], letter: '', differs: false })) };
}

function letterCard(s) {
  if (!s.read && s.pkg && !s.letter.interim) return noteCard(s);
  const listed = s.pkg ? rowsOf(s, s.pkg, false) : null;
  const letter = rowsOf(s, s.letter, true);
  const mark = true;
  return {
    kind: 'letter',
    title: s.letter.interim ? "Tom's email, beside what Maya listed" : 'The letter, beside what Maya listed',
    columns: ['Maya listed', s.letter.interim ? "Tom's email says" : 'The letter says'],
    rows: LABELS.map(([k, label]) => {
      const a = listed ? listed[k] : '', b = letter[k];
      const same = a === b || (k === 'once' && ((a === 'None') === (b === 'None'))) || (k === 'review' && b === 'Nothing said');
      return { label, listed: a, letter: b, differs: mark && !same };
    }),
  };
}

function decisionCard(s) {
  const l = s.letter;
  // An unread letter is shown as you believe it to be (as listed). What it really says is only known once it is read.
  const asRead = !s.read || s.fixed || !(l && (l.subj || l.lvlslip));
  const v = letterValue(l, asRead);
  const h = haldenValue(s);
  const lead = l && l.lead && !(l.lvlslip && !asRead);
  const repeats = [];
  if (l && l.allow) repeats.push('On-call allowance, ' + money(ALLOW));
  if (lead) repeats.push('The Lead level, worth ' + money(LEADVAL) + ' to you');
  const once = [];
  if (l && l.bd && backdate(l.now)) once.push('Back-pay, ' + money(backdate(l.now)));
  if (l && onceAmount(l)) once.push('A one-off, ' + onceWords(l).replace(', in place of back-pay', ''));
  const extraDays = s.hd - 2;
  return {
    kind: 'decision',
    title: 'Both employers, side by side',
    columns: [!l ? 'Corrimal, with nothing in writing' : l.interim ? "Corrimal, on Tom's email" : s.read ? 'Corrimal, as you have read it' : 'Corrimal, as Maya listed it (letter not read)', 'Halden, as it stands today'],
    // Three rows on the screen, one figure each. The working is behind the Brief button (more).
    rows: [
      { label: 'Base now', a: money(l ? l.now : 125), b: money(s.hb) },
      { label: 'Base in a year', a: money(v.base2), b: money(s.hb) },
      { label: 'Worth to you a year', a: money((v.v1 + v.v2) / 2), b: money((h.v1 + h.v2) / 2) },
    ],
    // The sum behind the last row, in one line, so the figure can be checked against what the letter says.
    foot: 'Worth to you a year is the average of the first two years. Corrimal: ' + money(v.v1) + ' then ' + money(v.v2) + (lead ? ', counting the Lead level as ' + money(LEADVAL) + ' a year' : '') + '. Halden: ' + money(h.v1) + ' each year.',
    more: {
      title: 'How "worth to you a year" is worked out',
      rows: [
        { label: 'What repeats each year', a: repeats.length ? repeats.join('. ') : 'Nothing extra', b: extraDays > 0 ? (extraDays === 1 ? 'One extra office day' : 'Two extra office days') + ', which you count as ' + money(-OFFICE_DAY * extraDays) : 'Nothing extra' },
        { label: 'What is paid once', a: once.length ? once.join('. ') : 'Nothing', b: 'Nothing' },
        { label: 'Average a year over the first two years', a: money((v.v1 + v.v2) / 2), b: money((h.v1 + h.v2) / 2) },
      ],
    },
  };
}

export function cardOf(s) {
  if (s.turn === 'T23') {
    if (s.mode === 'offer' && s.halive) return decisionCard(s);
    return s.letter ? letterCard(s) : null;
  }
  if ((s.turn === 'T22' || s.turn === 'T21') && s.letter) return letterCard(s);
  // Once Maya has written the list up, your note of it is on hand (folded) until the letter comes.
  if (['T15', 'T16', 'T16b', 'T20'].includes(s.turn) && s.pkg) return noteCard(s);
  return null;
}
