import { createMemo, createSignal, createUniqueId, For, Match, Show, Switch } from 'solid-js';
import { render } from '@solidjs/web';
import { cases } from './cases.js';
import { prep } from './prep.js';
import { applyChoice, choicesFor, createRun, leavePractice, replayNegotiation, reviewPractice, reviewReply, startPractice } from './conversation.js';
import { clockLabel, fallbackLabel, profiles } from './salary.js';
import './style.css';

const PROGRESS_KEY = 'negotiation-room-completed-v1';
const researchURL = 'https://pubmed.ncbi.nlm.nih.gov/10682201/';
const sourceURL = 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/six-guidelines-for-getting-to-yes/';
const verdictLabels = { strong:'Strong', defensible:'Defensible', mistake:'Mistake', breach:'Ethical breach' };
const playbooks = [
  ['Getting Past No', 'William Ury', 'Hard bargainers', 'Pause before countering a provocation. Ask what actually changes when the deadline passes, and protect your ability to leave.', 'https://catalog.sll.texas.gov/bib/6680'],
  ['Difficult Conversations', 'Douglas Stone, Bruce Patton and Sheila Heen', 'Defensive counterparts', 'Describe the impact and ask how they saw it. In the salary case, repair an accusation before you return to scope and pay.', 'https://www.pon.harvard.edu/shop/difficult-conversations-how-to-discuss-what-matters-most/'],
  ['Investigative Negotiation', 'Deepak Malhotra and Max Bazerman', 'Sharp counterparts', 'Find what sits behind a demand and test both sides’ evidence. Ask which comparison criteria the other side would accept.', 'https://hbr.org/2007/09/investigative-negotiation'],
  ['3-D Negotiation', 'David Lax and James Sebenius', 'Approval and timing problems', 'Change the setup as well as the offer. Get the approver involved and preserve your backup before negotiating the final terms.', 'https://pubmed.ncbi.nlm.nih.gov/14619152/']
];
const icons = { review:'↑', window:'▦', orange:'◉', claim:'≋', supplier:'⇄' };
const principles = [
  ['Know your BATNA', 'List the actions you could take if talks end, then choose the one that best meets your needs. Use it to set your minimum acceptable terms. Your target is the result you’re aiming for.', '“If we can’t reach a deal by Friday, which available option will I take?”'],
  ['Separate people from the problem', 'Acknowledge the friction, then name the concrete issue you can work on together.', '“I know this has been frustrating. Can we look at what needs to happen next?”'],
  ['Find the interests', 'A position is what someone says they want. An interest is what they need it to accomplish.', '“What would that solve for you?”'],
  ['Invent options for mutual gain', 'Look for differences in timing, priorities, costs or responsibilities. Generate options before committing.', '“What if we changed the timing?”'],
  ['Use objective criteria', 'Agree on a standard independent of either side’s demands. Apply the same standard to both proposals.', '“What comparables or standards should we both use?”']
];

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '[]');
    return Array.isArray(saved) ? cases.filter(c => saved.includes(c.id)).map(c => c.id) : [];
  } catch {
    return [];
  }
}

function writeProgress(ids) {
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(ids)); }
  catch { /* Progress still works in memory when storage is unavailable. */ }
}

function CaseIcon(props) {
  return <span class="case-icon" aria-hidden="true">{icons[props.scenario.icon]}</span>;
}

function Dialog(props) {
  return <dialog ref={props.dialogRef} class={['guide', props.class]} aria-labelledby={props.id}>
    <div class="guide-header">
      <h2 id={props.id}>{props.title}</h2>
      <form method="dialog"><button class="close-button" aria-label={'Close ' + props.title.toLowerCase()}>×</button></form>
    </div>
    {props.children}
  </dialog>;
}

function ScenarioPicker(props) {
  return <Dialog dialogRef={props.dialogRef} id="scenarios-title" title="Scenarios" class="scenario-dialog">
    <div class="case-list">
      <For each={cases}>{scenario => <button class="case-link" data-case={scenario.id}
        aria-current={props.scenario === scenario ? 'true' : undefined}
        onClick={() => props.select(scenario)}>
        <CaseIcon scenario={scenario} />
        <span class="case-label"><strong>{scenario.title}</strong><small>{scenario.place}</small></span>
        <Show when={props.completed.includes(scenario.id)}><span class="check" role="img" aria-label="Completed">✓</span></Show>
      </button>}</For>
    </div>
    <p class="case-progress">{props.completed.length} of {cases.length} scenarios played</p>
  </Dialog>;
}

