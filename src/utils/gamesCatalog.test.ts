import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildIframeMarkup,
  extractCategories,
  filterGames,
  isSafeIframeSrc,
  normalizeGamesCatalog,
  parseIframeEntry,
  serializeCatalogJson,
  slugifyGameId,
} from './gamesCatalog';

test('isSafeIframeSrc allows relative paths and http/https URLs only', () => {
  assert.equal(isSafeIframeSrc('/games/snake.html'), true);
  assert.equal(isSafeIframeSrc('https://example.com/game'), true);
  assert.equal(isSafeIframeSrc('http://localhost:3000/games/pong.html'), true);
  assert.equal(isSafeIframeSrc('javascript:alert(1)'), false);
  assert.equal(isSafeIframeSrc('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeIframeSrc('//evil.example.com/embed'), false);
  assert.equal(isSafeIframeSrc('   '), false);
});

test('parseIframeEntry extracts src, title, and allowfullscreen from iframe markup', () => {
  const parsed = parseIframeEntry(
    '<iframe src="/games/snake.html" title="Grid Snake" allowfullscreen loading="lazy"></iframe>'
  );
  assert.deepEqual(parsed, {
    src: '/games/snake.html',
    title: 'Grid Snake',
    allowFullScreen: true,
  });
});

test('parseIframeEntry accepts a safe direct URL and rejects unsafe iframe src', () => {
  const direct = parseIframeEntry('https://games.example.org/play', 'Example');
  assert.deepEqual(direct, {
    src: 'https://games.example.org/play',
    title: 'Example',
    allowFullScreen: true,
  });

  assert.equal(parseIframeEntry('<iframe src="javascript:alert(1)"></iframe>'), null);
});

test('normalizeGamesCatalog validates public/games.json and all local iframe targets exist', () => {
  const jsonPath = path.resolve(process.cwd(), 'public/games.json');
  const raw = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const games = normalizeGamesCatalog(raw);
  assert.equal(games.length, 24);
  assert.equal(games[0].id, 'grid-snake');
  assert.ok(games[0].iframe.includes('/games/snake.html'));

  for (const game of games) {
    const parsed = parseIframeEntry(game.iframe, game.title);
    assert.ok(parsed, `Missing or unsafe iframe for ${game.id}`);
    if (parsed.src.startsWith('/')) {
      const targetFile = path.resolve(process.cwd(), 'public', parsed.src.slice(1));
      assert.equal(fs.existsSync(targetFile), true, `Missing game file: ${targetFile}`);
    }
  }
});

test('filterGames filters by search query, category, and favorites', () => {
  const games = normalizeGamesCatalog([
    {
      id: 'snake',
      title: 'Grid Snake',
      category: 'Arcade',
      description: 'Classic snake',
      controls: 'Arrows',
      iframe: '<iframe src="/games/snake.html" title="Grid Snake"></iframe>',
    },
    {
      id: 'slide',
      title: '2048 Slide',
      category: 'Puzzle',
      description: 'Number tiles',
      controls: 'Arrows',
      iframe: '<iframe src="/games/2048.html" title="2048 Slide"></iframe>',
    },
  ]);

  assert.equal(filterGames(games, { search: 'snake', category: 'All', favoriteIds: new Set() }).length, 1);
  assert.equal(filterGames(games, { search: '', category: 'Puzzle', favoriteIds: new Set() }).length, 1);
  assert.equal(
    filterGames(games, { search: '', category: 'Favorites', favoriteIds: new Set(['slide']) })[0].id,
    'slide'
  );
});

test('extractCategories, slugifyGameId, and serializeCatalogJson work deterministically', () => {
  const games = normalizeGamesCatalog([
    {
      id: 'g1',
      title: 'One',
      category: 'Arcade',
      iframe: buildIframeMarkup('/games/snake.html', 'One'),
      isCustom: true,
    },
  ]);
  assert.deepEqual(extractCategories(games), ['All', 'Arcade']);
  assert.equal(slugifyGameId('One', new Set(['one'])), 'one-2');
  const serialized = JSON.parse(serializeCatalogJson(games));
  assert.equal('isCustom' in serialized[0], false);
  assert.equal(serialized[0].iframe, '<iframe src="/games/snake.html" title="One" allowfullscreen loading="lazy"></iframe>');
});
