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

const renderClass = (classData) => renderToStaticMarkup(
  React.createElement(
    StaticRouter,
    { location: '/' },
    React.createElement(ClassDetail, { classData })
  )
);

const baseClass = {
  id: 'test-class',
  name: 'Тестовый класс',
  description: 'Описание',
  features: [],
  subclasses: [],
  class_table: [{ level: 1, proficiency_bonus: 2 }],
};

test('class stats render hit points, multiclass and attribution', () => {
  const html = renderClass({
    ...baseClass,
    hit_points: {
      die: 'd8',
      first: '8 + модификатор Телосложения',
      higher: 'd8 (или 5) + модификатор Телосложения за уровень',
    },
    multiclass: {
      requirements: ['Ловкость 13', 'Харизма 13'],
      gains: 'Лёгкая броня, простое оружие',
    },
    source: 'Complete Dancer (2024)',
    author: 'Mage Hand Press',
  });

  assert.match(html, /Кость хитов:<\/strong> d8/);
  assert.match(html, /Хиты на 1-м уровне:/);
  assert.match(html, /Хиты на следующих уровнях:/);
  assert.match(html, /Ловкость 13, Харизма 13/);
  assert.match(html, /Лёгкая броня, простое оружие/);
  assert.match(html, /Complete Dancer \(2024\)/);
  assert.match(html, /Mage Hand Press/);
});

test('referenced and optional features render in the feature list', () => {
  const html = renderClass({
    ...baseClass,
    features: [
      { id: 'feature-asi', level: 1, ref: 'ability-score-improvement', optional: false },
      { id: 'feature-optional', level: 1, name: 'Плащ танцора', description: 'Описание', optional: true },
    ],
  });

  assert.match(html, /Увеличение характеристик/);
  assert.match(html, /Плащ танцора \(опционально\)/);
});

test('selecting a subclass hides the generic subclass-feature placeholder', () => {
  const classData = {
    ...baseClass,
    features: [
      { id: 'sc-placeholder', level: 3, ref: 'subclass-feature', optional: false },
    ],
    subclasses: [
      {
        id: 'sub-1',
        name: 'Подкласс один',
        features: [
          { id: 'sub-1-f3', level: 3, name: 'Особенность подкласса', description: 'Описание', optional: false },
        ],
      },
    ],
  };

  const withoutSubclass = renderClass(classData);
  assert.match(withoutSubclass, />Умение подкласса</);

  const withSubclass = renderToStaticMarkup(
    React.createElement(
      StaticRouter,
      { location: '/' },
      React.createElement(ClassDetail, { classData, selectedSubclassId: 'sub-1' })
    )
  );
  assert.ok(!withSubclass.includes('>Умение подкласса<'), 'placeholder must disappear when a subclass is selected');
  assert.ok(!withSubclass.includes('id="sc-placeholder"'), 'placeholder anchor must disappear');
  assert.match(withSubclass, /Особенность подкласса/);
});

test('grouped columns render a two-row table header', () => {
  const html = renderClass({
    ...baseClass,
    columns: [
      { key: 'slots_1', label: '1', group: 'Ячейки заклинаний' },
      { key: 'slots_2', label: '2', group: 'Ячейки заклинаний' },
    ],
    class_table: [{ level: 1, proficiency_bonus: 2, slots_1: 2, slots_2: '—' }],
  });

  assert.match(html, /Ячейки заклинаний/);
  assert.match(html, /<th[^>]*colspan="2"[^>]*>Ячейки заклинаний<\/th>/i);
  assert.match(html, /<th[^>]*rowspan="2"[^>]*>Бонус мастерства<\/th>/i);
});

test('subclass options use ids so renaming does not break the link', () => {
  const html = renderClass({
    ...baseClass,
    subclasses: [{ id: 'subclass-1', name: 'Новое имя', description: 'Описание' }],
  });

  assert.match(html, /<option value="subclass-1">Новое имя<\/option>/);
});

function setupDom() {
  const saved = {};
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  keys.forEach((key) => { saved[key] = globalThis[key]; });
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
  return {
    dom,
    restore() {
      keys.forEach((key) => {
        if (saved[key] === undefined) delete globalThis[key];
        else define(key, saved[key]);
      });
    },
  };
}

test('equipment section renders choices, gold, and the legacy string form', async () => {
  const env = setupDom();
  const { createRoot } = await import('react-dom/client');
  const { act } = await import('react');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const render = (classData) => React.createElement(
    MemoryRouter,
    null,
    React.createElement(ClassDetail, { classData })
  );

  try {
    await act(async () => {
      root.render(render({
        ...baseClass,
        equipment: {
          choices: [{ a: ['Кинжал', 'Верёвка'], b: ['10 зм'] }],
          gold: '2к4 × 10',
        },
      }));
    });
    const equipmentButton = [...container.querySelectorAll('button')]
      .find((button) => button.textContent.includes('Снаряжение'));
    assert.ok(equipmentButton, 'equipment section button is missing');
    await act(async () => {
      equipmentButton.click();
    });
    assert.match(container.textContent, /А\) Кинжал, Верёвка/);
    assert.match(container.textContent, /Б\) 10 зм/);
    assert.match(container.textContent, /Золото: 2к4 × 10/);

    await act(async () => {
      root.render(render({ ...baseClass, equipment: 'Старое снаряжение' }));
    });
    assert.match(container.textContent, /Старое снаряжение/);
  } finally {
    await act(async () => { root.unmount(); });
    container.remove();
    env.restore();
  }
});
