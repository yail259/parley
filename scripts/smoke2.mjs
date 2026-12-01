// A real-browser run of the built app (BUILD-SPEC 7): play sessions to the debrief, check the habit numbers,
// the worksheet, print, settings and reset, and take screenshots.
// Run: node scripts/smoke2.mjs [--shots <folder>]     (after "npm run build")
// Playwright is not a dependency of the app. Point PLAYWRIGHT_FROM at a folder that has it in node_modules.
// The script serves dist from an in-process server on a free port and closes it before it exits.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(here, '../dist');
const args = process.argv.slice(2);
const SHOTS = args.includes('--shots') ? resolve(args[args.indexOf('--shots') + 1]) : null;
const FROM = process.env.PLAYWRIGHT_FROM || process.cwd();
const { chromium } = createRequire(join(FROM, 'package.json'))('playwright');
if (!existsSync(join(DIST, 'index.html'))) { console.error('No dist. Run "npm run build" first.'); process.exit(2); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.txt': 'text/plain', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = join(DIST, path === '/' ? 'index.html' : path);
    if (!file.startsWith(DIST)) throw new Error('outside');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const BASE = 'http://127.0.0.1:' + server.address().port;

let pass = 0;
const fails = [];
function check(name, cond, detail = '') {
  if (cond) pass += 1;
  else { fails.push(name + (detail ? ' :: ' + detail : '')); console.log('  FAIL ' + name + (detail ? ' :: ' + detail : '')); }
}
const KEY = 'the-negotiation-room';
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const DAY1 = new Date(2026, 10, 27, 10, 0, 0);
const DAY2 = new Date(2026, 10, 28, 9, 0, 0);
const LATER = new Date(2026, 11, 1, 9, 0, 0);

const browser = await chromium.launch();
const problems = [];
async function open({ width, height, scheme = 'light', reduced = false, time = DAY1, seed = null }) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => problems.push('requestfailed: ' + r.url()));
  await page.clock.setFixedTime(time);
  if (seed) {
    await page.goto(BASE + '/fonts/OFL-nunito.txt');
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, seed]);
  }
  return { context, page };
}
const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
const keys = (page) => page.evaluate(() => Object.keys(localStorage));
const textOf = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); return el ? el.innerText : ''; }, sel);
const pageText = (page) => page.evaluate(() => document.querySelector('.shell').innerText);
async function noSideScroll(page, name) {
  const r = await page.evaluate(() => {
    const m = document.querySelector('main.scroll');
    return { doc: document.documentElement.scrollWidth, win: innerWidth, main: m ? m.scrollWidth - m.clientWidth : 0, docH: document.documentElement.scrollHeight, winH: innerHeight };
  });
  check('no horizontal scroll: ' + name, r.doc <= r.win && r.main <= 0, JSON.stringify(r));
  check('the page itself does not scroll: ' + name, r.docH <= r.winH, JSON.stringify(r));
}
async function shot(page, name, full = false) {
  if (!SHOTS) return;
  await mkdir(SHOTS, { recursive: true });
  // Only the inner area scrolls, so a "full" shot makes the window tall enough to show all of it, then puts it back.
  const size = page.viewportSize();
  const media = await page.evaluate(() => matchMedia('print').matches);
  if (full && !media) {
    const extra = await page.evaluate(() => { const m = document.querySelector('main.scroll'); return m ? m.scrollHeight - m.clientHeight : 0; });
    if (extra > 0) { await page.setViewportSize({ width: size.width, height: Math.min(14000, size.height + extra) }); await sleep(120); }
  }
  await page.screenshot({ path: join(SHOTS, name + '.png'), fullPage: full });
  if (full && !media) { await page.setViewportSize(size); await sleep(60); }
}
const primary = (page) => page.locator('.dock .btn--primary');
// A primary button ignores presses for 450 ms after the screen changes (a double tap must not carry to the next screen).
const press = async (page) => { await sleep(500); await primary(page).click(); };

