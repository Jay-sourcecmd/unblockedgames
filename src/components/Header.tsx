interface HeaderProps {
  activeNav: string;
  onSelectNav: (category: string) => void;
  onGoHome: () => void;
  onOpenAddGame: () => void;
}

const NAV_ITEMS = [
  { label: 'All Games', value: 'All' },
  { label: 'Arcade', value: 'Arcade' },
  { label: 'Puzzle', value: 'Puzzle' },
  { label: 'Favorites', value: 'Favorites' },
];

export function Header({ activeNav, onSelectNav, onGoHome, onOpenAddGame }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded"
        >
          Recess Arcade
        </a>

        <nav aria-label="Primary categories" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onSelectNav(item.value)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 rounded-sm cursor-pointer ${
                  isActive
                    ? 'border-orange-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddGame}
            className="px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
          >
            Add Game
          </button>
        </div>
      </div>
    </header>
  );
}
