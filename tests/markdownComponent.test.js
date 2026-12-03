import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Markdown;

before(async () => {
  server = await createServer({ appType: 'custom', logLevel: 'silent', server: { middlewareMode: true } });
  Markdown = (await server.ssrLoadModule('/src/components/Markdown.jsx')).default;
});

after(async () => {
  await server.close();
});

const renderMarkdown = (content, featureName) =>
  renderToStaticMarkup(React.createElement(Markdown, { content, featureName }));

test('markdown escapes HTML instead of injecting raw markup', async () => {
  const html = renderMarkdown('<img src=x onerror=alert(1)> **жирный**');
  assert.ok(!html.includes('<img'));
  assert.match(html, /&lt;img/);
  assert.match(html, /<strong>жирный<\/strong>/);
});

test('feature name is escaped and rendered as bold italic', () => {
  const html = renderMarkdown(null, '<b>x</b>');
  assert.ok(!html.includes('<b>x</b>'));
  assert.match(html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.match(html, /<em><strong>/);
});

test('feature name is followed by an explicit space', () => {
  const html = renderMarkdown('Текст', 'Название');
  assert.match(html, /<em><strong>Название\.<\/strong><\/em> Текст/);
});

test('feature name stays on the first line of a multi-line paragraph', () => {
  const html = renderMarkdown('Первая\nВторая', 'Название');
  assert.match(html, /<em><strong>Название\.<\/strong><\/em> Первая<br\/>Вторая/);
});

test('feature name is inserted before a first non-paragraph block', () => {
  const html = renderMarkdown('# Заголовок', 'Название');
  assert.ok(html.indexOf('Название.') < html.indexOf('<h2'));
  assert.match(html, /<h2[^>]*>Заголовок<\/h2>/);
});

test('feature name is inserted before a first tableRef block', () => {
  const html = renderMarkdown('[table:mind_domain_spells]', 'Название');
  assert.ok(html.indexOf('<table') !== -1);
  assert.ok(html.indexOf('Название.') < html.indexOf('<table'));
});

test('feature name heads a description that starts with a table', () => {
  const html = renderMarkdown('[table:mind_domain_spells]\n\nПосле', 'Название');
  assert.ok(html.indexOf('<table') !== -1);
  assert.ok(html.indexOf('Название.') < html.indexOf('<table'));
});

test('feature name heads a description that starts with a heading', () => {
  const html = renderMarkdown('# Заголовок\n\nТекст', 'Название');
  assert.ok(html.indexOf('Название.') < html.indexOf('<h2'));
});

test('feature name alone does not add a second dot', () => {
  const html = renderMarkdown('Текст', 'Название.');
  assert.ok(!html.includes('Название..'));
});

test('whitespace-only feature name produces no lone dot', () => {
  const html = renderMarkdown('Текст', '   ');
  assert.ok(!html.includes('<em>'));
  assert.ok(!html.includes('>.'));
});

test('non-string feature name is coerced without throwing', () => {
  const html = renderMarkdown('Текст', 42);
  assert.match(html, /<em><strong>42\.<\/strong><\/em> Текст/);
});

test('inline table reference renders as a sibling of paragraphs', () => {
  const html = renderMarkdown('до [table:ruinbound_mutations] после');
  assert.match(html, /<p[^>]*>до<\/p>/);
  assert.match(html, /<table[\s\S]*<\/table>/);
  assert.match(html, /<p[^>]*>после<\/p>/);
  assert.ok(!html.includes('[table:'));
  assert.doesNotMatch(html, /<p[^>]*>\s*<div/);
});

test('missing table id uses a warning without changing the registry', () => {
  const html = renderMarkdown('[table:__missing__]');
  assert.match(html, /__missing__/);
  assert.match(html, /не найдена/);
});

test('tooltip renders as a data-tip marker', () => {
  const html = renderMarkdown('[tooltip: Подсказка]');
  assert.match(html, /data-tip="Подсказка"/);
  assert.ok(!html.includes('[tooltip:'));
});

test('tooltip strips inline markdown markers', () => {
  const html = renderMarkdown('[tooltip: **Важно.** Обычный текст]');
  assert.match(html, /data-tip="Важно\. Обычный текст"/);
  assert.ok(!html.includes('**'));
});

test('tooltip text escapes HTML', () => {
  const html = renderMarkdown('[tooltip:<img src=x onerror=alert(1)>]');
  assert.ok(!html.includes('<img'));
  assert.match(html, /data-tip="&lt;img/);
  assert.ok(!html.includes('[tooltip:'));
});

test('bold text renders next to a tooltip', () => {
  const html = renderMarkdown('**жирный** [tooltip: Подсказка]');
  assert.match(html, /<strong>жирный<\/strong>/);
  assert.match(html, /data-tip="Подсказка"/);
});

test('paragraphs and line breaks are preserved', () => {
  const html = renderMarkdown('первая\nвторая\n\nтретья');
  assert.equal((html.match(/<p/g) || []).length, 2);
  assert.match(html, /первая<br\/>вторая/);
  assert.match(html, /третья/);
});

test('feature description renders a tooltip and bold-italic name', () => {
  const html = renderMarkdown('Описание [tooltip: Подсказка]', 'Название');
  assert.match(html, /<em><strong>Название\.<\/strong><\/em>/);
  assert.match(html, /data-tip="Подсказка"/);
  assert.ok(!html.includes('[tooltip:'));
});

test('monster block renders a compact statblock', () => {
  const md = [
    '[monster]',
    '{',
    '  "name": "Мгновенная баррикада",',
    '  "type": "Предмет переменного размера",',
    '  "armor_class": "12 + уровень заклинания",',
    '  "hit_points": "10 × уровень заклинания",',
    '  "damage_immunities": ["Яд", "Психика"],',
    '  "actions": [{"name":"Взрывная разборка","description":"Если хиты баррикады опускаются до 0..."}]',
    '}',
    '[/monster]',
  ].join('\n');
  const html = renderMarkdown(md);
  assert.match(html, /Мгновенная баррикада/);
  assert.match(html, /12 \+ уровень заклинания/);
  assert.match(html, /Взрывная разборка/);
  assert.ok(!html.includes('[monster]'));
});

test('same-line monster block renders instead of showing its JSON', () => {
  const html = renderMarkdown('[monster]{"name":"Тест","type":"Объект"}[/monster]');
  assert.match(html, /Тест/);
  assert.ok(!html.includes('{&quot;name&quot;'));
  assert.ok(!html.includes('[monster]'));
});

test('monster block renders every entry from an array', () => {
  const html = renderMarkdown('[monster][{"name":"Первый"},{"name":"Второй"}][/monster]');
  assert.match(html, /Первый/);
  assert.match(html, /Второй/);
});

test('unknown statblock id renders an accessible warning', () => {
  const html = renderMarkdown('[monster]"__missing_statblock__"[/monster]');
  assert.match(html, /role="alert"/);
  assert.match(html, /__missing_statblock__/);
  assert.match(html, /не найден/);
});

test('invalid monster block renders an alert warning', () => {
  const html = renderMarkdown('[monster]\n{bad}\n[/monster]');
  assert.match(html, /role="alert"/);
  assert.match(html, /Некорректный JSON в блоке \[monster\]/);
  assert.ok(!html.includes('<script'));
});

test('monster block renders alongside surrounding markdown', () => {
  const html = renderMarkdown('До\n\n[monster]\n{"name":"Тест","type":"Объект"}\n[/monster]\n\nПосле');
  assert.match(html, />До</);
  assert.match(html, /Тест/);
  assert.match(html, />После</);
});
