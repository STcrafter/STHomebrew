import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { primeStore } from './helpers/primeStore.js';

let server;
let ClassDetail;
let healer;

before(async () => {
  server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null },
  });
  await primeStore(server);
  ClassDetail = (await server.ssrLoadModule('/src/components/ClassDetail.jsx')).default;
  const classes = (await server.ssrLoadModule('/src/data/classes.js')).default;
  healer = classes.find((classData) => classData.id === 'class-healer');
});

after(async () => {
  await server.close();
});

test('the spells tab lazily loads the healer spell list with links and badges', async () => {
  assert.ok(healer, 'class-healer is missing from the class data');
  assert.equal(healer.spellcaster, true);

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
          null,
          React.createElement(ClassDetail, { classData: healer })
        )
      );
    });

    const spellsTab = [...container.querySelectorAll('[role="tab"]')]
      .find((tab) => tab.textContent.includes('Заклинания'));
    assert.ok(spellsTab, 'spells tab is missing');

    await act(async () => { spellsTab.click(); });

    // The class feature text also mentions «Бафф», and the class panel stays
    // mounted while hidden, so wait inside the spells panel specifically.
    // Each wait slice is its own act scope so the load's queued state updates
    // flush between polls instead of only when one long scope ends.
    const spellsPanel = container.querySelector('#class-panel-spells');
    assert.ok(spellsPanel, 'spells panel is missing');
    const deadline = Date.now() + 3000;
    while (!spellsPanel.textContent.includes('Бафф') && Date.now() < deadline) {
      await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
    }

    assert.ok(spellsPanel.textContent.includes('Бафф'), 'healer spells did not load within 3 seconds');
    const link = container.querySelector('a[href="/category/spells/spg_trans_17"]');
    assert.ok(link, 'Бафф should link to its spell card');
    assert.ok(spellsPanel.textContent.includes('Концентрация'));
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
