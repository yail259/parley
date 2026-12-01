import { createMemo, For, Show } from 'solid-js';
import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { store } from '../store.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';
import { dayOf } from '../habit.js';
import { scenes } from '../../scenes/index.js';
import { KINDS, dueKeys, hasSide } from '../practice.js';
import { skillLevels } from '../skills.js';

// The practice hub: the four drills, and how far each skill has come.
export default function Practice() {
  const st = () => store.state();
  const lessons = scenes();
  const due = createMemo(() => dueKeys(st(), dayOf(new Date())).length);
  const skills = createMemo(() => skillLevels(st().sessions));
  const usable = (k) => k !== 'side' || hasSide(lessons);
  const drill = (k) => (st().drills && st().drills[k]) || { plays: 0, best: 0 };

  return (
    <Shell noDock top={<TopBar title={copy.practice.title} back={{ label: copy.practice.back, href: paths.home }} right={<ThemeToggle />} />}>
      <div class="page practice">
        <p class="home__lead">{copy.practice.lead}</p>

        <section aria-labelledby="drills-title">
          <h2 class="sechead" id="drills-title">{copy.practice.drillsTitle}</h2>
          <div class="drills">
            <For each={KINDS}>
              {(k) => (
                <a class={['drillcard', { 'is-empty': !usable(k) }]} href={usable(k) ? paths.drillOf(k) : undefined} aria-disabled={usable(k) ? undefined : 'true'} data-drill={k}>
                  <span class="drillcard__title">
                    {copy.practice.kinds[k].title}
                    <Show when={k === 'quick' && due() > 0}><span class="due">{copy.practice.due(due())}</span></Show>
                  </span>
                  <span class="drillcard__text">{usable(k) ? copy.practice.kinds[k].text : copy.practice.empty}</span>
                  <span class="drillcard__meta">{copy.practice.played(drill(k).plays, drill(k).best)}</span>
                </a>
              )}
            </For>
          </div>
        </section>

        <section aria-labelledby="skills-title" class="skillsec">
          <h2 class="sechead" id="skills-title">{copy.practice.skillsTitle}</h2>
          <p class="small">{copy.practice.skillsLead}</p>
          <ul class="skills">
            <For each={skills()}>
              {(k) => (
                <li class="skill" data-skill={k.id}>
                  <p class="skill__top"><span class="skill__name">{k.name}</span><span class="skill__level">{'Level ' + (k.level + 1) + ' · ' + k.levelName}</span></p>
                  <p class="skill__meaning">{k.meaning}</p>
                  <div class="skill__bar" role="progressbar" aria-label={k.name} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(k.ratio * 100)}>
                    <span class="skill__fill" style={{ width: Math.round(k.ratio * 100) + '%' }} />
                  </div>
                  <p class="skill__foot">{copy.practice.skillMoves(k.moves) + ' · ' + (k.next === null ? copy.practice.skillTop : copy.practice.skillNext(k.next - k.points))}</p>
                </li>
              )}
            </For>
          </ul>
        </section>
      </div>
    </Shell>
  );
}
