import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Heart, Maximize2, RotateCw } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { parseIframeEntry } from '../utils/gamesCatalog';

interface GamePlayerProps {
  game: GameEntry;
  otherGames: GameEntry[];
  isFavorite: boolean;
  onBack: () => void;
  onSelectGame: (game: GameEntry) => void;
  onToggleFavorite: (gameId: string) => void;
}

export function GamePlayer({
  game,
  otherGames,
  isFavorite,
  onBack,
  onSelectGame,
  onToggleFavorite,
}: GamePlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const parsedIframe = useMemo(
    () => parseIframeEntry(game.iframe, game.title),
    [game.iframe, game.title]
  );

  const handleFullscreen = () => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <section aria-label={`Playing ${game.title}`} className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Games</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
              {game.title}
            </h1>
            <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
              <span>{game.category}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{game.controls}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-pressed={isFavorite}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 ${
              isFavorite
                ? 'bg-orange-50 border-orange-200 text-orange-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reload</span>
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        data-testid="game-iframe-stage"
        className="w-full bg-[#111418] border border-slate-800 rounded-xl overflow-hidden shadow-sm aspect-[16/10] min-h-[400px] max-h-[68vh]"
      >
        {parsedIframe ? (
          <iframe
            key={`${game.id}-${reloadKey}`}
            src={parsedIframe.src}
            title={parsedIframe.title}
            allowFullScreen={parsedIframe.allowFullScreen}
            sandbox={
              parsedIframe.src.startsWith('/')
                ? undefined
                : 'allow-scripts allow-forms allow-pointer-lock'
            }
            className="w-full h-full border-0 block bg-[#111418]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-300">
            <p className="font-display text-lg font-semibold text-white">Invalid Iframe Entry</p>
            <p className="text-sm text-slate-400 max-w-md">
              This game&apos;s iframe source could not be loaded safely. Check its entry in games.json.
            </p>
          </div>
        )}
      </div>

      {otherGames.length > 0 && (
        <div className="pt-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">Quick Switch</h2>
            <span className="text-xs text-slate-500">Click any game to launch immediately</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otherGames.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectGame(item)}
                className="text-left bg-white border border-slate-200 hover:border-orange-500 rounded-lg p-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
              >
                <div className="text-xs text-slate-500 mb-0.5">{item.category}</div>
                <div className="font-display text-sm font-semibold text-slate-900 truncate">
                  {item.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
