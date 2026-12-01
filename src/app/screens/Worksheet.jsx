import { createMemo, createSignal, For, Match, onSettled, Show, Switch } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Progress from '../ui/Progress.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { store } from '../store.js';
import { paths } from '../routes.js';
import { applyTheme } from '../theme.js';
import { text } from '../content/loopcopy.js';
import { WORKSHEET } from '../content/worksheet.js';
import '../css/loop.css';

// "My real negotiation" (BUILD-SPEC 4.5): the owner's own prep, in the method's order, numbers last.
// The prompts come word for word from the reviewed sheet (content/worksheet.js). Every blank saves as you type.
const t = text.sheet;
const P2 = WORKSHEET.parts.find((p) => p.id === 'p2');
const P1 = WORKSHEET.parts.find((p) => p.id === 'p1');
const VIEWS = ['short', 'all', 'prep'];
let lastView = 'short';   // remembered while the tab is open

function idsOf(node, out = []) {
  if (Array.isArray(node)) node.forEach((x) => idsOf(x, out));
  else if (node && typeof node === 'object') {
    if (node.f) out.push(node.f);
    else if (!node.k) Object.values(node).forEach((x) => idsOf(x, out));
  }
  return out;
}

const value = (id) => store.state().worksheet.fields[id] || '';
function save(id, v) {
  store.update((d) => {
    if (v) d.worksheet.fields[id] = v;
    else delete d.worksheet.fields[id];
    d.worksheet.at = new Date().toISOString();
  });
}
// Browsers without field-sizing still get a box that grows with the text.
const GROWS = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('field-sizing', 'content');
function grow(el) {
  if (GROWS || !el) return;
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
}

function Field(props) {
  const p = props.part;
  const label = () => p.label || props.label || t.blank;
  return (
    <span class={['fld', 'fld--' + p.w]}>
      <Show
        when={p.w === 'text'}
        fallback={<input class="field field--line" type="text" data-field={p.f} aria-label={label()} value={value(p.f)} onInput={(e) => save(p.f, e.currentTarget.value)} />}
      >
        <textarea
          class="field field--text" rows="1" data-field={p.f} aria-label={label()} value={value(p.f)}
          ref={(el) => queueMicrotask(() => grow(el))}
          onInput={(e) => { save(p.f, e.currentTarget.value); grow(e.currentTarget); }}
        />
      </Show>
      <span class="fld__print" aria-hidden="true">{value(p.f)}</span>
    </span>
  );
}

function Tick(props) {
  const p = props.part;
  return (
    <label class="tick">
      <input type="checkbox" data-field={p.k} checked={value(p.k) === '1'} onChange={(e) => save(p.k, e.currentTarget.checked ? '1' : '')} />
      <span>{p.label}</span>
    </label>
  );
}

// "1. [box] 2. [box] 3. [box]" in the sheet becomes three rows, each numeral beside its own box.
const NUMERAL = /^\s*(\d+)\.\s*$/;
function grouped(parts) {
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i], next = parts[i + 1];
    if (p && typeof p.s === 'string' && !p.f && !p.k && NUMERAL.test(p.s) && next && next.f && next.w === 'line') { out.push({ num: p.s.trim(), field: next }); i += 1; }
    else out.push(p);
  }
  return out;
}

function Inline(props) {
  return (
    <For each={grouped(props.parts)}>
      {(p) => (
        <Switch fallback={p.s}>
          <Match when={p.num}>
            <span class="numrow"><span class="numrow__n" aria-hidden="true">{p.num}</span><Field part={p.field} /></span>
          </Match>
          <Match when={p.f}><Field part={p} /></Match>
          <Match when={p.k}><Tick part={p} /></Match>
          <Match when={p.b}><b>{p.s}</b></Match>
          <Match when={p.i}><i>{p.s}</i></Match>
        </Switch>
      )}
    </For>
  );
}

