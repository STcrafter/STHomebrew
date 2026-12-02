import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes, useLocation } from 'react-router-dom';
import { MemoryRouter } from 'react-router-dom';
import { StaticRouter } from 'react-router-dom/server.js';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { primeStore } from './helpers/primeStore.js';

async function withServer(fn) {
  const savedLocalStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  const server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null },
  });
  await primeStore(server);
  try {
    return await fn(server);
  } finally {
    await server.close();
    if (savedLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = savedLocalStorage;
  }
}

async function renderRoute(server, location, path = '/category/classes/:id/:subclassId') {
  const { default: ItemDetail } = await server.ssrLoadModule('/src/pages/ItemDetail.jsx');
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
            path,
            element: React.createElement(ItemDetail),
          })
        )
      )
    )
  );
}

test('subclass route selects the subclass and renders its features', async () => {
  await withServer(async (server) => {
    const html = await renderRoute(server, '/category/classes/class-dancer/dan_acrobat');

    assert.match(html, /<option value="dan_acrobat" selected="">Acrobat<\/option>/);
    assert.match(html, /Aerial Acrobat/);
    assert.match(html, /умение подкласса Acrobat/);
    assert.match(html, /href="\/category\/classes\/class-dancer"/);
    assert.match(html, /Acrobat<\/span>/);

    const table = html.match(/<table>[\s\S]*?<\/table>/)?.[0];
    assert.ok(table, 'class table is missing');
    assert.ok(!table.includes('умение подкласса'), 'table cell must not repeat subclass attribution');
    assert.ok(!table.includes('Complete Dancer (2024)'), 'table cell must not repeat the source');
  });
});

test('the legacy subclass route keeps rendering the subclass page', async () => {
  await withServer(async (server) => {
    const html = await renderRoute(
      server,
      '/category/subclasses/dan_acrobat',
      '/category/:category/:id'
    );

    assert.match(html, /Aerial Acrobat/);
    assert.match(html, /Acrobat/);
  });
});

test('changing the subclass selector updates the URL and the rendered features', async () => {
  const savedGlobals = {};
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  keys.forEach((key) => { savedGlobals[key] = globalThis[key]; });
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/',
  });
  const define = (key, value) =>
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  define('window', dom.window);
  define('document', dom.window.document);
  define('navigator', dom.window.navigator);
  define('HTMLElement', dom.window.HTMLElement);
  define('Element', dom.window.Element);
  define('Node', dom.window.Node);
  define('IS_REACT_ACT_ENVIRONMENT', true);

  function LocationProbe() {
    const location = useLocation();
    return React.createElement('div', { id: 'location-probe' }, `${location.pathname}${location.search}`);
  }

  await withServer(async (server) => {
    const { default: ItemDetail } = await server.ssrLoadModule('/src/pages/ItemDetail.jsx');
    const { FavoritesProvider } = await server.ssrLoadModule('/src/context/FavoritesContext.jsx');
    const { createRoot } = await import('react-dom/client');
    const { act } = await import('react');
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(
          React.createElement(
            MemoryRouter,
            { initialEntries: ['/category/classes/class-dancer'] },
            React.createElement(
              FavoritesProvider,
              null,
              React.createElement(
                Routes,
                null,
                React.createElement(Route, {
                  path: '/category/classes/:id/:subclassId',
                  element: React.createElement(ItemDetail),
                }),
                React.createElement(Route, {
                  path: '/category/:category/:id',
                  element: React.createElement(ItemDetail),
                })
              ),
              React.createElement(LocationProbe)
            )
          )
        );
      });

      const select = container.querySelector('#subclass-select');
      assert.ok(select, 'subclass selector is missing');

      await act(async () => {
        select.value = 'dan_acrobat';
        select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      });

      assert.equal(container.querySelector('#location-probe').textContent, '/category/classes/class-dancer/dan_acrobat');
      assert.equal(select.value, 'dan_acrobat');
      assert.match(container.textContent, /Aerial Acrobat/);

      await act(async () => {
        select.value = '';
        select.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
      });

      assert.equal(container.querySelector('#location-probe').textContent, '/category/classes/class-dancer');
      assert.equal(select.value, '');
      assert.ok(!container.textContent.includes('Aerial Acrobat'));
    } finally {
      await act(async () => { root.unmount(); });
      container.remove();
      dom.window.close();
      keys.forEach((key) => {
        if (savedGlobals[key] === undefined) delete globalThis[key];
        else define(key, savedGlobals[key]);
      });
    }
  });
});
