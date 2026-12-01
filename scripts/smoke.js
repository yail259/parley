// Headless smoke run of the BUILT app (dist). Plays one full salary run and one
// full supplier run by clicking, and fails on any console error or page error.
//
//   node scripts/smoke.js [dist folder] [file to write the captured screens to]
//
// Playwright is not a project dependency. Install it anywhere (npm i playwright,
// then npx playwright install chromium) and point PLAYWRIGHT_DIR at that folder.
// The script serves dist itself on a random local port and stops when done.

import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve(process.argv[2] ?? 'dist');
const outFile = process.argv[3];
const require = createRequire(path.join(path.resolve(process.env.PLAYWRIGHT_DIR ?? '.'), 'index.js'));
const { chromium } = require('playwright');

const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.json':'application/json' };
const server = createServer(async (request, response) => {
  const name = decodeURIComponent(new URL(request.url, 'http://x').pathname);
  const file = path.join(distDir, name === '/' ? 'index.html' : name);
  if (!file.startsWith(distDir)) { response.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'content-type':types[path.extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/`;

const runs = [
  { name:'salary', result:'Staged raise secured', replies:[
    'Accept the written A$138k offer before Friday.',
    'Treat it as A$135k.',
    'I’m asking for A$145k base.',
    'I can send the two matched roles',
    'I’ll check the written terms',
    'I’ll accept the signed A$135k base today'
  ] },
  { name:'supplier', open:'supplier', result:'Both deliveries secured', replies:[
    'Wait until tomorrow',
    'Book the second printer before noon.',
    'Only if they guarantee Friday in writing',
    'If you’re going to pressure us',
    'I shouldn’t have threatened your reputation.',
    'We need 200 Friday and 800 Wednesday.',
    'Can your planner confirm 200 on Friday'
  ] }
];

const problems = [];
const screens = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport:{ width:1280, height:900 } });
  page.on('console', message => { if (message.type() === 'error') problems.push('console: ' + message.text()); });
  page.on('pageerror', error => problems.push('page error: ' + error.message));
  page.on('requestfailed', request => problems.push('request failed: ' + request.url()));
  page.on('response', response => { if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`); });
  await page.goto(url, { waitUntil:'networkidle' });

  const text = selector => page.locator(selector).innerText();
  for (const run of runs) {
    if (run.open) {
      await page.getByRole('button', { name:'Scenarios' }).click();
      await page.locator(`button.case-link[data-case="${run.open}"]`).click();
    }
    const steps = [];
    for (const reply of run.replies) {
      const offered = await page.locator('.composer .choice').allInnerTexts();
      await page.locator('.composer .choice', { hasText:reply }).click();
      await page.locator('.next-row').waitFor();
      const feedback = await text('.composer');
      await page.locator('.next-row button.primary').click();
      await page.locator('.next-row').waitFor({ state:'detached' });
      steps.push({ reply, offered, feedback, heading:await text('.case-header'), thread:await text('.thread') });
    }
    const result = await text('.result h2');
    if (result !== run.result) problems.push(`${run.name}: ended with "${result}", expected "${run.result}"`);
    // Practice, both answers, then replay to check those paths render too.
    await page.getByRole('button', { name:/Try a fresh case/ }).click();
    await page.locator('#practice-draft').fill('I would ask for it in writing.');
    await page.getByRole('button', { name:/Send opening reply/ }).click();
    await page.locator('#practice-draft').fill('I would take the guaranteed option.');
    await page.getByRole('button', { name:/Review your decisions/ }).click();
    await page.locator('.practice-review').waitFor();
    const practice = await text('.thread');
    await page.getByRole('button', { name:/Replay negotiation/ }).click();
    await page.locator('.composer .choice').first().waitFor();
    steps.push({ reply:'(practice, then replay)', practice, heading:await text('.case-header'), thread:await text('.thread'), offered:await page.locator('.composer .choice').allInnerTexts() });
    screens.push({ name:run.name, result, steps });
    console.log(`${run.name}: ${run.replies.length} replies clicked, ended with "${result}"`);
  }
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}

if (outFile) await writeFile(outFile, JSON.stringify(screens, null, 2));
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Smoke run passed with no console errors.');
