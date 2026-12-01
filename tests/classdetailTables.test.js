import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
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
  columns: [{ key: 'aura', label: 'Аура' }],
  class_table: [
    { level: 1, proficiency_bonus: 2, aura: '—' },
    { level: 2, proficiency_bonus: 2, aura: '10 фт.', charges: 1 },
  ],
  tables: [
    {
      title: 'Слоты заклинаний',
      headers: ['Уровень', 'Слоты'],
      rows: [['1', '2']],
    },
  ],
};

test('standard progression renders even when custom tables exist', () => {
  const html = renderClass(baseClass);
  assert.match(html, /Таблица классов/);
  assert.match(html, /Дополнительные таблицы/);
  assert.ok(
    html.indexOf('Таблица классов') < html.indexOf('Дополнительные таблицы'),
    'стандартная таблица должна идти перед дополнительными'
  );
  assert.ok((html.match(/<table/g) || []).length >= 2);
});

test('extra columns are the union of keys across all class table rows', () => {
  const html = renderClass(baseClass);
  assert.match(html, /<th>Бонус мастерства<\/th>/);
  assert.match(html, /<th>Аура<\/th>/);
  assert.match(html, /<th>charges<\/th>/);
  assert.match(html, /10 фт\./);
});

test('custom tables render their title and rows below the standard table', () => {
  const html = renderClass(baseClass);
  assert.match(html, /Слоты заклинаний/);
  assert.match(html, /<td>2<\/td>/);
  assert.ok(html.indexOf('Дополнительные таблицы') > html.indexOf('Таблица классов'));
});

test('standard progression renders without custom tables', () => {
  const html = renderClass({ ...baseClass, tables: [] });
  assert.match(html, /Таблица классов/);
  assert.ok(!html.includes('Дополнительные таблицы'));
});
