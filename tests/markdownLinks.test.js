import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import { createServer } from 'vite';
import { parseInline } from '../src/utils/markdown.js';

let server;
let Markdown;

before(async () => {
  server = await createServer({ appType: 'custom', logLevel: 'silent', server: { middlewareMode: true } });
  Markdown = (await server.ssrLoadModule('/src/components/Markdown.jsx')).default;
});

after(async () => {
  await server.close();
});

const renderMarkdown = (content) => renderToStaticMarkup(
  React.createElement(
    StaticRouter,
    { location: '/' },
    React.createElement(Markdown, { content })
  )
);

test('parseInline turns cross-links into tokens with route categories', () => {
  assert.deepEqual(
    parseInline('См. [spell:fireball] и [item:sword] и [feat:lucky].'),
    [
      { type: 'text', value: 'См. ' },
      { type: 'link', category: 'spells', id: 'fireball' },
      { type: 'text', value: ' и ' },
      { type: 'link', category: 'items', id: 'sword' },
      { type: 'text', value: ' и ' },
      { type: 'link', category: 'feats', id: 'lucky' },
      { type: 'text', value: '.' },
    ]
  );
});

test('cross-links can carry author-provided text after a pipe', () => {
  assert.deepEqual(parseInline('[spell:fireball|Огненный шар]'), [
    { type: 'link', category: 'spells', id: 'fireball', label: 'Огненный шар' },
  ]);
});

test('cross-links render the provided text instead of the slug', () => {
  const html = renderMarkdown('См. [spell:fireball|Огненный шар].');

  assert.match(html, /<a[^>]*href="\/category\/spells\/fireball"[^>]*>Огненный шар<\/a>/);
  assert.ok(!html.includes('>fireball<'));
});

test('unknown cross-link prefixes stay plain text', () => {
  assert.deepEqual(parseInline('[condition:prone]'), [
    { type: 'text', value: '[condition:prone]' },
  ]);
});

test('cross-links render as router links with the id as text', () => {
  const html = renderMarkdown('См. [spell:fireball].');

  assert.match(html, /<a[^>]*href="\/category\/spells\/fireball"[^>]*>fireball<\/a>/);
  assert.ok(!html.includes('[spell:fireball]'));
});

test('existing tooltip and table references keep working next to cross-links', () => {
  const html = renderMarkdown('**жирный** [tooltip: Подсказка] [table:ruinbound_mutations] [item:sword]');

  assert.match(html, /<strong>жирный<\/strong>/);
  assert.match(html, /data-tip="Подсказка"/);
  assert.match(html, /<table/);
  assert.match(html, /href="\/category\/items\/sword"/);
  assert.ok(!html.includes('[tooltip:'));
  assert.ok(!html.includes('[table:'));
});
