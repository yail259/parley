import Shell from '../ui/Shell.jsx';
import TopBar from '../ui/TopBar.jsx';
import Button from '../ui/Button.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { go } from '../router.js';
import { paths } from '../routes.js';
import { copy } from '../copy.js';

export default function NotFound() {
  return (
    <Shell
      top={<TopBar title={copy.notFound.title} right={<ThemeToggle />} />}
      dock={<Button onClick={() => go(paths.home)}>{copy.notFound.home}</Button>}
    >
      <div class="page">
        <p>{copy.notFound.text}</p>
      </div>
    </Shell>
  );
}
