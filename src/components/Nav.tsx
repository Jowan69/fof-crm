import type { Route } from '../hooks/useHashRoute';

const TABS: { page: string; label: string }[] = [
  { page: 'overview', label: 'Overview' },
  { page: 'members', label: 'All Members' },
  { page: 'followups', label: 'Follow-ups' },
  { page: 'new', label: 'New Members' },
  { page: 'highly-active', label: 'Highly Active' },
  { page: 'at-risk', label: 'At Risk / Dormant' },
  { page: 'ai', label: 'AI Assistant' },
  { page: 'help', label: 'Help' },
];

export function Nav({ route, navigate }: { route: Route; navigate: (page: string) => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <button
          onClick={() => navigate('overview')}
          className="flex items-center gap-2 text-sm font-bold text-neutral-900"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-xs text-white">
            FoF
          </span>
          Friends of Finance CRM
        </button>
        <nav className="flex flex-wrap gap-1 text-sm">
          {TABS.map((t) => (
            <button
              key={t.page}
              onClick={() => navigate(t.page)}
              className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                route.page === t.page
                  ? 'bg-indigo-600 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
