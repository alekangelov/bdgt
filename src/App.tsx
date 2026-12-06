import { ChartColumn, CalendarDays, Plus, Wallet } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { href, useRoute } from './router';
import { Add } from './screens/Add';
import { Budget } from './screens/Budget';
import { Celebrate } from './screens/Celebrate';
import { CsvImport } from './screens/CsvImport';
import { History } from './screens/History';
import { useGamify } from './screens/gamify';
import { type Model, useModel } from './screens/model';
import { Onboarding } from './screens/Onboarding';
import { Settings } from './screens/Settings';
import { Stats } from './screens/Stats';
import { Today } from './screens/Today';
import { TxEdit } from './screens/TxEdit';
import { Wishlist } from './screens/Wishlist';
import { repo } from './store';
import { Toast } from './ui/toast';

const TABS = [
  { path: '', label: 'Today', Icon: CalendarDays },
  { path: 'add', label: 'Add', Icon: Plus },
  { path: 'budget', label: 'Budget', Icon: Wallet },
  { path: 'stats', label: 'Stats', Icon: ChartColumn },
] as const;

/** Which tab a route belongs to. */
const TAB_OF: Record<string, string> = { '': '', add: 'add', tx: '', history: '', wishlist: '', budget: 'budget', stats: 'stats', settings: '', import: '' };

export function App() {
  const m = useModel();
  if (!m) return null;
  if (!m.settings.onboarded) return <Onboarding />;
  return <Shell m={m} />;
}

function Shell({ m }: { m: Model }) {
  // Query strings (deep links like #/add?amount=3.20) aren't part of the route.
  const raw = useRoute();
  const route = raw.map((seg) => seg.split('?')[0] ?? '').filter(Boolean);
  const [top = '', ...rest] = route;
  const g = useGamify(m);
  // A new day while the app stays open: post what came due.
  useEffect(() => {
    void repo.runAutoPost(m.today).catch(() => 0);
  }, [m.today]);

  let screen;
  switch (top) {
    case 'add': screen = <Add m={m} />; break;
    case 'tx': screen = <TxEdit m={m} id={rest[0] ?? ''} />; break;
    case 'budget': screen = <Budget m={m} path={rest} />; break;
    case 'stats': screen = <Stats m={m} g={g} path={rest} />; break;
    case 'settings': screen = <Settings m={m} path={rest} />; break;
    case 'history': screen = <History m={m} />; break;
    case 'wishlist': screen = <Wishlist m={m} />; break;
    case 'import': screen = <CsvImport m={m} />; break;
    default: screen = <Today m={m} g={g} />;
  }

  const activeTab = TAB_OF[top] ?? '';
  const tabIdx = Math.max(0, TABS.findIndex((t) => t.path === activeTab));

  // Deeper = push, shallower = pop, sideways = fade. Only within one tab.
  const routeKey = route.join('/');
  const prev = useRef({ key: routeKey, depth: route.length, tab: activeTab });
  let motion = 'fade';
  if (prev.current.key !== routeKey && prev.current.tab === activeTab) {
    motion = route.length > prev.current.depth ? 'push' : route.length < prev.current.depth ? 'pop' : 'fade';
  }
  useEffect(() => {
    prev.current = { key: routeKey, depth: route.length, tab: activeTab };
  }, [routeKey, route.length, activeTab]);

  return (
    <>
      <main key={routeKey} className={`route route-${motion}`}>{screen}</main>
      <nav className="tabs" aria-label="Main">
        <span className="tab-lens" aria-hidden="true" style={{ transform: `translateX(${tabIdx * 100}%)` }} />
        {TABS.map(({ path, label, Icon }) => (
          <a key={label} className="tab" href={href(path)} aria-current={activeTab === path && (path !== '' || top === '') ? 'page' : undefined}>
            <Icon aria-hidden="true" />
            {label}
          </a>
        ))}
      </nav>
      <Toast />
      <Celebrate m={m} g={g} />
    </>
  );
}
