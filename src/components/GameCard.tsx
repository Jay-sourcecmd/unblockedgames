import { Heart, Play, Trash2 } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { GameCoverArt } from './GameCoverArt';

interface GameCardProps {
  game: GameEntry;
  isFavorite: boolean;
  onPlay: (game: GameEntry) => void;
  onToggleFavorite: (gameId: string) => void;
  onDeleteCustom?: (gameId: string) => void;
}

export function GameCard({
  game,
  isFavorite,
  onPlay,
  onToggleFavorite,
  onDeleteCustom,
}: GameCardProps) {
  return (
    <article
      data-testid={`game-card-${game.id}`}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-slate-900 overflow-hidden">
        <GameCoverArt game={game} />
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {game.isCustom && onDeleteCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustom(game.id)}
              aria-label={`Remove ${game.title}`}
              className="w-9 h-9 rounded-lg bg-slate-950/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-label={isFavorite ? `Remove ${game.title} from favorites` : `Save ${game.title} to favorites`}
            aria-pressed={isFavorite}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isFavorite
                ? 'bg-orange-600 text-white'
                : 'bg-slate-950/75 text-white hover:bg-slate-900'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{game.category}</span>
            {game.isCustom && (
              <>
                <span aria-hidden="true">·</span>
                <span>Custom</span>
              </>
            )}
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
            {game.title}
          </h3>
          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {game.description || game.controls}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 truncate" title={game.controls}>
            {game.controls}
          </span>
          <button
            type="button"
            onClick={() => onPlay(game)}
            aria-label={`Play ${game.title}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-orange-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Play</span>
          </button>
        </div>
      </div>
    </article>
  );
}
