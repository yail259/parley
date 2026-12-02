import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle, readMove, promptFor, schemaFor, friends } from '../src/coach.js';

function kv() { const m = new Map(); return { get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, m }; }
const env = (over = {}) => ({ FRIEND_CODES: 'sam=abc12345, jo=zz998877', ALLOWED_ORIGINS: 'https://parley.yaoke.pro', DAILY_LIMIT: '2', GLOBAL_DAILY_LIMIT: '3', USAGE: kv(), ...over });
const move = { title: 'The opening', theySaid: "What's on your mind?", said: "I've been doing Chris's job since March and my pay hasn't moved.", options: [
  { id: 'a', say: 'I have done Chris job.', grade: 'best', approach: 'state the shared problem', note: 'Fact then question.' },
  { id: 'b', say: 'Pay me more.', grade: 'costly', approach: 'open with your number', note: 'Too early.' }] };
const req = (path, { code = 'abc12345', body = move, method = 'POST' } = {}) => new Request('https://coach.example' + path, {
  method, headers: { Authorization: 'Bearer ' + code, Origin: 'https://parley.yaoke.pro', 'Content-Type': 'application/json' }, body: method === 'POST' ? JSON.stringify(body) : undefined });
const fake = async (m) => ({ result: { closest: m.options[0].id, grade: 'fine', feedback: 'Good start, but ask a question.', better: 'Is that how you see it?' } });
const NOW = () => new Date('2026-12-02T10:00:00Z');

test('only a code on the list gets in, and the answer names the friend', async () => {
  const e = env();
  assert.equal((await handle(req('/grade', { code: 'nope1234' }), e, { grade: fake, now: NOW })).status, 401);
  const r = await handle(req('/check', { method: 'GET' }), e, { now: NOW });
  assert.deepEqual(await r.json(), { ok: true, name: 'sam', left: 2 });
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://parley.yaoke.pro');
  assert.equal([...friends({ FRIEND_CODES: 'a=short,b=longenough' }).values()].join(), 'b', 'codes shorter than six are ignored');
});

test('a grade comes back with what is left, and the daily caps hold per friend and in total', async () => {
  const e = env();
  const one = await handle(req('/grade'), e, { grade: fake, now: NOW });
  assert.equal(one.status, 200);
  assert.deepEqual(await one.json(), { closest: 'a', grade: 'fine', feedback: 'Good start, but ask a question.', better: 'Is that how you see it?', left: 1 });
  assert.equal((await handle(req('/grade'), e, { grade: fake, now: NOW })).status, 200);
  assert.equal((await handle(req('/grade'), e, { grade: fake, now: NOW })).status, 429, 'sam is out for today');
  assert.equal((await handle(req('/grade', { code: 'zz998877' }), e, { grade: fake, now: NOW })).status, 200);
  assert.equal((await handle(req('/grade', { code: 'zz998877' }), e, { grade: fake, now: NOW })).status, 429, 'everyone is out for today');
  assert.equal((await handle(req('/grade'), e, { grade: fake, now: () => new Date('2026-12-03T10:00:00Z') })).status, 200, 'a new day');
});

test('bad requests are refused before any call is made, and a failed call is reported plainly', async () => {
  const e = env();
  let calls = 0;
  const count = async (m) => { calls++; return fake(m); };
  assert.equal((await handle(req('/grade', { body: { ...move, said: '' } }), e, { grade: count, now: NOW })).status, 400);
  assert.equal((await handle(req('/grade', { body: { ...move, options: [move.options[0]] } }), e, { grade: count, now: NOW })).status, 400);
  assert.equal((await handle(req('/grade', { body: { ...move, said: 'x'.repeat(20000) } }), e, { grade: count, now: NOW })).status, 413);
  assert.equal(calls, 0);
  const down = await handle(req('/grade'), e, { grade: async () => { throw new Error('boom'); }, now: NOW });
  assert.equal(down.status, 502);
  assert.match((await down.json()).error, /could not be reached/);
});

test('the prompt carries the move and fences the player line; the schema allows only this move\'s option ids', () => {
  const { move: m } = readMove({ ...move, options: [...move.options, { id: 'BAD ID', say: 'x' }] });
  assert.equal(m.options.length, 2);
  const p = promptFor(m);
  assert.match(p, /<player_line>\nI've been doing/);
  assert.match(p, /id a \(best, state the shared problem\)/);
  const s = schemaFor(m);
  assert.ok(s.safeParse({ closest: 'b', grade: 'best', feedback: 'x', better: '' }).success);
  assert.ok(!s.safeParse({ closest: 'c', grade: 'best', feedback: 'x', better: '' }).success);
});