function CaseNotes(props) {
  return <div class="case-notes">
    <div class="notes-section">
      <p class="overline">Your brief</p>
      <p>{props.scenario.brief}</p>
    </div>
    <div class="notes-section">
      <p class="overline">Your BATNA</p>
      <Show when={props.phase !== 'identify'} fallback={<p class="muted">Work out your fallback with the coach to add it here.</p>}>
        <p>{props.scenario.fallback}</p>
        <Show when={props.phase !== 'compare'}><div class="benchmark"><strong>What a deal needs to beat</strong><p>{prep[props.scenario.id].baseline}</p></div></Show>
      </Show>
    </div>
    <Show when={props.scenario.evidence}><div class="notes-section"><p class="overline">Your evidence</p><p>{props.scenario.evidence}</p></div></Show>
    <p class="source-note">{props.scenario.source}</p>
  </div>;
}

function revealOption(button) {
  const list = button.closest('.choices');
  const option = button.parentElement;
  const listBounds = list.getBoundingClientRect();
  const optionBounds = option.getBoundingClientRect();
  const top = optionBounds.top - listBounds.top;
  const bottom = optionBounds.bottom - listBounds.bottom;
  if (top < 0 || optionBounds.height > list.clientHeight) list.scrollTop += top;
  else if (bottom > 0) list.scrollTop += bottom;
}

function ReplyOptions(props) {
  const prefix = createUniqueId();
  const [opened, setOpened] = createSignal();
  const options = () => props.options ?? props.assessment.options;
  const expandedIds = createMemo(() => {
    const assessment = props.assessment;
    if (!assessment) return [];
    const state = opened();
    if (state?.assessment === assessment) return state.ids;
    return props.pick ? assessment.options.map(option => option.id) : [assessment.selected];
  });
  const bestLabel = createMemo(() => props.assessment?.options.filter(option => option.strongest).length > 1 ? 'Joint strongest' : 'Best reply');

  return <div class={['choices', { many:options().length > 4, reviewing:!!props.assessment }]}>
    <For each={options()}>{(choice, index) => {
      const review = () => props.assessment?.options[index()];
      const picked = () => props.assessment?.selected === choice.id;
      const expanded = () => expandedIds().includes(choice.id);
      const detailId = `${prefix}-reply-${index()}`;

      function activate(event) {
        if (!review()) return props.pick(choice.id);
        const button = event.currentTarget;
        const wasExpanded = expanded();
        const ids = wasExpanded ? expandedIds().filter(id => id !== choice.id) : [...expandedIds(), choice.id];
        setOpened({ assessment:props.assessment, ids });
        if (!wasExpanded) requestAnimationFrame(() => { if (button.isConnected) revealOption(button); });
      }

      return <div class={['reply-option', { expanded:expanded(), picked:picked() }]}>
        <button class="choice" onClick={activate} aria-expanded={review() ? String(expanded()) : undefined}
          aria-controls={review() ? detailId : undefined} data-picked={picked() ? '' : undefined}>
          <span><Show when={choice.recipient}><small class="choice-route">{choice.recipient}</small></Show>{choice.say}</span>
          <span class="choice-end">
            <Show when={picked()}><span class="picked-label">Your reply</span></Show>
            <Show when={review()?.strongest}><span class="best-label">{bestLabel()}</span></Show>
            <span class={['send', { 'choice-chevron':!!review() }]} aria-hidden="true"><Show when={!review()}>→</Show></span>
          </span>
        </button>
        <Show when={review()}>{option => <div class="option-feedback" id={detailId} hidden={!expanded()}>
          <p><span class={['verdict', option().verdict]}>{verdictLabels[option().verdict]}</span> {option().reason}</p>
          <dl class="tradeoff">
            <dt>Strength</dt><dd>{option().strength}</dd>
            <dt>Weakness</dt><dd>{option().weakness}</dd>
          </dl>
          <Show when={option().repair}><p class="repair"><strong>Try this.</strong> {option().repair}</p></Show>
        </div>}</Show>
      </div>;
    }}</For>
  </div>;
}

