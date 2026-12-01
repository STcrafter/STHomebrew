import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdown } from '../src/utils/markdown.js';

test('inline table reference splits text into three blocks', () => {
  assert.deepEqual(parseMarkdown('до [table:ruinbound_mutations] после'), [
    { type: 'paragraph', text: 'до' },
    { type: 'tableRef', id: 'ruinbound_mutations' },
    { type: 'paragraph', text: 'после' },
  ]);
});

test('bold label directly before a table reference stays in a paragraph', () => {
  const blocks = parseMarkdown('**Мутации обреченного** [table:ruinbound_mutations]');
  assert.deepEqual(blocks, [
    { type: 'paragraph', text: '**Мутации обреченного**' },
    { type: 'tableRef', id: 'ruinbound_mutations' },
  ]);
});

test('several table references on one line are all parsed', () => {
  assert.deepEqual(parseMarkdown('[table:first] между [table:second]'), [
    { type: 'tableRef', id: 'first' },
    { type: 'paragraph', text: 'между' },
    { type: 'tableRef', id: 'second' },
  ]);
});

test('a standalone table reference produces no paragraph block', () => {
  assert.deepEqual(parseMarkdown('[table:spells]'), [
    { type: 'tableRef', id: 'spells' },
  ]);
});

test('heading and pipe-table rows are checked before inline references', () => {
  assert.deepEqual(parseMarkdown('# Заголовок [table:x]'), [
    { type: 'heading', level: 1, text: 'Заголовок [table:x]' },
  ]);
  assert.deepEqual(parseMarkdown('| A | B |\n| --- | --- |\n| x [table:y] | z |'), [
    { type: 'table', headers: ['A', 'B'], rows: [['x [table:y]', 'z']] },
  ]);
});

test('monster block parses JSON object into a monster block', () => {
  assert.deepEqual(
    parseMarkdown('[monster]\n{"name":"Баррикада","armor_class":"15","actions":[{"name":"Удар","description":"..."}]}\n[/monster]'),
    [{
      type: 'monster',
      data: {
        name: 'Баррикада',
        armor_class: '15',
        actions: [{ name: 'Удар', description: '...' }],
      },
    }]
  );
});

test('monster block splits surrounding paragraphs', () => {
  const blocks = parseMarkdown('до\n\n[monster]\n{"name":"Тест"}\n[/monster]\n\nпосле');
  assert.deepEqual(blocks, [
    { type: 'paragraph', text: 'до' },
    { type: 'monster', data: { name: 'Тест' } },
    { type: 'paragraph', text: 'после' },
  ]);
});

test('invalid monster JSON becomes an error block', () => {
  const blocks = parseMarkdown('[monster]\n{bad json}\n[/monster]');
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].type, 'monster');
  assert.equal(typeof blocks[0].error, 'string');
  assert.ok(blocks[0].error.length > 0);
});

test('monster block without closing delimiter becomes an error block', () => {
  const blocks = parseMarkdown('[monster]\n{"name":"Тест"}');
  assert.deepEqual(blocks, [{ type: 'monster', error: 'Незакрытый блок [monster]' }]);
});

test('primitive monster JSON becomes an error block', () => {
  for (const raw of ['null', 'true', '1']) {
    const blocks = parseMarkdown(`[monster]\n${raw}\n[/monster]`);
    assert.equal(blocks[0].type, 'monster', raw);
    assert.equal(blocks[0].error, 'Блок [monster] должен содержать JSON-объект, массив или строку');
  }
});

test('monster block accepts an array of statblock entries', () => {
  assert.deepEqual(
    parseMarkdown('[monster]\n[{"name":"Тест"}, "skeleton"]\n[/monster]'),
    [{ type: 'monster', data: [{ name: 'Тест' }, 'skeleton'] }]
  );
});

test('monster block accepts a registry id string', () => {
  assert.deepEqual(parseMarkdown('[monster]\n"skeleton"\n[/monster]'), [
    { type: 'monster', data: 'skeleton' },
  ]);
});

test('same-line monster block is parsed instead of rendered as text', () => {
  assert.deepEqual(parseMarkdown('[monster]{"name":"Тест"}[/monster]'), [
    { type: 'monster', data: { name: 'Тест' } },
  ]);
});

test('same-line monster block keeps trailing text as a paragraph', () => {
  assert.deepEqual(parseMarkdown('[monster]{"name":"Тест"}[/monster] после'), [
    { type: 'monster', data: { name: 'Тест' } },
    { type: 'paragraph', text: 'после' },
  ]);
});

test('monster markers inside heading and pipe table are not parsed', () => {
  assert.deepEqual(parseMarkdown('# [monster]'), [
    { type: 'heading', level: 1, text: '[monster]' },
  ]);
  assert.deepEqual(parseMarkdown('| A | B |\n| --- | --- |\n| [monster] | x |'), [
    { type: 'table', headers: ['A', 'B'], rows: [['[monster]', 'x']] },
  ]);
});
