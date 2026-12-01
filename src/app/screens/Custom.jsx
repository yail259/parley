import { createSignal, For, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { saveScenario, removeScenario, scenarioText, CUSTOM_TOPIC } from '../../scenes/scenario.js';
import { refreshCustom, scenes, unitOf } from '../../scenes/index.js';
import { AUTHOR_PROMPT, EXAMPLE_FILE } from '../../scenes/prompt.js';
import { lessonResult } from '../progress.js';
import { store } from '../store.js';
import { go } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import '../css/custom.css';

// Hands the player a text file to save. Nothing leaves the browser.
function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/yaml' }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Your scenarios: upload a scenario file, play it, remove it, and the prompt that gets an AI to write one with you.
export default function Custom() {
  const t = copy.custom;
  const [list, setList] = createSignal(scenes(CUSTOM_TOPIC));
  const [result, setResult] = createSignal(null);   // { ok, title, unit, errors, warnings, replaced }
  const [pasted, setPasted] = createSignal('');
  const [copied, setCopied] = createSignal(false);
  const [removing, setRemoving] = createSignal(null);
  let fileEl;
  let resultEl;

  function add(text) {
    const res = saveScenario(text);
    if (res.lesson) {
      refreshCustom();
      const mine = scenes(CUSTOM_TOPIC);
      setList(mine);
      const l = mine.find((x) => x.id === res.lesson.id);
      setResult({ ok: true, title: res.lesson.title, unit: l ? unitOf(l) : null, warnings: res.warnings, errors: [], replaced: !!res.replaced });
      setPasted('');
    } else {
      setResult({ ok: false, errors: res.errors, warnings: res.warnings });
    }
    queueMicrotask(() => resultEl && resultEl.focus());
  }

  async function pickFile(e) {
    const f = e.currentTarget.files && e.currentTarget.files[0];
    e.currentTarget.value = '';
    if (!f) return;
    if (f.size > 200000) { setResult({ ok: false, errors: [t.tooBig], warnings: [] }); return; }
    add(await f.text());
  }

  function remove(l) {
    if (removing() !== l.id) { setRemoving(l.id); return; }
    const r = store.peek().run;
    if (r && r.state && r.state.unit === unitOf(l)) store.abandonRun();
    removeScenario(l.id);
    refreshCustom();
    setList(scenes(CUSTOM_TOPIC));
    setRemoving(null);
    setResult(null);
  }

  async function copyPrompt() {
    try { await navigator.clipboard.writeText(AUTHOR_PROMPT); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { setCopied(false); }
  }

  return (
    <Shell noDock top={<TopBar title={t.title} back={{ label: copy.topic.back, href: paths.home }} right={<ThemeToggle />} />}>
      <div class="page custom">
        <p class="page__lead">{t.lead}</p>
        <p class="small custom__private">{t.private}</p>

        <section class="card">
          <h2 class="card__title">{t.yours}</h2>
          <Show when={list().length} fallback={<p class="small">{t.none}</p>}>
            <ul class="custom__list">
              <For each={list()}>
                {(l) => (
                  <li class="custom__item" data-scenario={l.id}>
                    <div class="custom__itemtext">
                      <p class="custom__itemtitle">{l.title}</p>
                      <p class="small">{l.skill}</p>
                      <p class="small custom__meta">{copy.home.sceneMeta(l.moves.length, l.minutes)}{lessonResult(store.state(), unitOf(l)).best ? ' · ' + copy.topic.result(lessonResult(store.state(), unitOf(l)).best.best, lessonResult(store.state(), unitOf(l)).best.total) : ''}</p>
                    </div>
                    <div class="custom__actions">
                      <Button kind="primary" onClick={() => go(paths.briefOf(unitOf(l)))}>{t.play}</Button>
                      <Button kind="plain" onClick={() => download(l.id + '.parley.yaml', scenarioText(l.id) || '')}>{t.save}</Button>
                      <Button kind={removing() === l.id ? 'danger' : 'plain'} onClick={() => remove(l)}>{removing() === l.id ? t.removeSure : t.remove}</Button>
                    </div>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </section>

        <section class="card">
          <h2 class="card__title">{t.addTitle}</h2>
          <p class="small">{t.addText}</p>
          <input ref={fileEl} class="vh" type="file" accept=".yaml,.yml,.json,.txt,text/yaml,application/json,text/plain" onChange={pickFile} />
          <div class="stack">
            <Button kind="quiet" onClick={() => fileEl.click()}>{t.upload}</Button>
          </div>
          <label class="small custom__pastelabel" for="custom-paste">{t.pasteLabel}</label>
          <textarea id="custom-paste" class="custom__paste" rows="6" spellcheck="false" autocomplete="off" placeholder={t.pastePlaceholder} value={pasted()} onInput={(e) => setPasted(e.currentTarget.value)} />
          <div class="stack">
            <Button kind="quiet" disabled={!pasted().trim()} onClick={() => add(pasted())}>{t.addPasted}</Button>
          </div>
          <Show when={result()}>
            <div class={['custom__result', result().ok ? 'is-ok' : 'is-bad']} tabindex="-1" ref={(el) => { resultEl = el; }} role="status">
              <Show when={result().ok} fallback={
                <>
                  <p class="custom__resulthead">{t.bad(result().errors.length)}</p>
                  <ul class="custom__errors"><For each={result().errors}>{(e) => <li>{e}</li>}</For></ul>
                  <p class="small">{t.badHint}</p>
                </>
              }>
                <p class="custom__resulthead">{result().replaced ? t.replaced(result().title) : t.added(result().title)}</p>
                <Show when={result().unit}><div class="stack"><Button onClick={() => go(paths.briefOf(result().unit))}>{t.playNow}</Button></div></Show>
              </Show>
              <Show when={result().warnings.length}>
                <details class="custom__warn">
                  <summary class="small">{t.warnings(result().warnings.length)}</summary>
                  <ul class="small"><For each={result().warnings}>{(w) => <li>{w}</li>}</For></ul>
                </details>
              </Show>
            </div>
          </Show>
        </section>

        <section class="card">
          <h2 class="card__title">{t.aiTitle}</h2>
          <ol class="custom__steps">
            <For each={t.aiSteps}>{(s) => <li>{s}</li>}</For>
          </ol>
          <div class="stack">
            <Button onClick={copyPrompt}>{copied() ? t.copied : t.copy}</Button>
            <Button kind="plain" onClick={() => download('example.parley.yaml', EXAMPLE_FILE)}>{t.example}</Button>
          </div>
          <details class="custom__prompt">
            <summary class="small">{t.showPrompt}</summary>
            <pre>{AUTHOR_PROMPT}</pre>
          </details>
          <p class="small">{t.aiNote}</p>
        </section>
      </div>
    </Shell>
  );
}
