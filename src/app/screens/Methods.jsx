import { For, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { methods } from '../../salary2/index.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';

const DATA = methods();

// How the advice is sourced (REBUILD-SPEC 5.4). The only screen where sources and the strength of the evidence appear.
export default function Methods() {
  const t = copy.methods;
  const kinds = [['skill', t.skills], ['instinct', t.instincts]];
  return (
    <Shell
      top={<TopBar title={t.title} back={{ label: t.back, href: paths.home }} right={<ThemeToggle />} />}
      dock={<a class="btn btn--quiet" href={paths.home}>{t.back}</a>}
    >
      <div class="page methods">
        <p class="page__lead">{t.lead}</p>
        <p>{t.intro}</p>
        <h2 class="card__title">{t.principles}</h2>
        <ol class="methods__list">
          <For each={DATA.principles}>
            {(p) => (
              <li class="card methods__item">
                <p class="methods__text">{p.text}</p>
                <p class="small"><b>{t.source}:</b> {p.source}</p>
                <Show when={p.own}><p class="methods__own">{t.own}</p></Show>
                <p class="small"><b>{t.evidence}:</b> {p.evidence}</p>
              </li>
            )}
          </For>
        </ol>
        <h2 class="card__title">{t.approaches}</h2>
        <p class="small">{t.approachesIntro}</p>
        <For each={kinds}>
          {([kind, label]) => (
            <section class="card">
              <h3 class="label">{label}</h3>
              <dl class="methods__names">
                <For each={DATA.approaches.filter((a) => a.kind === kind)}>
                  {(a) => (
                    <div class="methods__name">
                      <dt>{a.name}</dt>
                      <dd class="small">{a.meaning}</dd>
                    </div>
                  )}
                </For>
              </dl>
            </section>
          )}
        </For>
      </div>
    </Shell>
  );
}
