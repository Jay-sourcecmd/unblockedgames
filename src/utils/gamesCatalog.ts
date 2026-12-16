import type { CatalogFilterOptions, GameEntry, ParsedIframe } from '../types/game';

const SAFE_URL_PATTERN = /^(https?:\/\/|\/(?!\/))/i;

export function isSafeIframeSrc(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return false;
  return SAFE_URL_PATTERN.test(trimmed);
}

export function parseIframeEntry(rawInput: string, fallbackTitle = 'Game'): ParsedIframe | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  if (!trimmed.toLowerCase().includes('<iframe')) {
    if (!isSafeIframeSrc(trimmed)) return null;
    return {
      src: trimmed,
      title: fallbackTitle,
      allowFullScreen: true,
    };
  }

  const srcMatch = trimmed.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const src = (srcMatch?.[1] ?? srcMatch?.[2] ?? srcMatch?.[3] ?? '').trim();
  if (!isSafeIframeSrc(src)) return null;

  const titleMatch = trimmed.match(/\btitle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const title = (titleMatch?.[1] ?? titleMatch?.[2] ?? '').trim() || fallbackTitle;
  const allowFullScreen = /\ballowfullscreen\b/i.test(trimmed);

  return {
    src,
    title,
    allowFullScreen,
  };
}

export function buildIframeMarkup(src: string, title: string): string {
  const safeSrc = src.trim().replace(/"/g, '&quot;');
  const safeTitle = title.trim().replace(/"/g, '&quot;') || 'Game';
  return `<iframe src="${safeSrc}" title="${safeTitle}" allowfullscreen loading="lazy"></iframe>`;
}

export function normalizeGamesCatalog(rawData: unknown): GameEntry[] {
  if (!Array.isArray(rawData)) return [];

  const result: GameEntry[] = [];
  const seenIds = new Set<string>();

  for (const item of rawData) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;

    const id = typeof record.id === 'string' ? record.id.trim() : '';
    const title = typeof record.title === 'string' ? record.title.trim() : '';
    const category = typeof record.category === 'string' ? record.category.trim() : 'Arcade';
    const description = typeof record.description === 'string' ? record.description.trim() : '';
    const controls = typeof record.controls === 'string' ? record.controls.trim() : 'Keyboard or mouse';
    const rawIframe =
      typeof record.iframe === 'string'
        ? record.iframe
        : typeof record.iframeUrl === 'string'
          ? record.iframeUrl
          : '';

    if (!id || !title || seenIds.has(id)) continue;
    const parsed = parseIframeEntry(rawIframe, title);
    if (!parsed) continue;

    seenIds.add(id);
    result.push({
      id,
      title,
      category: category || 'Arcade',
      description,
      controls,
      thumbnail: typeof record.thumbnail === 'string' && record.thumbnail.trim() ? record.thumbnail.trim() : undefined,
      coverTheme: typeof record.coverTheme === 'string' && record.coverTheme.trim() ? record.coverTheme.trim() : undefined,
      featured: Boolean(record.featured),
      iframe: rawIframe.toLowerCase().includes('<iframe') ? rawIframe : buildIframeMarkup(parsed.src, title),
      isCustom: Boolean(record.isCustom),
    });
  }

  return result;
}

export function extractCategories(games: readonly GameEntry[]): string[] {
  const seen = new Set<string>();
  for (const game of games) {
    if (game.category) seen.add(game.category);
  }
  return ['All', ...Array.from(seen)];
}

export function filterGames(games: readonly GameEntry[], options: CatalogFilterOptions): GameEntry[] {
  const query = options.search.trim().toLowerCase();
  const category = options.category;

  return games.filter((game) => {
    if (category === 'Favorites' && !options.favoriteIds.has(game.id)) {
      return false;
    }
    if (category !== 'All' && category !== 'Favorites' && game.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (!query) return true;

    const haystack = `${game.title} ${game.category} ${game.description}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function serializeCatalogJson(games: readonly GameEntry[]): string {
  const exportable = games.map(({ isCustom: _isCustom, ...rest }) => rest);
  return JSON.stringify(exportable, null, 2);
}

export function slugifyGameId(title: string, existingIds: ReadonlySet<string>): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-game';

  if (!existingIds.has(base)) return base;
  let counter = 2;
  while (existingIds.has(`${base}-${counter}`)) {
    counter++;
  }
  return `${base}-${counter}`;
}
