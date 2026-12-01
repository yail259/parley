import { Show } from 'solid-js';
import Icon from './Icon.jsx';
import { theme, toggleTheme } from '../theme.js';
import { copy } from '../copy.js';

// The icon shows what a press will switch to.
export default function ThemeToggle() {
  return (
    <button class="iconbtn" type="button" aria-label={theme() === 'dark' ? copy.theme.toLight : copy.theme.toDark} onClick={toggleTheme}>
      <Show when={theme() === 'dark'} fallback={<Icon name="moon" />}>
        <Icon name="sun" />
      </Show>
    </button>
  );
}
