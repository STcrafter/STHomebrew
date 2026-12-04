import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import { MemoryRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

let server;
let ClassDetail;

before(async () => {
  server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null },
  });
  ClassDetail = (await server.ssrLoadModule('/src/components/ClassDetail.jsx')).default;
});

after(async () => {
  await server.close();
});

const baseClass = {
  id: 'test-class',
  name: 'Тестовый класс',
  description: 'Описание',
  features: [],
  subclasses: [],
  class_table: [{ level: 1, proficiency_bonus: 2 }],
};

const renderClass = (classData, props = {}) => renderToStaticMarkup(
  React.createElement(
    StaticRouter,
    { location: '/' },
    React.createElement(ClassDetail, { classData, ...props })
  )
);

test('every feature has a DOM id and table names link to it', () => {
  const html = renderClass({
    ...baseClass,
    features: [
      { id: 'test-class-first', level: 1, name: 'Первая', description: 'Описание', optional: false },
      { id: 'test-class-second', level: 2, name: 'Вторая', description: 'Описание', optional: false },
    ],
    class_table: [
      { level: 1, proficiency_bonus: 2 },
      { level: 2, proficiency_bonus: 2 },
    ],
  });

  assert.match(html, /<div[^>]*id="test-class-first"/);
  assert.match(html, /<div[^>]*id="test-class-second"/);
  assert.match(html, /<a[^>]*href="#test-class-first"[^>]*>Первая<\/a>/);
  assert.match(html, /<a[^>]*href="#test-class-second"[^>]*>Вторая<\/a>/);

  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  assert.ok(targets.length >= 2, 'feature names should be links');
  for (const target of targets) {
    assert.ok(ids.has(target), `anchor target #${target} is missing from the DOM`);
  }
});

test('clicking a table feature name expands its level and scrolls to the feature', async () => {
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

  const scrolled = [];
  dom.window.HTMLElement.prototype.scrollIntoView = function scrollIntoView(options) {
    scrolled.push({ id: this.id, options });
  };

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
          React.createElement(ClassDetail, {
            classData: {
              ...baseClass,
              features: [
                { id: 'test-class-second', level: 2, name: 'Вторая', description: 'Описание', optional: false },
              ],
              class_table: [{ level: 2, proficiency_bonus: 2 }],
            },
          })
        )
      );
    });

    const levelButton = container.querySelector('button[aria-controls="level-2-content"]');
    assert.ok(levelButton, 'level 2 toggle is missing');
    // Level sections start open via an undefined entry; the existing toggle needs
    // two clicks to reach the closed state.
    await act(async () => { levelButton.click(); });
    await act(async () => { levelButton.click(); });
    assert.equal(levelButton.getAttribute('aria-expanded'), 'false');
    assert.equal(container.querySelector('#level-2-content'), null);

    const featureLink = container.querySelector('a[href="#test-class-second"]');
    assert.ok(featureLink, 'feature name link is missing');
    await act(async () => { featureLink.click(); });

    assert.equal(levelButton.getAttribute('aria-expanded'), 'true');
    assert.ok(container.querySelector('#level-2-content'), 'level content should be expanded');
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 200)); });
    assert.equal(scrolled.length, 1, 'expected one scrollIntoView call');
    assert.equal(scrolled[0].id, 'test-class-second');
    assert.equal(scrolled[0].options.block, 'start');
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

test('subclass features get deterministic ids and carry the subclass name and source', () => {
  const html = renderClass({
    ...baseClass,
    class_table: [{ level: 3, proficiency_bonus: 2 }],
    subclasses: [
      {
        id: 'sub-1',
        name: 'Путь фанатика',
        source: 'Complete Dancer (2024)',
        features: [
          { level: 3, name: 'Flame Dance', description: 'Описание', optional: false },
          { id: 'sub-feature-known', level: 3, name: 'Известная', description: 'Описание', optional: false },
        ],
      },
    ],
  }, { selectedSubclassId: 'sub-1' });

  assert.match(html, /<div[^>]*id="test-class-sub-1-3-flame-dance"/);
  assert.match(html, /href="#test-class-sub-1-3-flame-dance"/);
  assert.match(html, /<div[^>]*id="sub-feature-known"/);
  assert.match(html, /href="#sub-feature-known"/);
  assert.match(html, /умение подкласса Путь фанатика/);
  assert.match(html, /Complete Dancer \(2024\)/);
});

test('the class table shows only feature labels, not subclass attribution', () => {
  const html = renderClass({
    ...baseClass,
    class_table: [{ level: 3, proficiency_bonus: 2 }],
    subclasses: [
      {
        id: 'sub-1',
        name: 'Путь фанатика',
        source: 'Complete Dancer (2024)',
        features: [
          { id: 'sub-feature-known', level: 3, name: 'Flame Dance', description: 'Описание', optional: false },
        ],
      },
    ],
  }, { selectedSubclassId: 'sub-1' });

  const table = html.match(/<table>[\s\S]*?<\/table>/)?.[0];
  assert.ok(table, 'class table is missing');
  assert.match(table, />Flame Dance<\/a>/);
  assert.ok(!table.includes('умение подкласса'), 'table cell must not repeat subclass attribution');
  assert.ok(!table.includes('Complete Dancer (2024)'), 'table cell must not repeat the source');

  // The feed keeps the full attribution.
  assert.match(html, /умение подкласса Путь фанатика/);
});

test('a class with spell classes links to the filtered spell list', () => {
  const html = renderClass({
    ...baseClass,
    spell_classes: ['Бард', 'Волшебник'],
  });

  assert.match(html, /Список заклинаний/);
  const href = html.match(/href="([^"]*\/category\/spells[^"]*)"/)?.[1];
  assert.ok(href, 'spell list link is missing');
  const query = href.split('?')[1].replaceAll('&amp;', '&');
  const params = new URLSearchParams(query);
  assert.deepEqual(params.getAll('classes'), ['Бард', 'Волшебник']);
});

test('a class without spell classes has no spell list link', () => {
  const html = renderClass(baseClass);

  assert.ok(!html.includes('Список заклинаний'));
});

test('a spellcaster class renders class and spell tabs without the legacy link', () => {
  const html = renderClass({
    ...baseClass,
    spellcaster: true,
    spell_classes: ['Целитель'],
  });

  assert.match(html, /role="tablist"/);
  assert.match(html, /id="class-tab-class"[^>]*>Класс</);
  assert.match(html, /id="class-tab-spells"[^>]*>Заклинания</);
  assert.match(html, /id="class-panel-class"/);
  assert.match(html, /id="class-panel-spells"/);
  assert.ok(!html.includes('Список заклинаний'));
});

test('a class without spellcaster has no tabs', () => {
  const html = renderClass(baseClass);
  assert.ok(!html.includes('role="tablist"'));
});

test('base features are not marked as subclass features', () => {
  const html = renderClass({
    ...baseClass,
    features: [
      { id: 'test-class-first', level: 1, name: 'Первая', description: 'Описание', optional: false },
    ],
  }, { selectedSubclassId: 'sub-1' });

  assert.ok(!html.includes('умение подкласса'));
});