function Message(props) {
  const message = props.message;
  const isCoach = message.speaker === 'coach';
  const isPlayer = message.speaker === 'player';
  const name = isCoach ? 'Coach' : isPlayer ? 'You' : message.name ?? props.scenario.person;
  const initial = isCoach ? 'C' : message.name ? message.name[0] : props.scenario.initials;
  const paragraphs = Array.isArray(message.body) ? message.body : [message.body];

  return <article class={['message', { own:isPlayer, coaching:isCoach }]}>
    <Show when={!isPlayer}><span class="avatar" aria-hidden="true">{initial}</span></Show>
    <div class="message-content">
      <p class="speaker">{name}<Show when={message.recipient}><span class="message-route"> · {message.recipient}</span></Show></p>
      <Show when={message.result} fallback={
        <Show when={message.reflection} fallback={<div class="bubble"><For each={paragraphs}>{paragraph => <p>{paragraph}</p>}</For></div>}>
          {reflection => <div class="bubble practice-review">
            <h2>Review your decisions</h2>
            <p>{reflection().pattern}</p>
            <p class="model"><strong>One possible opening</strong> “{reflection().example}”</p><p class="model"><strong>One possible decision after the update</strong> {reflection().close}</p>
            <ul><For each={reflection().checklist}>{point => <li>{point}</li>}</For></ul>
          </div>}
        </Show>
      }>{result => <div class={['result', { 'strong-result': ['Agreement','Fallback used'].includes(result().kind) }]}>
        <p class="overline">{result().kind}</p>
        <h2>{result().title}</h2>
        <p>{result().text}</p>
        <Show when={message.recap?.mistakes || message.recap?.breaches}>
          <p class="decision-recap"><strong>Decisions to review</strong>
            <Show when={message.recap.mistakes}> · {message.recap.mistakes} {message.recap.mistakes === 1 ? 'mistake' : 'mistakes'}</Show>
            <Show when={message.recap.breaches}> · {message.recap.breaches} {message.recap.breaches === 1 ? 'ethical breach' : 'ethical breaches'}</Show>
          </p>
        </Show>
        <p class="replay-note"><strong>On your next run</strong> {result().tryNext}</p>
      </div>}</Show>
      <Show when={message.assessment}>{assessment => <details class="review-archive">
        <summary>Review reply options</summary>
        <ReplyOptions assessment={assessment()} />
      </details>}</Show>
      <Show when={message.feedback && !message.feedbackReviewed}>{evaluation => <Show when={evaluation().text} fallback={
        <div class={['feedback', evaluation().verdict]}><strong class="verdict">{verdictLabels[evaluation().verdict]}</strong></div>
      }>
        <div class="feedback">
          <p><strong class={['verdict', evaluation().verdict]}>{verdictLabels[evaluation().verdict]}</strong> {evaluation().title}</p>
          <p>{evaluation().text}</p>
          <Show when={evaluation().repair}><p class="repair"><strong>Try this.</strong> {evaluation().repair}</p></Show>
        </div>
      </Show>}</Show>
    </div>
  </article>;
}

function FieldGuide(props) {
  return <dialog ref={props.dialogRef} class="guide" aria-labelledby="guide-title">
    <div class="guide-header">
      <div><h2 id="guide-title">{props.example ? "Worked example" : "Field guide"}</h2><p>{props.example ? "A promise with a deadline" : "Negotiation methods and when to use them"}</p></div>
      <form method="dialog"><button class="close-button" aria-label={props.example ? "Close worked example" : "Close field guide"}>×</button></form>
    </div>
    <Show when={props.example} fallback={<>
    <div class="principles"><For each={principles}>{([title, text, prompt]) => <article>
      <h3>{title}</h3><p>{text}</p><blockquote>{prompt}</blockquote>
    </article>}</For></div>
    <h3 class="guide-subheading">More playbooks</h3>
    <div class="principles"><For each={playbooks}>{([title, author, use, advice, href]) => <article>
      <h3>{title}</h3><p class="guide-byline">{author} · {use}</p><p>{advice}</p>
      <a class="guide-source" href={href} target="_blank" rel="noreferrer">Read about the method <span aria-hidden="true">→</span></a>
    </article>}</For></div>
    <div class="guide-sources">
      <a href={sourceURL} target="_blank" rel="noreferrer">Harvard’s Program on Negotiation <span aria-hidden="true">→</span></a>
      <a href={researchURL} target="_blank" rel="noreferrer">Research on comparing negotiation cases <span aria-hidden="true">→</span></a>
    </div>
    </>}>
      <div class="principles example">
        <article><h3>Courier</h3><p>“We can probably get it there by ten.”</p></article>
        <article><h3>Buyer</h3><p>“Can dispatch confirm ten in writing before my backup expires at five?”</p></article>
        <article><h3>Courier</h3><p>“Dispatch can confirm at five-thirty.”</p></article>
        <article><h3>Buyer</h3><p>“I’ll book the guaranteed slot today.”</p></article>
        <article><h3>Coach</h3><p>The buyer checked who could guarantee delivery, compared the approval time with the backup deadline and acted before the backup expired.</p></article>
      </div>
    </Show>
  </dialog>;
}

