import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes } from 'react-router-dom';
import { StaticRouter } from 'react-router-dom/server.js';
import { createServer } from 'vite';
import {
  searchParamsFromView,
  viewFromSearchParams,
} from '../src/utils/listViewPreferences.js';
import { primeStore } from './helpers/primeStore.js';

const savedView = {
  search: 'Сохранённый',
  filters: { level: { include: ['3'], exclude: [] } },
  sortField: 'level',
  sortDirection: 'desc',
  showFavorites: true,
};

test('URL params override the saved view field by field', () => {
  const view = viewFromSearchParams(
    savedView,
    new URLSearchParams(
      'search=Огонь&sort=name&dir=asc&favorites=0&classes=Бард&exclude_school=Некромантия'
    ),
    'spells'
  );

  assert.equal(view.search, 'Огонь');
  assert.equal(view.sortField, 'name');
  assert.equal(view.sortDirection, 'asc');
  assert.equal(view.showFavorites, false);
  assert.deepEqual(view.filters.level, { include: ['3'], exclude: [] });
  assert.deepEqual(view.filters.classes, { include: ['Бард'], exclude: [] });
  assert.deepEqual(view.filters.school, { include: [], exclude: ['Некромантия'] });
});

test('missing URL params fall back to the saved view', () => {
  const view = viewFromSearchParams(savedView, new URLSearchParams(''), 'spells');

  assert.equal(view.search, savedView.search);
  assert.equal(view.sortField, savedView.sortField);
  assert.equal(view.sortDirection, savedView.sortDirection);
  assert.equal(view.showFavorites, savedView.showFavorites);
  assert.deepEqual(view.filters, savedView.filters);
});

test('a complete view serializes to shareable search params', () => {
  const params = searchParamsFromView({
    search: 'Огонь',
    filters: {
      classes: { include: ['Бард', 'Волшебник'], exclude: [] },
      level: { include: ['3'], exclude: ['1'] },
    },
    sortField: 'level',
    sortDirection: 'desc',
    showFavorites: true,
  }, 'spells');

  assert.equal(params.get('search'), 'Огонь');
  assert.equal(params.get('sort'), 'level');
  assert.equal(params.get('dir'), 'desc');
  assert.equal(params.get('favorites'), '1');
  assert.deepEqual(params.getAll('classes'), ['Бард', 'Волшебник']);
  assert.deepEqual(params.getAll('level'), ['3']);
  assert.deepEqual(params.getAll('exclude_level'), ['1']);
});

test('filter values containing commas survive a round trip', () => {
  const view = {
    search: '',
    filters: { classes: { include: ['Бард, Волшебник'], exclude: [] } },
    sortField: 'name',
    sortDirection: 'asc',
    showFavorites: false,
  };
  const params = searchParamsFromView(view, 'spells');
  assert.deepEqual(params.getAll('classes'), ['Бард, Волшебник']);

  const parsed = viewFromSearchParams({}, params, 'spells');
  assert.deepEqual(parsed.filters.classes, { include: ['Бард, Волшебник'], exclude: [] });
});

test('repeated filter params are all applied', () => {
  const view = viewFromSearchParams(
    {},
    new URLSearchParams('classes=Бард&classes=Волшебник'),
    'spells'
  );

  assert.deepEqual(view.filters.classes, { include: ['Бард', 'Волшебник'], exclude: [] });
});

test('default view values are omitted from search params', () => {
  const params = searchParamsFromView({
    search: '',
    filters: {},
    sortField: 'name',
    sortDirection: 'asc',
    showFavorites: false,
  }, 'spells');

  assert.equal(params.toString(), '');
});

async function withSavedPreferences(preferences, run) {
  const savedLocalStorage = globalThis.localStorage;
  const stored = { listViewPreferences: JSON.stringify(preferences) };
  globalThis.localStorage = {
    getItem: (key) => stored[key] ?? null,
    setItem: (key, value) => { stored[key] = String(value); },
  };
  const server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true },
  });
  await primeStore(server);
  try {
    await run(server);
  } finally {
    await server.close();
    if (savedLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = savedLocalStorage;
  }
}

async function renderList(server, location) {
  const { default: CategoryList } = await server.ssrLoadModule('/src/pages/CategoryList.jsx');
  const { FavoritesProvider } = await server.ssrLoadModule('/src/context/FavoritesContext.jsx');

  return renderToStaticMarkup(
    React.createElement(
      StaticRouter,
      { location },
      React.createElement(
        FavoritesProvider,
        null,
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/category/:category',
            element: React.createElement(CategoryList),
          })
        )
      )
    )
  );
}

test('the spell list applies URL filters on top of saved preferences', async () => {
  await withSavedPreferences({
    spells: {
      search: '',
      filters: { level: { include: ['3'], exclude: [] } },
      sortField: 'name',
      sortDirection: 'asc',
      showFavorites: false,
    },
  }, async (server) => {
    const html = await renderList(server, '/category/spells?classes=Бард');
    const { data } = await server.ssrLoadModule('/src/data/index.js');
    const expected = data.spells.filter(
      (spell) => spell.level === 3 && (spell.classes || []).includes('Бард')
    ).length;

    assert.match(html, new RegExp(`${expected} запис`));
  });
});

test('a URL search overrides the saved search', async () => {
  await withSavedPreferences({
    spells: {
      ...savedView,
      search: 'Сохранённый',
    },
  }, async (server) => {
    const html = await renderList(server, '/category/spells?search=Огонь');

    assert.match(html, /value="Огонь"/);
  });
});