// Play from the room until the session ends on the debrief. Returns the number of moves made.
async function playSession(page, pickIndex = (i, n) => (i * 7) % n) {
  let moves = 0;
  let most = 0;
  for (let i = 0; i < 80; i++) {
    if (!page.url().includes('#/room')) break;
    const n = await page.locator('.choice').count();
    if (n === 0) { await sleep(60); continue; }
    most = Math.max(most, n);
    await page.locator('.choice').nth(pickIndex(moves, n)).click();
    await press(page);
    moves += 1;
    await page.locator('.coach').waitFor();
    await sleep(900);   // Continue waits 850 ms after Confirm, so a stray second tap cannot dismiss the note unread
    await primary(page).click();
    await sleep(430);
  }
  check('never more than four replies on screen', most <= 4 && most >= 2, String(most));
  return moves;
}

try {
  // ---------- 1. first visit, first session, day one ----------
  let { context, page } = await open({ width: 1440, height: 900 });
  await page.goto(BASE + '/');
  await page.locator('h1').waitFor();
  let txt = await pageText(page);
  check('home: first run shows no streak', txt.includes('No streak yet') && txt.includes('Finish a session today to start one.'));
  check('home: daily goal starts at zero', txt.includes('Today: 0 of 1 session'));
  check('home: skills empty state', txt.includes('Play a session and these start to fill.') && (txt.match(/no moves yet/g) || []).length === 7);
  check('home: worksheet card', txt.includes('My real negotiation') && txt.includes('Open the worksheet'));
  check('home: honest small print', txt.includes('Nobody has tested whether practising here improves real pay talks.') && txt.includes('More cases are coming.'));
  check('home: one primary button', (await primary(page).count()) === 1 && (await primary(page).innerText()) === 'Start a quick session');
  check('nothing is stored before the first change', (await keys(page)).length === 0);
  await noSideScroll(page, 'home 1440');
  await shot(page, 'home-first-1440-light');
  const dockBox = await primary(page).boundingBox();

  await press(page);
  check('start goes to the brief', page.url().endsWith('#/brief'));
  await press(page);
  check('the brief goes to the room', page.url().endsWith('#/room'));
  await page.locator('.choice').first().waitFor();

  // leaving in the middle of a session adds nothing
  await page.goto(BASE + '/#/');
  await page.locator('.today').waitFor();
  txt = await pageText(page);
  check('mid session: nothing counted, Continue offered', txt.includes('No streak yet') && (await primary(page).innerText()) === 'Continue');
  const box2 = await primary(page).boundingBox();
  check('home: the primary button keeps its box between states', Math.abs(box2.y - dockBox.y) < 0.5 && Math.abs(box2.height - dockBox.height) < 0.5, JSON.stringify([dockBox, box2]));
  await press(page);
  await page.locator('.choice').first().waitFor();

  const moves1 = await playSession(page);
  check('session one ends on the debrief', page.url().includes('#/debrief'), page.url());
  await page.locator('.hero__n').waitFor();
  await sleep(900);
  txt = await pageText(page);
  let st = await stored(page);
  const strong1 = st.sessions[0].moves.filter((m) => m.v === 'strong').length;
  check('summary: title', (await textOf(page, 'h1')) === 'First meeting done');
  check('summary: hero counts the strong moves', (await textOf(page, '.hero__n')) === strong1 + ' of ' + moves1, await textOf(page, '.hero__n'));
  check('summary: streak and goal', txt.includes('1 day streak') && txt.includes("Today's goal is met."));
  check('summary: what Maya is taking to Tom', txt.includes('What Maya is taking to Tom'));
  check('summary: process checks', txt.includes('What you did'));
  check('summary: one row per move', (await page.locator('.move').count()) === moves1);
  check('summary: three lines to rehearse', (await page.locator('.rehearse').count()) === 3);
  check('summary: next session is the primary action', (await primary(page).innerText()) === 'Next session: the second meeting');
  check('summary: play again and the full run are offered', txt.includes('Play the first meeting again, with a different Maya') && txt.includes('Try the full run'));
  check('notes on other replies stay folded until opened', !(await page.locator('.others').first().isVisible()));
  await page.locator('.move__sum').first().click();
  check('opening a move shows the other replies with their notes', (await page.locator('.move').first().locator('.other').count()) >= 1 && (await page.locator('.move').first().locator('.other__note').first().innerText()).length > 20);
  check('opening a move shows the coach note and a line to say', (await page.locator('.move').first().locator('.note__line').count()) >= 1);
  await page.locator('.pocketbtn').first().click();
  check('a rehearsal line goes on the pocket card', (await page.locator('.pocketbtn').first().innerText()).includes('On your pocket card'));
  st = await stored(page);
  check('storage: one key, version 1', (await keys(page)).join() === KEY && st.v === 1);
  check('storage: one session on the local day', st.sessions.length === 1 && st.sessions[0].day === '2026-11-27' && st.sessions[0].moves.length === moves1);
  check('storage: best streak raised to 1', st.bestStreak === 1);
  check('storage: pocket has the line', st.pocket.length === 1);
  check('storage: the run is put away, paused', st.run === null && st.runs.length === 1 && st.runs[0].state.paused === 'm1');
  await noSideScroll(page, 'summary 1440');
  await shot(page, 'debrief-summary-1440-light', true);
  const snapSummary = JSON.stringify(st);

  // reload: same screen, same numbers, no second celebration needed for correctness
  await page.reload();
  await page.locator('.hero__n').waitFor();
  await sleep(900);
  check('reload: the summary is the same', (await textOf(page, '.hero__n')) === strong1 + ' of ' + moves1 && (await pageText(page)).includes('1 day streak'));
  check('reload: pocket line still marked', (await page.locator('.pocketbtn').first().innerText()).includes('On your pocket card'));

  await page.goto(BASE + '/#/');
  await page.locator('.today').waitFor();
  txt = await pageText(page);
  check('home: streak 1 and goal met after one session', txt.includes('1 day streak') && txt.includes("Today's goal is met."));
  check('home: skills have started to fill', /\d+ of 10 moves/.test(txt) && !txt.includes('Play a session and these start to fill.'));
  check('home: next session is offered', (await primary(page).innerText()) === 'Next session' && txt.includes('First meeting done. The second meeting is next.'));
  const lit1 = await page.locator('.seg--on').count();
  const masteryExpected = await page.evaluate((k) => {
    const s = JSON.parse(localStorage.getItem(k));
    return s.sessions.flatMap((x) => x.moves).length;
  }, KEY);
  check('home: every move of the session is counted once', masteryExpected === moves1);
  await page.reload();
  await page.locator('.today').waitFor();
  check('reload: streak and skill bars survive', (await pageText(page)).includes('1 day streak') && (await page.locator('.seg--on').count()) === lit1);
  await context.close();

  // ---------- 2. the next day: second session continues the same run ----------
  ({ context, page } = await open({ width: 1440, height: 900, time: DAY2, seed: snapSummary }));
  await page.goto(BASE + '/');
  await page.locator('.today').waitFor();
  txt = await pageText(page);
  check('day two before playing: the streak is alive, said once and plainly', txt.includes('1 day streak') && txt.includes('Practise today to keep it going.') && txt.includes('Today: 0 of 1 session'));
  await shot(page, 'home-streak-alive-1440-light');
  await press(page);
  check('next session opens the room', page.url().endsWith('#/room'));
  await page.locator('.choice').first().waitFor();
  check('it is the second meeting', (await pageText(page)).includes('Second meeting'));
  const moves2 = await playSession(page, (i, n) => (i * 3 + 1) % n);
  await page.locator('.debrief').waitFor();
  await sleep(900);
  st = await stored(page);
  txt = await pageText(page);
  const endedEarly = st.runs[st.runs.length - 1].state.ended;
  check('session two is recorded on day two', st.sessions.length >= 2 && st.sessions[st.sessions.length - 1].day === '2026-11-28' && moves2 > 0);
  check('streak is 2 after the second day', txt.includes('2 day streak') && st.bestStreak === 2, String(st.bestStreak));
  if (!endedEarly) {
    check('second summary: title and next step', (await textOf(page, 'h1')) === 'Second meeting done' && (await primary(page).innerText()) === 'Next session: the week of the deadline');
    await press(page);
    await page.locator('.choice').first().waitFor();
    await playSession(page, (i, n) => (i * 5 + 2) % n);
    await page.locator('.debrief').waitFor();
    await sleep(900);
  }
  st = await stored(page);
  txt = await pageText(page);
  const last = st.runs[st.runs.length - 1];
  check('the run reached an ending', last.state.ended === true && st.run === null);

  // ---------- 3. the full debrief ----------
  check('debrief: title and Play again', (await textOf(page, 'h1')) === 'How it went' && (await primary(page).innerText()) === 'Play again');
  check('debrief: the ending band has a word, not colour alone', ['Met the brief', 'Mixed', 'Did not meet the brief'].includes((await textOf(page, '.band__word')).trim()) || /MET THE BRIEF|MIXED|DID NOT MEET THE BRIEF/.test(await textOf(page, '.band__word')));
  check('debrief: five numbers', (await page.locator('.five__row').count()) === 5 && txt.includes('Your walk-away') && txt.includes('The best deal in this run') && txt.includes('What you got'));
  check('debrief: two grades kept apart', (await page.locator('.tile').count()) === 2 && /your choices/i.test(txt) && /the result/i.test(txt) && txt.includes('judged on what you could know'));
  check('debrief: process checks with their status', /\b(MET|NOT MET|DID NOT APPLY)\b/i.test(txt) && (await page.locator('.card .checks li').count()) >= 4);
  check('debrief: what was hidden, Maya first', txt.includes('What was hidden') && (await page.locator('.hid__item').first().innerText()).toLowerCase().includes('which maya you met'));
  check('debrief: hidden world in plain words', !/\b(COL|DEF|ANA|HARD|FAST|SLOW|FREEZE)\b/.test(txt));
  check('debrief: every move listed', (await page.locator('.card > .moves > li > .move').count()) === last.state.path.length, (await page.locator('.card > .moves > li > .move').count()) + ' vs ' + last.state.path.length);
  check('debrief: what to practise, with pocket buttons', txt.includes('What to practise next') && (await page.locator('.pocketbtn').count()) >= 1);
  check('debrief: relationship in words', txt.includes('Where you stand with Maya') && !/trust\s*[:=]?\s*\d/i.test(txt));
  check('debrief: quick session, full run, worksheet and home are offered', txt.includes('Play a quick session') && txt.includes('Try the full run') && txt.includes('Open the worksheet') && txt.includes('Back to home'));
  check('debrief: no dashes, no jargon on screen', !/[–—]/.test(txt) && !/\brungs?\b/i.test(txt));
  await page.locator('.reflect textarea').fill('I will ask who signs before I name a figure.');
  await page.reload();
  await page.locator('.reflect textarea').waitFor();
  check('reload: the reflection is still there', (await page.locator('.reflect textarea').inputValue()) === 'I will ask who signs before I name a figure.');
  await noSideScroll(page, 'debrief 1440');
  await shot(page, 'debrief-1440-light', true);
  const snapEnded = JSON.stringify(await stored(page));

  // play again starts a new run at once
  await press(page);
  check('Play again opens a new run in the room', page.url().endsWith('#/room'));
  await page.locator('.choice').first().waitFor();
  st = await stored(page);
  check('the new run is a different run', st.run && st.run.state.id !== last.id && st.run.state.path.length === 0);
  await page.goto(BASE + '/#/');
  await page.locator('.today').waitFor();
  txt = await pageText(page);
  check('home with a streak of 2', txt.includes('2 day streak') && (await primary(page).innerText()) === 'Continue');
  await shot(page, 'home-streak-1440-light', true);
  await context.close();

  // ---------- 4. a skipped day: no streak, and no guilt ----------
  ({ context, page } = await open({ width: 390, height: 844, time: LATER, seed: snapEnded }));
  await page.goto(BASE + '/');
  await page.locator('.today').waitFor();
  txt = await pageText(page);
  check('after a skipped day the streak is simply zero', txt.includes('No streak yet') && txt.includes('Today: 0 of 1 session'));
  check('no guilt or pressure copy', !/\b(lost|lose|broke|broken|missed|hurry|don.t give up|shame)\b/i.test(txt), txt.match(/\b(lost|lose|broke|broken|missed|hurry)\b/i) + '');
  check('practice is never blocked', (await primary(page).innerText()) === 'Start a quick session' && (await primary(page).getAttribute('aria-disabled')) === null);
  await noSideScroll(page, 'home 390');
  await context.close();

  // ---------- 5. the worksheet ----------
  ({ context, page } = await open({ width: 1440, height: 900, time: DAY2, seed: snapEnded }));
  await page.goto(BASE + '/#/worksheet');
  await page.locator('.wblock').first().waitFor();
  check('worksheet: title and the 30 minute path first', (await textOf(page, 'h1')) === 'My real negotiation' && (await page.locator('.wblock').count()) === 5);
  check('worksheet: starred blocks in the method order', (await page.locator('.wblock__n').allInnerTexts()).join('') === 'BDEFR');
  check('worksheet: the 30 minute note is on the page', (await pageText(page)).includes('If you have 30 minutes,'));
  const F1 = '[data-field="p2.B.t1.the-problem-in-one-sentence-my.mine"]';
  const F2 = '[data-field="p2.F.t1.my-pay-now.mine"]';
  const F3 = '[data-field="p2.R.mine.1"]';
  await page.locator(F1).fill('The job grew in March and the level and pay did not.\nSecond line.');
  await page.locator(F2).pressSequentially('125,000');
  await page.locator(F3).fill('Since March I have run the platform.');
  check('worksheet: the count of filled blanks moves', (await textOf(page, '.wprog .small')).startsWith('3 of '), await textOf(page, '.wprog .small'));
  check('worksheet: a typed field keeps its caret at the end', (await page.locator(F2).inputValue()) === '125,000');
  check('worksheet: the pocket line from the debrief is listed', (await page.locator('.wpocket li').count()) === 1);
  await noSideScroll(page, 'worksheet 1440');
  await shot(page, 'worksheet-1440-light', true);
  await page.reload();
  await page.locator(F1).waitFor();
  check('reload: worksheet fields are as typed', (await page.locator(F1).inputValue()) === 'The job grew in March and the level and pay did not.\nSecond line.' && (await page.locator(F2).inputValue()) === '125,000' && (await page.locator(F3).inputValue()) === 'Since March I have run the platform.');
  st = await stored(page);
  check('storage: worksheet fields saved under stable ids', Object.keys(st.worksheet.fields).length === 3 && typeof st.worksheet.at === 'string');

  // print preview
  await page.emulateMedia({ media: 'print' });
  const pr = await page.evaluate((sel) => {
    const vis = (s) => { const el = document.querySelector(s); return !!el && getComputedStyle(el).display !== 'none'; };
    const mirror = document.querySelector(sel).parentElement.querySelector('.fld__print');
    return {
      top: vis('.top'), dock: vis('.dock'), field: vis('.field'), bar: vis('.wsheet__bar'),
      mirror: getComputedStyle(mirror).display !== 'none' ? mirror.innerText : null,
      bg: getComputedStyle(document.body).backgroundColor, ink: getComputedStyle(document.querySelector('.wblock')).color,
      flows: document.documentElement.scrollHeight > innerHeight, blocks: document.querySelectorAll('.wblock').length,
    };
  }, F1);
  check('print: no top bar, no dock, no controls', !pr.top && !pr.dock && !pr.field && !pr.bar, JSON.stringify(pr));
  check('print: typed text is printed in full', pr.mirror === 'The job grew in March and the level and pay did not.\nSecond line.', String(pr.mirror));
  check('print: black on white', pr.bg === 'rgb(255, 255, 255)' && pr.ink === 'rgb(0, 0, 0)', pr.bg + ' ' + pr.ink);
  check('print: the sheet flows over pages', pr.flows && pr.blocks === 5);
  await shot(page, 'worksheet-print', true);
  const pdf = await page.pdf({ format: 'A4' });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  check('print: renders to paper', pdf.length > 5000 && pages >= 1, pages + ' pages');
  await page.emulateMedia({ media: 'screen' });

  await page.locator('.seg3__opt', { hasText: 'Whole sheet' }).click();
  check('worksheet: the whole sheet has every block, A to S', (await page.locator('.wblock').count()) === 19);
  await noSideScroll(page, 'worksheet whole 1440');
  await page.locator('.wjump__btn', { hasText: /^I$/ }).click();
  check('worksheet: jump goes to the block', await page.evaluate(() => { const b = document.querySelector('[data-block="I"]').getBoundingClientRect(); return b.top >= 0 && b.top < innerHeight / 2; }));
  await page.locator('.seg3__opt', { hasText: 'Practice prep' }).click();
  check('worksheet: the practice prep has 12 questions, starred first', (await page.locator('.wblock').count()) === 12 && (await page.locator('.wblock__n').allInnerTexts()).slice(0, 3).join() === '1,8,12');
  await page.locator('.seg3__opt', { hasText: '30 minutes' }).click();
  await page.locator('.wpocket .btn').first().click();
  check('worksheet: a pocket line can be removed', (await page.locator('.wpocket li').count()) === 0 && (await stored(page)).pocket.length === 0);
  const snapSheet = JSON.stringify(await stored(page));

  // ---------- 6. settings and reset ----------
  await page.goto(BASE + '/#/settings');
  await page.locator('.seg3').first().waitFor();
  check('settings: title', (await textOf(page, 'h1')) === 'Settings');
  await page.locator('.seg3__opt', { hasText: 'Dark' }).click();
  check('settings: dark theme applies at once', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark' && (await stored(page)).settings.theme === 'dark');
  check('dark is clean dark, not tinted', (await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(15, 17, 21)');
  await page.locator('.seg3__opt', { hasText: 'Light' }).click();
  check('settings: light theme applies at once', (await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(255, 255, 255)');
  await page.locator('.seg3__opt', { hasText: 'Device' }).click();
  check('settings: device follows the device', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'light');
  await page.locator('.seg3__opt', { hasText: /^2$/ }).click();
  check('settings: daily goal saved', (await stored(page)).settings.dailyGoal === 2);
  await noSideScroll(page, 'settings 1440');
  await shot(page, 'settings-1440-light');
  await page.goto(BASE + '/#/');
  await page.locator('.today').waitFor();
  const doneToday = (await stored(page)).sessions.filter((x) => x.day === '2026-11-28').length;
  const goalWords = doneToday === 2 ? "Today's goal is met." : doneToday > 2 ? 'Today: ' + doneToday + ' sessions. Goal met.' : 'Today: ' + doneToday + ' of 2 sessions';
  check('home: the goal of 2 shows', (await textOf(page, '.today__goaltext')) === goalWords, (await textOf(page, '.today__goaltext')) + ' vs ' + goalWords);
  await page.goto(BASE + '/#/settings');
  await page.evaluate(() => localStorage.setItem('negotiation-room-completed-v1', '["old"]'));
  await sleep(500);
  await page.locator('.btn--warn').click();
  check('reset asks first', await page.locator('dialog[open]').isVisible() && (await page.locator('dialog[open]').innerText()).includes('This cannot be undone.'));
  check('reset: the destructive button is not the default focus', !(await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('btn--danger'))));
  await sleep(400);
  await page.locator('dialog[open] .btn--quiet').click();
  check('cancel keeps everything', (await stored(page)).sessions.length > 0);
  await page.locator('.btn--warn').click();
  await sleep(400);
  await page.locator('dialog[open] .btn--danger').click();
  await page.locator('.today').waitFor();
  txt = await pageText(page);
  check('reset: back home in the first-run state', page.url().endsWith('#/') && txt.includes('No streak yet') && txt.includes('Today: 0 of 1 session') && (await primary(page).innerText()) === 'Start a quick session');
  check('reset: both keys are gone', (await keys(page)).length === 0, (await keys(page)).join());
  await page.goto(BASE + '/#/worksheet');
  await page.locator(F1).waitFor();
  check('reset: the worksheet is empty', (await page.locator(F1).inputValue()) === '');
  await page.goto(BASE + '/#/debrief');
  await page.locator('.today').waitFor();
  check('debrief with nothing to show goes home', page.url().endsWith('#/'));
  await context.close();

  // a corrupt value does not crash the app
  ({ context, page } = await open({ width: 390, height: 844, seed: '{"v":1,"sessions":"nope","runs":[7],"worksheet":3' }));
  await page.goto(BASE + '/');
  await page.locator('.today').waitFor();
  check('a corrupt saved value loads the first-run home', (await pageText(page)).includes('No streak yet'));
  await context.close();

  // ---------- 7. every screen at three widths and both themes ----------
  for (const [w, h] of [[320, 568], [390, 844], [1440, 900]]) {
    for (const scheme of ['light', 'dark']) {
      ({ context, page } = await open({ width: w, height: h, scheme, time: DAY2, seed: snapSheet }));
      const tag = w + ' ' + scheme;
      await page.goto(BASE + '/');
      await page.locator('.today').waitFor();
      check('theme follows the device: ' + tag, (await page.evaluate(() => document.documentElement.dataset.theme)) === scheme);
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      check('clean background: ' + tag, bg === (scheme === 'dark' ? 'rgb(15, 17, 21)' : 'rgb(255, 255, 255)'), bg);
      await noSideScroll(page, 'home ' + tag);
      if ((w === 1440 && scheme === 'light') || (w === 390 && scheme === 'dark')) await shot(page, 'home-' + w + '-' + scheme, true);
      if (w === 390 && scheme === 'dark') await shot(page, 'home-390-dark-fold');
      await page.goto(BASE + '/#/debrief');
      await page.locator('.debrief').waitFor();
      await sleep(700);
      await noSideScroll(page, 'debrief ' + tag);
      await page.locator('.card > .moves .move__sum').first().click();
      await noSideScroll(page, 'debrief, a move open ' + tag);
      const tap = await page.evaluate(() => [...document.querySelectorAll('.shell button, .shell a.btn, .shell summary')].filter((el) => el.offsetParent && el.getBoundingClientRect().height < 43.5).map((el) => el.className + ':' + Math.round(el.getBoundingClientRect().height)));
      check('targets are at least 44px: debrief ' + tag, tap.length === 0, tap.slice(0, 4).join(' | '));
      if ((w === 1440 && scheme === 'light') || (w === 390 && scheme === 'dark')) {
        await page.locator('.card > .moves .move__sum').first().click();
        await shot(page, 'debrief-' + w + '-' + scheme, true);
        await page.locator('.card > .moves .move__sum').first().click();
        await page.locator('.card > .moves .move').first().scrollIntoViewIfNeeded();
        await shot(page, 'debrief-move-open-' + w + '-' + scheme);
      }
      const older = JSON.parse(snapSheet).runs[0].id;
      await page.goto(BASE + '/#/debrief/' + older);
      await page.locator('.debrief').waitFor();
      await noSideScroll(page, 'debrief by id ' + tag);
      await page.goto(BASE + '/#/worksheet');
      await page.locator('.wblock').first().waitFor();
      await noSideScroll(page, 'worksheet ' + tag);
      if ((w === 1440 && scheme === 'light') || (w === 390 && scheme === 'dark')) await shot(page, 'worksheet-' + w + '-' + scheme, true);
      await page.locator('.seg3__opt', { hasText: 'Whole sheet' }).click();
      await noSideScroll(page, 'worksheet whole ' + tag);
      if (w === 390 && scheme === 'dark') await shot(page, 'worksheet-whole-390-dark', true);
      await page.locator('.seg3__opt', { hasText: 'Practice prep' }).click();
      await noSideScroll(page, 'worksheet prep ' + tag);
      await page.goto(BASE + '/#/settings');
      await page.locator('.seg3').first().waitFor();
      await noSideScroll(page, 'settings ' + tag);
      if (w === 390 && scheme === 'dark') await shot(page, 'settings-390-dark');
      await context.close();
    }
  }

  // ---------- 8. the session summary on a phone, dark, and with reduced motion ----------
  ({ context, page } = await open({ width: 390, height: 844, scheme: 'dark', time: new Date(DAY1.getTime() + 60000), seed: snapSummary }));
  await page.goto(BASE + '/#/debrief');
  await page.locator('.hero__n').waitFor();
  const early = await textOf(page, '.hero__n');
  await sleep(900);
  check('celebration: the hero number ends on the real count', (await textOf(page, '.hero__n')) === strong1 + ' of ' + moves1, early + ' then ' + (await textOf(page, '.hero__n')));
  check('celebration: a fresh session marks the habit strip', (await page.locator('.habit.is-fresh').count()) === 1);
  await noSideScroll(page, 'summary 390 dark');
  await shot(page, 'debrief-summary-390-dark', true);
  await page.goto(BASE + '/#/');
  await page.locator('.today').waitFor();
  await page.goBack();
  await page.locator('.hero__n').waitFor();
  check('celebration: not replayed on a revisit', (await page.locator('.habit.is-fresh').count()) === 0 && (await textOf(page, '.hero__n')) === strong1 + ' of ' + moves1);
  await context.close();

  ({ context, page } = await open({ width: 390, height: 844, reduced: true, time: new Date(DAY1.getTime() + 60000), seed: snapSummary }));
  await page.goto(BASE + '/#/debrief');
  await page.locator('.hero__n').waitFor();
  check('reduced motion: the count is final at once', (await textOf(page, '.hero__n')) === strong1 + ' of ' + moves1);
  const anim = await page.evaluate(() => [...document.querySelectorAll('.shell *')].filter((el) => { const c = getComputedStyle(el); return c.animationName !== 'none' || parseFloat(c.transitionDuration) > 0; }).length);
  check('reduced motion: no animation or transition remains', anim === 0, String(anim));
  await context.close();

  // ---------- 9. no-offer quick session to its summary ----------
  ({ context, page } = await open({ width: 390, height: 844, time: DAY2 }));
  await page.goto(BASE + '/');
  await page.locator('.casecard .switch input').check();
  check('no-offer: the case text changes', (await pageText(page)).includes('Your review is three months late and the job has grown.'));
  await press(page);
  await press(page);
  await page.locator('.choice').first().waitFor();
  await playSession(page, (i, n) => (i * 2 + 1) % n);
  await page.locator('.debrief').waitFor();
  txt = await pageText(page);
  check('no-offer: the summary never mentions the other offer', !/other offer|Halden/i.test(txt), (txt.match(/.{30}(other offer|Halden).{30}/i) || [''])[0]);
  await noSideScroll(page, 'no-offer summary 390');
  await context.close();

  check('no console errors, warnings or failed requests', problems.length === 0, problems.slice(0, 5).join(' | '));
} catch (e) {
  fails.push('script error: ' + (e && e.stack ? e.stack.split('\n').slice(0, 4).join(' / ') : e));
  console.log('  ERROR ' + (e && e.stack ? e.stack.split('\n').slice(0, 6).join('\n') : e));
} finally {
  await browser.close();
  await new Promise((ok) => server.close(ok));
}
console.log('\nsmoke2: ' + pass + ' passed, ' + fails.length + ' failed');
if (fails.length) { for (const f of fails) console.log('  - ' + f); process.exit(1); }