function Table(props) {
  const tb = props.item;
  const cols = tb.rows[0] ? tb.rows[0].length : 0;
  return (
    <div class={['wt', { 'wt--stack': cols > 3 }]} role="table">
      <Show when={tb.head}>
        <div class="wt__row wt__row--head" role="row">
          <For each={tb.head}>{(h) => <span class="label" role="columnheader">{h}</span>}</For>
        </div>
      </Show>
      <For each={tb.rows}>
        {(cells) => (
          <div class="wt__row" role="row">
            <For each={cells}>
              {(c, i) => (
                <div class="wt__cell" role="cell">
                  <Show when={tb.head && tb.head[i()] && c.length}><span class="wt__h label">{tb.head[i()]}</span></Show>
                  <Inline parts={c} />
                </div>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
  );
}

function List(props) {
  const l = props.item;
  const rows = l.items.map((parts, i) => ({ parts, own: l.own ? l.own[i] : null }));
  const items = (
    <For each={rows}>
      {(r) => (
        <li>
          <Inline parts={r.parts} />
          <Show when={r.own}>
            <span class="wown">
              <span class="label">{t.mine}</span>
              <Field part={r.own} />
            </span>
          </Show>
        </li>
      )}
    </For>
  );
  return l.ordered ? <ol class="wlist">{items}</ol> : <ul class="wlist">{items}</ul>;
}

function hintParts(parts) {
  if (!parts.length || !/^Under the box:?$/.test((parts[0].s || '').trim())) return parts;
  const rest = parts.slice(1);
  if (rest[0] && typeof rest[0].s === 'string') { const s = rest[0].s.replace(/^\s+/, ''); rest[0] = { ...rest[0], s: s.charAt(0).toUpperCase() + s.slice(1) }; }
  return rest;
}

function Items(props) {
  return (
    <For each={props.items}>
      {(it) => (
        <Switch>
          <Match when={it.t === 'p'}><p><Inline parts={it.c} /></p></Match>
          <Match when={it.t === 'hint'}><p class="whint"><Inline parts={hintParts(it.c)} /></p></Match>
          <Match when={it.t === 'quote'}>
            <blockquote class="wquote">
              <For each={it.lines.filter((x) => x.length)}>{(line) => <p><Inline parts={line} /></p>}</For>
            </blockquote>
          </Match>
          <Match when={it.t === 'table'}><Table item={it} /></Match>
          <Match when={it.t === 'list'}><List item={it} /></Match>
        </Switch>
      )}
    </For>
  );
}

function Pocket() {
  const lines = () => store.state().pocket;
  return (
    <div class="wpocket__wrap">
      <p class="label">{t.pocketMine}</p>
      <Show when={lines().length} fallback={<p class="small noprint">{t.pocketNone}</p>}>
        <ul class="wpocket">
          <For each={lines()}>
            {(line) => (
              <li>
                <span>{line}</span>
                <button class="btn btn--plain" type="button" aria-label={t.removeLine(line)} onClick={() => store.update((d) => { d.pocket = d.pocket.filter((x) => x !== line); })}>{t.remove}</button>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}

// Sentences typed after runs of the earlier build. Kept, read-only.
function OldNotes() {
  const notes = () => store.state().oldNotes || [];
  return (
    <Show when={notes().length}>
      <section class="card oldnotes">
        <h2 class="card__title">{t.oldNotes}</h2>
        <ul class="plain"><For each={notes()}>{(n) => <li>{n}</li>}</For></ul>
      </section>
    </Show>
  );
}

function Block(props) {
  const b = props.block;
  return (
    <section class={['card', 'wblock', { 'is-star': b.star }]} data-block={b.id} aria-labelledby={'wb-' + b.id}>
      <div class="wblock__head">
        <span class="wblock__n" aria-hidden="true">{b.n}</span>
        <h2 class="card__title" id={'wb-' + b.id}>
          <span class="vh">{(props.prep ? t.question(b.n) : t.block(b.n)) + '. '}</span>
          {b.title}
          <Show when={b.star}><span class="wstar" aria-hidden="true"><Icon name="star" /></span><span class="vh">{'. ' + t.star}</span></Show>
        </h2>
      </div>
      <Items items={b.items} />
      <Show when={b.id === 'R'}><Pocket /></Show>
    </section>
  );
}

export default function Worksheet() {
  const [view, setView] = createSignal(lastView);
  const part = () => (view() === 'prep' ? P1 : P2);
  // The practice prep puts its three starred questions first; the rest follow in the sheet's own order.
  const blocks = createMemo(() => (view() === 'short' ? P2.blocks.filter((b) => b.star) : view() === 'prep' ? P1.blocks.filter((b) => b.star).concat(P1.blocks.filter((b) => !b.star)) : P2.blocks));
  const rows = createMemo(() => blocks().map((b, i) => ({ b, head: view() === 'prep' ? (i === 0 ? t.shortPrep : !b.star && blocks()[i - 1].star ? t.restPrep : '') : '' })));
  const ids = createMemo(() => idsOf(blocks()));
  const filled = createMemo(() => { const f = store.state().worksheet.fields; return ids().filter((id) => f[id]).length; });
  let scroller;

  function pick(v) {
    lastView = v;
    setView(v);
    if (scroller) scroller.scrollTop = 0;
  }
  function jump(id) {
    const el = scroller && scroller.querySelector('[data-block="' + id + '"]');
    if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  const print = () => window.print();

  onSettled(() => {
    // Paper is white: a dark screen still prints in the light theme.
    const before = () => { document.documentElement.dataset.theme = 'light'; };
    const after = () => applyTheme();
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  });

  return (
    <Shell
      scrollRef={(el) => { scroller = el; }}
      top={(
        <TopBar
          title={t.title}
          back={{ label: t.back, href: paths.home }}
          right={(
            <>
              <button class="iconbtn" type="button" aria-label={t.print} onClick={print}><Icon name="print" /></button>
              <ThemeToggle />
            </>
          )}
        />
      )}
      dock={(
        <>
          <span class="dock__hint">{t.filled(filled(), ids().length)}</span>
          <Button onClick={print}><Icon name="print" />{t.print}</Button>
        </>
      )}
    >
      <div class="page wsheet">
        <p class="printonly card__title">{t.title}</p>
        <div class="wsheet__bar noprint">
          <Show when={store.persistent()} fallback={<p class="persist" role="status">{t.notSaved}</p>}>
            <p class="small">{t.saved}</p>
          </Show>
          <div class="seg3" role="radiogroup" aria-label={t.view}>
            <For each={VIEWS}>
              {(v) => (
                <label class="seg3__opt">
                  <input type="radio" name="wview" value={v} checked={view() === v} onChange={() => pick(v)} />
                  <span class="seg3__face">{t.views[v]}</span>
                </label>
              )}
            </For>
          </div>
          <div class="wprog">
            <Progress value={ids().length ? filled() / ids().length : 0} label={t.filledBar} />
            <p class="small">{t.filled(filled(), ids().length)}</p>
          </div>
          <Show when={view() !== 'short'}>
            <div class="wjump" role="group" aria-label={t.jump}>
              <For each={blocks()}>
                {(b) => (
                  <button class={['wjump__btn', { 'is-star': b.star }]} type="button" aria-label={(view() === 'prep' ? t.question(b.n) : t.block(b.n)) + ': ' + b.title} onClick={() => jump(b.id)}>{b.n}<Show when={b.star}><span class="wstar" aria-hidden="true"><Icon name="star" /></span></Show></button>
                )}
              </For>
            </div>
          </Show>
        </div>

        <Show when={view() === 'all'}>
          <div class="wintro noprint"><Items items={WORKSHEET.intro} /></div>
        </Show>
        <div class="wintro"><Items items={part().intro} /></div>
        <Show when={view() === 'short'}>
          <p class="small wsheet__more noprint">
            <span>{t.shortNote}</span>
            <button class="link link--small" type="button" onClick={() => pick('all')}>{t.openAll}</button>
          </p>
        </Show>
        <For each={rows()}>
          {(r) => (
            <>
              <Show when={r.head}><h2 class="card__title wsheet__head">{r.head}</h2></Show>
              <Block block={r.b} prep={view() === 'prep'} />
            </>
          )}
        </For>
        <Show when={view() === 'prep' && P1.outro && P1.outro.length}>
          <div class="wintro"><Items items={P1.outro} /></div>
        </Show>
        <OldNotes />
      </div>
    </Shell>
  );
}
