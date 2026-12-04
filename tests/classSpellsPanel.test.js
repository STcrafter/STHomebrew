import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

let server;
let ClassSpellsPanel;

before(async () => {
  server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null },
  });
  ClassSpellsPanel = (await server.ssrLoadModule('/src/components/ClassSpellsPanel.jsx')).default;
});

after(async () => {
  await server.close();
});

const healer = {
  id: 'class-healer',
  name: 'Целитель',
  spell_classes: ['Целитель'],
};

const rows = [
  {
    name: 'Бафф',
    level: 0,
    school: 'Воплощение',
    components: 'В, С',
    concentration: false,
    ritual: false,
    spellId: 'spg_trans_17',
  },
  {
    name: 'Регенерирующий оберег',
    level: 2,
    school: 'Некромантия',
    components: 'В, С',
    concentration: true,
    ritual: false,
    spellId: null,
  },
];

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

async function mountPanel(loadSpells) {
  const env = setupDom();
  const { createRoot } = await import('react-dom/client');
  const { act } = await import('react');
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);

  await act(async () => {
    root.render(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(ClassSpellsPanel, { classData: healer, loadSpells })
      )
    );
  });

  return {
    container,
    act,
    async cleanup() {
      await act(async () => { root.unmount(); });
      container.remove();
      env.dom.window.close();
      env.restore();
    },
  };
}

test('ready rows render a linked homebrew name, plain external name, and badges', async () => {
  const panel = await mountPanel(() => Promise.resolve(rows));

  try {
    assert.match(panel.container.textContent, /Бафф/);
    const link = panel.container.querySelector('a[href="/category/spells/spg_trans_17"]');
    assert.ok(link, 'homebrew spell name should link to its card');
    assert.equal(link.textContent, 'Бафф');

    const externalRow = [...panel.container.querySelectorAll('tr')]
      .find((row) => row.textContent.includes('Регенерирующий оберег'));
    assert.ok(externalRow, 'external spell row is missing');
    assert.equal(externalRow.querySelector('a'), null, 'external spell must render as plain text');
    assert.ok(!panel.container.querySelector('a[href="/category/spells/undefined"]'));

    assert.match(panel.container.textContent, /Концентрация/);
    assert.match(panel.container.textContent, /Заговор/);

    const headers = [...panel.container.querySelectorAll('thead th')].map((th) => th.textContent);
    assert.deepEqual(headers, ['Название', 'Уровень', 'Метки'], 'components column must not be shown');
  } finally {
    await panel.cleanup();
  }
});

test('the level filter keeps only the selected level', async () => {
  const panel = await mountPanel(() => Promise.resolve(rows));

  try {
    const levelHeader = [...panel.container.querySelectorAll('button')]
      .find((button) => button.textContent.includes('Уровень'));
    assert.ok(levelHeader, 'level filter header is missing');

    await panel.act(async () => { levelHeader.click(); });

    const levelZero = panel.container.querySelector('button[aria-label="0: не выбрано"]');
    assert.ok(levelZero, 'level 0 filter option is missing');

    await panel.act(async () => { levelZero.click(); });

    assert.match(panel.container.textContent, /Бафф/);
    assert.ok(!panel.container.textContent.includes('Регенерирующий оберег'));
  } finally {
    await panel.cleanup();
  }
});

test('a pending loader shows the loading state', async () => {
  const panel = await mountPanel(() => new Promise(() => {}));

  try {
    assert.match(panel.container.textContent, /Загрузка заклинаний…/);
  } finally {
    await panel.cleanup();
  }
});

test('a rejected loader shows the error state', async () => {
  const panel = await mountPanel(() => Promise.reject(new Error('boom')));

  try {
    assert.match(panel.container.textContent, /Не удалось загрузить заклинания\. Обновите страницу\./);
  } finally {
    await panel.cleanup();
  }
});

test('a ready class with no spells shows the empty state', async () => {
  const panel = await mountPanel(() => Promise.resolve([]));

  try {
    assert.match(panel.container.textContent, /Для этого класса пока нет заклинаний/);
  } finally {
    await panel.cleanup();
  }
});