function App() {
  const [completed, setCompleted] = createSignal(readProgress());
  const [selected, setSelected] = createSignal(cases[0]);
  const [profile, setProfile] = createSignal('collaborative');
  const [example, setExample] = createSignal(false);
  const [runs, setRuns] = createSignal({});
  const [pendingTurns, setPendingTurns] = createSignal({});
  const [drafts, setDrafts] = createSignal({});
  let thread;
  let guide;
  let scenarioDialog;
  let notesDialog;
  let heading;
  let composer;
  let composerPanel;
  let draftInput;

  const runKey = () => selected().id === 'review' ? 'review-' + profile() : selected().id;
  const selectedProfile = () => profiles.find(item => item.id === profile());
  const run = createMemo(() => runs()[runKey()] ?? createRun(selected(), profile()));
  const pending = () => pendingTurns()[runKey()];
  const choices = createMemo(() => choicesFor(selected(), run()));
  const draft = () => drafts()[runKey()] ?? '';
  const phaseLabel = createMemo(() => {
    if (run().phase === 'done') return 'Complete';
    if (run().phase === 'practice') return 'Fresh case · ' + (run().practiceStep + 1) + ' of 2';
    if (run().phase === 'live') return run().world ? clockLabel(run().world.hour) : 'Move ' + (run().round + 1) + ' of ' + selected().turns.length;
    return 'BATNA warm-up · ' + (run().phase === 'identify' ? '1' : '2') + ' of 2';
  });

  function scrollToLatest(focusTarget) {
    requestAnimationFrame(() => {
      thread.scrollTop = thread.scrollHeight;
      focusTarget?.()?.focus({ preventScroll:true });
    });
  }

  function showCurrentReview() {
    requestAnimationFrame(() => {
      const button = composerPanel.querySelector('[data-picked]');
      if (!button) return;
      thread.scrollTop = thread.scrollHeight;
      button.focus({ preventScroll:true });
      revealOption(button);
    });
  }

  function select(scenario) {
    if (scenarioDialog.open) scenarioDialog.close();
    if (selected() === scenario) return;
    setSelected(scenario);
    if (pending()) showCurrentReview();
    else scrollToLatest(() => run().phase === 'practice' ? draftInput : heading);
  }

  function record(updated) {
    const key = runKey();
    const id = selected().id;
    setRuns(previous => ({ ...previous, [key]:updated }));
    if (updated.result && !completed().includes(id)) {
      const next = [...completed(), id];
      setCompleted(next);
      writeProgress(next);
    }
  }

  function setPending(turn) {
    const key = runKey();
    setPendingTurns(previous => ({ ...previous, [key]:turn }));
  }

  function pick(id) {
    if (pending()) return;
    const turn = reviewReply(selected(), run(), id);
    if (!turn) return;
    setPending(turn);
    showCurrentReview();
  }

  function continueWithReply() {
    const turn = pending();
    if (!turn) return;
    record(turn.next);
    setPending(null);
    scrollToLatest(() => composer);
  }

  function restart() {
    setDraft('');
    setPending(null);
    record(createRun(selected(), profile(), run().world?.variant));
    scrollToLatest(() => composer);
  }

  function replay() {
    setDraft('');
    record(replayNegotiation(selected(), run()));
    scrollToLatest(() => composer);
  }

  function beginPractice() {
    record(startPractice(selected(), run()));
    scrollToLatest(() => draftInput);
  }

  function setDraft(value) {
    const id = runKey();
    setDrafts(previous => ({ ...previous, [id]:value }));
  }

  function submitPractice(event) {
    event.preventDefault();
    if (!draft().trim()) return;
    const updated = reviewPractice(selected(), run(), draft());
    record(updated);
    setDraft('');
    scrollToLatest(() => updated.phase === 'practice' ? draftInput : composer);
  }

  function goBackToOutcome() {
    record(leavePractice(run()));
    scrollToLatest(() => composer);
  }

  function openGuide(showExample) {
    setExample(showExample);
    guide.showModal();
  }

  function changeProfile(value) {
    setProfile(value);
    if (pending()) showCurrentReview();
    else scrollToLatest();
  }

  function nextScenario() {
    select(cases[(cases.indexOf(selected()) + 1) % cases.length]);
  }

  return <>
    <a href="#chat-title" class="skip">Skip to conversation</a>
    <header class="site-header">
      <div class="header-inner">
        <div class="brand"><span class="brand-icon" aria-hidden="true"><i /><i /></span><span>The Negotiation Room</span></div>
        <nav class="header-actions" aria-label="Game">
          <button class="nav-button" onClick={() => scenarioDialog.showModal()}>Scenarios</button>
          <button class="nav-button" onClick={() => openGuide(false)}>Field guide</button>
        </nav>
      </div>
    </header>

    <main class="chat" data-case={selected().id} aria-labelledby="chat-title">
      <header class="case-header">
        <div class="case-kicker">
          <p class="case-place">{selected().place}</p>
          <div class="chat-actions">
            <button class="text-button" onClick={() => notesDialog.showModal()}>Case notes</button>
            <Show when={pending() || run().messages.some(message => message.speaker === 'player')}>
              <button class="text-button restart" onClick={restart} aria-label="Restart scenario"><span aria-hidden="true">↻</span> Restart</button>
            </Show>
          </div>
        </div>
        <div class="chat-heading">
          <h1 id="chat-title" ref={heading} tabindex="-1">{selected().title}</h1>
          <p>{run().phase === 'practice' ? 'Coach' : run().phase === 'live' || run().phase === 'done' ? selected().person + ' · ' + selected().role : 'Prep with your coach'}<span class="phase"> · {phaseLabel()}</span></p>
        </div>
        <Show when={run().world}>
          <div class="profile-bar">
            <label class="profile-select">Counterpart style
              <select value={profile()} onChange={event => changeProfile(event.currentTarget.value)}>
                <For each={profiles}>{item => <option value={item.id}>{item.label}</option>}</For>
              </select>
            </label>
            <Show when={run().phase === 'live'} fallback={<span class="profile-description">{selectedProfile().description}</span>}>
              <span class="fallback-status"><strong>Outside offer</strong> {fallbackLabel(run().world)}</span>
            </Show>
          </div>
        </Show>
      </header>

      <div class="thread" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" ref={thread} tabindex="0">
        <div class="thread-inner">
          <For each={run().messages}>{message => <Message message={message} scenario={selected()} />}</For>
        </div>
      </div>

      <div class="composer" ref={composerPanel}>
        <div class="composer-inner">
          <Switch>
            <Match when={run().phase === 'practice'}>
              <h2 ref={composer} tabindex="-1">{run().practiceStep ? 'Decide after the update' : 'Use your own words'}</h2>
              <form class="practice-form" onSubmit={submitPractice}>
                <label class="sr-only" for="practice-draft">Write your reasoning and reply</label>
                <textarea id="practice-draft" ref={draftInput} value={draft()} onInput={event => setDraft(event.currentTarget.value)} placeholder="Write your reasoning and what you’d say…" rows="3" maxlength="1200" required />
                <div class="outcome-actions">
                  <button class="primary" type="submit" disabled={!draft().trim()}>{run().practiceStep ? 'Review your decisions' : 'Send opening reply'} <span aria-hidden="true">→</span></button>
                  <button class="secondary" type="button" onClick={goBackToOutcome}>Back to outcome</button>
                </div>
              </form>
            </Match>
            <Match when={run().phase === 'done'}>
              <h2 ref={composer} tabindex="-1">Keep practising</h2>
              <div class="outcome-actions">
                <Show when={!run().practised}><button class="primary" onClick={beginPractice}>Try a fresh case <span aria-hidden="true">→</span></button></Show>
                <button class="secondary" onClick={replay}>Replay negotiation <span aria-hidden="true">↻</span></button>
                <button class="secondary" onClick={nextScenario}>Next scenario <span aria-hidden="true">→</span></button>
              </div>
            </Match>
            <Match when={true}>
              <div class="composer-heading">
                <h2 ref={composer} tabindex="-1">{pending() ? 'Coach feedback' : 'Choose your reply'}</h2>
                <Show when={!pending() && run().phase === 'identify'}><button class="text-button" onClick={() => openGuide(true)}>See a worked example</button></Show>
              </div>
              <ReplyOptions options={choices()} assessment={pending()?.assessment} pick={pick} />
              <Show when={pending()}><div class="next-row">
                <p>Continue with your reply.</p>
                <button class="primary" onClick={continueWithReply}>Next <span aria-hidden="true">→</span></button>
              </div></Show>
            </Match>
          </Switch>
        </div>
      </div>
    </main>

    <ScenarioPicker scenario={selected()} completed={completed()} select={select} dialogRef={element => { scenarioDialog = element; }} />
    <Dialog dialogRef={element => { notesDialog = element; }} id="notes-title" title="Case notes">
      <CaseNotes scenario={selected()} phase={run().phase} />
    </Dialog>
    <FieldGuide example={example()} dialogRef={element => { guide = element; }} />
  </>;
}

render(() => <App />, document.getElementById('app'));
