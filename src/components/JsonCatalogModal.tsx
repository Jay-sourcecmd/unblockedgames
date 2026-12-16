import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { GameEntry } from '../types/game';
import { serializeCatalogJson } from '../utils/gamesCatalog';

interface JsonCatalogModalProps {
  games: readonly GameEntry[];
  onClose: () => void;
}

export function JsonCatalogModal({ games, onClose }: JsonCatalogModalProps) {
  const [copied, setCopied] = useState(false);

  const jsonOutput = useMemo(() => serializeCatalogJson(games), [games]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonOutput], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'games.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="json-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="json-modal-title" className="font-display text-lg font-bold text-slate-900">
              games.json Catalog
            </h2>
            <p className="text-xs text-slate-500">
              {games.length} games stored as iframe entries in JSON format
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close JSON catalog dialog"
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-auto flex-1 bg-slate-950 text-slate-100">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
            <code>{jsonOutput}</code>
          </pre>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">
            Replace public/games.json with this file to update defaults permanently.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-orange-600 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download games.json</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
