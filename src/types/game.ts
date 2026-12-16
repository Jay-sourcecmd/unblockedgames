export type GameCategory = 'All' | 'Arcade' | 'Puzzle' | 'Action' | 'Sports' | 'Strategy' | 'Favorites' | string;

export interface GameEntry {
  id: string;
  title: string;
  category: string;
  description: string;
  controls: string;
  thumbnail?: string;
  coverTheme?: string;
  featured?: boolean;
  iframe: string;
  isCustom?: boolean;
}

export interface ParsedIframe {
  src: string;
  title: string;
  allowFullScreen: boolean;
}

export interface CatalogFilterOptions {
  search: string;
  category: string;
  favoriteIds: ReadonlySet<string>;
}
