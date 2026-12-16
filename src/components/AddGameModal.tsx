import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { buildIframeMarkup, parseIframeEntry, slugifyGameId } from '../utils/gamesCatalog';

interface AddGameModalProps {
  existingIds: ReadonlySet<string>;
  onClose: () => void;
  onAddGame: (game: GameEntry) => void;
}

const CATEGORIES = ['Arcade', 'Puzzle', 'Action', 'Sports', 'Strategy'];

export function AddGameModal({ existingIds, onClose, onAddGame }: AddGameModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [controls, setControls] = useState('');
  const [description, setDescription] = useState('');
  const [iframeInput, setIframeInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Game title is required.');
      return;
    }

    const parsed = parseIframeEntry(iframeInput, cleanTitle);
    if (!parsed) {
      setError('Enter a valid <iframe> tag or a safe http(s) / relative game URL.');
      return;
    }

    const id = slugifyGameId(cleanTitle, existingIds);
    const canonicalIframe = iframeInput.trim().toLowerCase().includes('<iframe')
      ? iframeInput.trim()
      : buildIframeMarkup(parsed.src, cleanTitle);

    onAddGame({
      id,
      title: cleanTitle,
      category,
      description: description.trim() || `Play ${cleanTitle} right in your browser.`,
      controls: controls.trim() || 'Keyboard or mouse',
      iframe: canonicalIframe,
      isCustom: true,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-game-title"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="add-game-title" className="font-display text-lg font-bold text-slate-900">
              Add Game Iframe
            </h2>
            <p className="text-xs text-slate-500">
              Saved locally and included when exporting games.json
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Game dialog"
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="game-title-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Game Title
              </label>
              <input
                id="game-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. Retro Tetris"
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-orange-600"
              />
            </div>

            <div>
              <label htmlFor="game-category-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="game-category-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-orange-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="game-iframe-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Iframe HTML or Embed URL
            </label>
            <textarea
              id="game-iframe-input"
              rows={3}
              value={iframeInput}
              onChange={(e) => {
                setIframeInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder='<iframe src="https://example.com/game" title="My Game" allowfullscreen></iframe>'
              className="w-full px-3 py-2 text-xs font-mono text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-orange-600"
            />
          </div>

          <div>
            <label htmlFor="game-controls-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Controls Hint (Optional)
            </label>
            <input
              id="game-controls-input"
              type="text"
              value={controls}
              onChange={(e) => setControls(e.target.value)}
              placeholder="Arrow keys to move, Space to jump"
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-orange-600"
            />
          </div>

          <div>
            <label htmlFor="game-desc-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Description (Optional)
            </label>
            <input
              id="game-desc-input"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Quick arcade challenge..."
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-600 focus:border-orange-600"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors cursor-pointer"
            >
              Add to Library
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
