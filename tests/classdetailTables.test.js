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

test('grouped columns render a two-row header with rowSpan and colSpan', () => {
  const html = renderClass({
    ...baseClass,
    columns: [
      { key: 'aura', label: 'Аура' },
      { key: 'slots_1', label: '1', group: 'Ячейки заклинаний' },
      { key: 'slots_2', label: '2', group: 'Ячейки заклинаний' },
    ],
    class_table: [
      { level: 1, proficiency_bonus: 2, aura: '—', slots_1: 2, slots_2: '—' },
    ],
  });

  const thead = html.match(/<thead>[\s\S]*?<\/thead>/)?.[0];
  assert.ok(thead, 'не найдена шапка таблицы классов');
  const rows = thead.match(/<tr>[\s\S]*?<\/tr>/g) || [];
  assert.equal(rows.length, 2, 'группированная шапка должна состоять из двух строк');

  assert.match(rows[0], /<th[^>]*rowspan="2"[^>]*>Уровень<\/th>/i);
  assert.match(rows[0], /<th[^>]*rowspan="2"[^>]*>Особенности<\/th>/i);
  assert.match(rows[0], /<th[^>]*rowspan="2"[^>]*>Бонус мастерства<\/th>/i);
  assert.match(rows[0], /<th[^>]*rowspan="2"[^>]*>Аура<\/th>/i);
  assert.match(
    rows[0],
    /<th[^>]*colspan="2"[^>]*scope="colgroup"[^>]*>Ячейки заклинаний<\/th>/i,
    'группа должна растягиваться на обе колонки'
  );
  assert.match(rows[1], /<th[^>]*scope="col"[^>]*>1<\/th>/i);
  assert.match(rows[1], /<th[^>]*scope="col"[^>]*>2<\/th>/i);
});

test('non-contiguous groups with the same name are not merged', () => {
  const html = renderClass({
    ...baseClass,
    columns: [
      { key: 'first', label: 'Первая', group: 'Общая группа' },
      { key: 'other', label: 'Другая', group: 'Другая группа' },
      { key: 'second', label: 'Вторая', group: 'Общая группа' },
    ],
    class_table: [
      { level: 1, proficiency_bonus: 2, first: 1, other: 2, second: 3 },
    ],
  });

  const thead = html.match(/<thead>[\s\S]*?<\/thead>/)?.[0];
  assert.ok(thead, 'не найдена шапка таблицы классов');
  const firstRow = thead.match(/<tr>[\s\S]*?<\/tr>/)?.[0];
  assert.ok(firstRow, 'не найдена первая строка шапки');

  const groupHeaders = [...firstRow.matchAll(/scope="colgroup"[^>]*>([^<]+)</gi)]
    .map((match) => match[1]);
  assert.deepEqual(groupHeaders, ['Общая группа', 'Другая группа', 'Общая группа']);
  assert.ok(
    !/<th[^>]*colspan="2"[^>]*scope="colgroup"/i.test(firstRow),
    'несмежные группы не должны склеиваться в один colSpan'
  );
});
