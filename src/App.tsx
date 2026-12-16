import { useEffect, useMemo, useState } from 'react';
import { Code2, Play, Search, Shuffle } from 'lucide-react';
import type { GameEntry } from './types/game';
import { extractCategories, filterGames, normalizeGamesCatalog } from './utils/gamesCatalog';
import { Header } from './components/Header';
import { GameCard } from './components/GameCard';
import { GameCoverArt } from './components/GameCoverArt';
import { GamePlayer } from './components/GamePlayer';
import { AddGameModal } from './components/AddGameModal';
import { JsonCatalogModal } from './components/JsonCatalogModal';

const FAVORITES_KEY = 'recess_arcade_favorites_v1';
const CUSTOM_GAMES_KEY = 'recess_arcade_custom_games_v1';

function readStoredIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function readStoredCustomGames(): GameEntry[] {
  try {
    const raw = localStorage.getItem(CUSTOM_GAMES_KEY);
    if (!raw) return [];
    return normalizeGamesCatalog(JSON.parse(raw)).map((g) => ({ ...g, isCustom: true }));
  } catch {
    return [];
  }
}

export default function App() {
  const [baseGames, setBaseGames] = useState<GameEntry[]>([]);
  const [customGames, setCustomGames] = useState<GameEntry[]>(() => readStoredCustomGames());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readStoredIds(FAVORITES_KEY));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/games.json');
      if (!response.ok) {
        throw new Error(`Could not load games.json (status ${response.status})`);
      }
      const data: unknown = await response.json();
      setBaseGames(normalizeGamesCatalog(data));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load games catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  const allGames = useMemo(() => [...customGames, ...baseGames], [customGames, baseGames]);

  useEffect(() => {
    if (allGames.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const gameParam = params.get('game');
    const autostart = params.get('autostart') === '1';

    if (gameParam) {
      const found = allGames.find((g) => g.id === gameParam);
      if (found) setActiveGameId(found.id);
    } else if (autostart && !activeGameId) {
      setActiveGameId(allGames[0].id);
    }
  }, [allGames, activeGameId]);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const existingIdSet = useMemo(() => new Set(allGames.map((g) => g.id)), [allGames]);

  const categories = useMemo(() => {
    const baseCats = extractCategories(allGames);
    return [...baseCats, 'Favorites'];
  }, [allGames]);

  const filteredGames = useMemo(
    () =>
      filterGames(allGames, {
        search,
        category: activeCategory,
        favoriteIds: favoriteSet,
      }),
    [allGames, search, activeCategory, favoriteSet]
  );

  const activeGame = useMemo(
    () => allGames.find((g) => g.id === activeGameId) ?? null,
    [allGames, activeGameId]
  );

  const featuredGame = useMemo(
    () => allGames.find((g) => g.featured) ?? allGames[0] ?? null,
    [allGames]
  );

  const toggleFavorite = (gameId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleAddCustomGame = (game: GameEntry) => {
    setCustomGames((prev) => {
      const next = [game, ...prev];
      try {
        localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    setActiveCategory('All');
    setSearch('');
  };

  const handleDeleteCustomGame = (gameId: string) => {
    setCustomGames((prev) => {
      const next = prev.filter((g) => g.id !== gameId);
      try {
        localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (activeGameId === gameId) setActiveGameId(null);
  };

  const handleSelectNav = (category: string) => {
    setActiveCategory(category);
    setActiveGameId(null);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f4f5f7] text-slate-900">
      <Header
        activeNav={activeCategory}
        onSelectNav={handleSelectNav}
        onGoHome={() => {
          setActiveGameId(null);
          setActiveCategory('All');
          setSearch('');
        }}
        onOpenAddGame={() => setShowAddModal(true)}
      />

      <main className="flex-1">
        {activeGame ? (
          <GamePlayer
            game={activeGame}
            otherGames={allGames.filter((g) => g.id !== activeGame.id)}
            isFavorite={favoriteSet.has(activeGame.id)}
            onBack={() => setActiveGameId(null)}
            onSelectGame={(g) => setActiveGameId(g.id)}
            onToggleFavorite={toggleFavorite}
          />
        ) : (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
            {featuredGame && !search && activeCategory === 'All' && (
              <section
                aria-label="Featured game"
                className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="text-xs font-medium text-slate-500 flex items-center gap-2">
                      <span>Featured Pick</span>
                      <span aria-hidden="true">·</span>
                      <span>{featuredGame.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{allGames.length} Games Ready</span>
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                      Instant browser games, loaded straight from JSON
                    </h1>
                    <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                      Every game in this library is stored as a clean iframe entry inside{' '}
                      <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                        games.json
                      </code>
                      —no accounts, no trackers, and instant keyboard-ready play.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveGameId(featuredGame.id)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Play {featuredGame.title}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowJsonModal(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                    >
                      <Code2 className="w-4 h-4" aria-hidden="true" />
                      <span>View games.json</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 relative min-h-[220px] lg:h-full bg-slate-900">
                  <GameCoverArt game={featuredGame} className="lg:h-full" />
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent text-white">
                    <div className="font-display text-base font-semibold">{featuredGame.title}</div>
                    <div className="text-xs text-slate-200">{featuredGame.controls}</div>
                  </div>
                </div>
              </section>
            )}

            <section aria-label="Game catalog" className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
                  {categories.map((cat) => {
                    const isSelected = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
                          isSelected
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  <div className="relative flex-1 md:w-64">
                    <label htmlFor="game-search-input" className="sr-only">
                      Search games
                    </label>
                    <Search
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="game-search-input"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search games..."
                      className="w-full pl-9 pr-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-orange-600"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (allGames.length === 0) return;
                      const pick = allGames[Math.floor(Math.random() * allGames.length)];
                      setActiveGameId(pick.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Random</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowJsonModal(true)}
                    className="px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                  >
                    JSON ({allGames.length})
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing <strong className="text-slate-900 tabular-nums">{filteredGames.length}</strong>{' '}
                  {filteredGames.length === 1 ? 'game' : 'games'}
                  {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
                </span>
                {(search || activeCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setActiveCategory('All');
                    }}
                    className="text-orange-600 hover:text-orange-700 font-medium cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white border border-slate-200 rounded-xl h-72 animate-pulse"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              ) : loadError ? (
                <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-3">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Failed to load games.json
                  </h2>
                  <p className="text-sm text-slate-600">{loadError}</p>
                  <button
                    type="button"
                    onClick={() => void loadCatalog()}
                    className="px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredGames.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    {activeCategory === 'Favorites' ? 'No favorite games yet' : 'No matching games found'}
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {activeCategory === 'Favorites'
                      ? 'Click the heart icon on any game card to pin your favorites here.'
                      : 'Try another search term, switch categories, or add a custom iframe game.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setActiveCategory('All');
                    }}
                    className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-orange-600 rounded-lg transition-colors cursor-pointer"
                  >
                    Show All Games
                  </button>
                </div>
              ) : (
                <div
                  data-testid="games-grid"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                >
                  {filteredGames.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      isFavorite={favoriteSet.has(game.id)}
                      onPlay={(g) => setActiveGameId(g.id)}
                      onToggleFavorite={toggleFavorite}
                      onDeleteCustom={game.isCustom ? handleDeleteCustomGame : undefined}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Recess Arcade · Unblocked HTML5 Games</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowJsonModal(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Inspect games.json
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Add Iframe Game
            </button>
          </div>
        </div>
      </footer>

      {showAddModal && (
        <AddGameModal
          existingIds={existingIdSet}
          onClose={() => setShowAddModal(false)}
          onAddGame={handleAddCustomGame}
        />
      )}

      {showJsonModal && (
        <JsonCatalogModal games={allGames} onClose={() => setShowJsonModal(false)} />
      )}
    </div>
  );
}
