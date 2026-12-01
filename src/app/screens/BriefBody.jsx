import { For, Show } from 'solid-js';
import Icon from '../ui/Icon.jsx';
import { copy } from '../copy.js';

// The brief, interests before positions: the problem, what you need, Maya's side (fills in as you ask),
// the options, the standards, and your numbers last. `data` is engine.brief(...). `turns` is the transcript, live only.
function Section(props) {
  return (
    <section class={['bsec', props.class]} aria-labelledby={'bsec-' + props.n}>
      <div class="bsec__head">
        <span class="bsec__n" aria-hidden="true">{props.n}</span>
        <div>
          <h3 class="bsec__title" id={'bsec-' + props.n}>{props.data.heading}</h3>
          <p class="bsec__desc">{props.data.descriptor}</p>
        </div>
      </div>
      <div class="bsec__body">{props.children}</div>
    </section>
  );
}

function Heard(props) {
  return (
    <li class="know know--yes">
      <span class="know__mark" aria-hidden="true"><Icon name="check" /></span>
      <div>
        <p class="know__title">{props.item.title}</p>
        <p class="know__quote">{props.item.text}</p>
        <p class="know__from">{copy.brief.from(props.item.from)}</p>
      </div>
    </li>
  );
}

function Ask(props) {
  return (
    <li class="know know--no">
      <span class="know__mark" aria-hidden="true"><Icon name="question" /></span>
      <p class="know__ask">{props.item.ask}</p>
    </li>
  );
}

export default function BriefBody(props) {
  const d = () => props.data;
  return (
    <div class="brief">
      <Section n="1" data={d().problem}>
        <p class="brief__lead">{d().problem.text}</p>
        <Show when={props.live && d().problem.agreed}>
          <div class="agreed">
            <p class="label">{d().problem.agreed.label}</p>
            <p class="know__quote">{d().problem.agreed.text}</p>
          </div>
        </Show>
        <p class="label brief__sub">{copy.brief.storyHeading}</p>
        <For each={d().problem.story}>{(p) => <p>{p}</p>}</For>
        <p class="brief__alt">{d().problem.alternative}</p>
        <p class="label brief__sub">{d().problem.people.heading}</p>
        <ul class="stds">
          <For each={d().problem.people.items}>
            {(p) => (
              <li>
                <b>{p.name}.</b> {p.role}
              </li>
            )}
          </For>
        </ul>
      </Section>

      <Section n="2" data={d().needs}>
        <ol class="needs">
          <For each={d().needs.items}>
            {(item) => (
              <li>
                <b>{item.title}.</b> {item.why}
              </li>
            )}
          </For>
        </ol>
      </Section>

      <Section n="3" data={d().maya}>
        <Show when={d().maya.learned.length} fallback={<p class="brief__empty">{d().maya.empty}</p>}>
          <p class="label">{d().maya.learnedLabel}</p>
          <ul class="knows">
            <For each={d().maya.learned}>{(item) => <Heard item={item} />}</For>
          </ul>
        </Show>
        <Show when={d().maya.unknown.length}>
          <p class="label brief__sub">{d().maya.unknownLabel}</p>
          <ul class="knows">
            <For each={d().maya.unknown}>{(item) => <Ask item={item} />}</For>
          </ul>
        </Show>
        <p class="brief__note">{d().maya.always}</p>
      </Section>

      <Section n="4" data={d().options}>
        <ul class="opts">
          <For each={d().options.items}>
            {(item) => (
              <li>
                <span class="opts__label">{item.label}</span>
                <Show when={item.learned.length}>
                  <ul class="knows knows--in">
                    <For each={item.learned}>{(x) => <Heard item={x} />}</For>
                  </ul>
                </Show>
              </li>
            )}
          </For>
        </ul>
        <Show when={d().options.unknown.length}>
          <p class="label brief__sub">{d().maya.unknownLabel}</p>
          <ul class="knows">
            <For each={d().options.unknown}>{(item) => <Ask item={item} />}</For>
          </ul>
        </Show>
      </Section>

      <Section n="5" data={d().standards}>
        <ul class="stds">
          <For each={d().standards.items}>
            {(item) => (
              <li>
                <b>{item.label}.</b> {item.text}
              </li>
            )}
          </For>
        </ul>
        <p class="brief__note">{d().standards.note}</p>
        <p class="brief__out"><b>{d().standards.leaveOut.label}.</b> {d().standards.leaveOut.text}</p>
        <Show when={d().standards.learned.length}>
          <ul class="knows">
            <For each={d().standards.learned}>{(item) => <Heard item={item} />}</For>
          </ul>
        </Show>
        <p class="brief__note">{copy.brief.adsNote}</p>
      </Section>

      <Section n="6" data={d().numbers} class="bsec--numbers">
        <p class="brief__note">{d().numbers.note}</p>
        <dl class="nums">
          <For each={d().numbers.rows}>
            {(row) => (
              <div class="num">
                <dt class="label">{row.label}</dt>
                <dd>
                  <span class="num__figure">{row.figure}</span>
                  <span class="num__from">{row.from}</span>
                </dd>
              </div>
            )}
          </For>
        </dl>
        <p class="label brief__sub">{d().numbers.adsHeading}</p>
        <ul class="stds">
          <For each={d().numbers.ads}>
            {(ad) => (
              <li>
                <b>{ad.label}.</b> {ad.range}
              </li>
            )}
          </For>
        </ul>
      </Section>

      <Show when={props.live}>
        <section class="bsec" aria-labelledby="bsec-7">
          <div class="bsec__head">
            <span class="bsec__n" aria-hidden="true">7</span>
            <div>
              <h3 class="bsec__title" id="bsec-7">{copy.brief.soFar}</h3>
              <p class="bsec__desc">{copy.brief.soFarHint}</p>
            </div>
          </div>
          <div class="bsec__body sofar">
            <Show when={(props.turns || []).length} fallback={<p class="brief__empty">{copy.brief.nothingSaid}</p>}>
              <For each={props.turns}>
                {(t) => (
                  <>
                    <For each={t.counterpart}>{(l) => <p><b>{l.speaker}:</b> {l.text}</p>}</For>
                    <p><b>{copy.brief.you}:</b> {t.chosen.text}</p>
                    <For each={t.replies}>{(l) => <p><b>{l.speaker}:</b> {l.text}</p>}</For>
                  </>
                )}
              </For>
            </Show>
          </div>
        </section>
      </Show>
    </div>
  );
}
