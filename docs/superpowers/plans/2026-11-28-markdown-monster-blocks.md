# Markdown Monster Blocks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let any Markdown description embed a monster/statblock object via `[monster]...[/monster]` containing JSON shaped like `src/data/monsters.js`, rendered by the existing `StatBlock`.

**Architecture:** Extend the custom Markdown parser to recognize a block-level `[monster]` delimiter, parse its JSON body, and emit `monster` blocks (valid data or error). Extend the Markdown renderer to render valid blocks as compact `StatBlock`s and invalid blocks as accessible warning alerts. Existing spell `item.statblocks` rendering remains unchanged.

**Tech Stack:** React 18, Vite 4, Node built-in test runner (`node --test`), `react-dom/server` SSR rendering in component tests.

**Spec:** `docs/superpowers/specs/2026-11-28-markdown-monster-blocks-design.md`

## Global Constraints

- Do not use `dangerouslySetInnerHTML` in `src`; render warnings/content through React escaping.
- Runtime modules must not import the `src/data/index.js` barrel; direct component/data-module imports already used by Markdown (`../data/tables.js`) are acceptable.
- Keep existing `[table:id]`, heading, paragraph, pipe table, and tooltip Markdown behavior unchanged.
- Invalid monster blocks must not throw or break surrounding Markdown rendering; show a visible warning with `role="alert"`.
- Embedded monster blocks render with `<StatBlock ... compact />` by default.

## File Structure

- Modify: `src/utils/markdown.js` — Markdown parser; add block-level `[monster]...[/monster]` recognition and JSON parsing, emitting `monster` blocks.
- Modify: `src/components/Markdown.jsx` — Markdown renderer; render `monster` blocks via `StatBlock` or warning alert.
- Modify: `src/components/Markdown.module.css` — add paired `.markdown .monsterBlock` / `.markdown .monsterError` styling consistent with existing table/statblock warning patterns.
- Test: `tests/markdown.test.js` — parser block contract.
- Test: `tests/markdownComponent.test.js` — SSR render contract for valid/invalid monster blocks.
- Test: `tests/itemdetail.test.js` — detail-page integration proving a Markdown-embedded monster renders through normal item rendering.

## Review Focus

- Invalid JSON inside `[monster]` renders a `role="alert"` warning and does not break sibling Markdown blocks; test in Task 2, Step 1.
- A `[monster]` block missing `[/monster]` at EOF becomes a warning block, not an exception; test in Task 1, Step 1.
- Non-object JSON (`[]`, `null`, `"x"`, number) is treated as invalid monster data and renders warning, not a statblock; test in Task 1, Step 1.
- `[monster]` markers inside heading text or pipe-table rows are not parsed as monster blocks (same precedence rule as table refs); test in Task 1, Step 1.
- Valid monster block renders combat fields through `StatBlock` compact mode and coexists with normal Markdown around it; test in Task 2, Step 1.

---

### Task 1: Parse `[monster]` Markdown blocks

**Files:**
- Modify: `src/utils/markdown.js:69-144`
- Test: `tests/markdown.test.js`

**Interfaces:**
- Consumes: existing `parseMarkdown(text)` input string behavior.
- Produces: `parseMarkdown` returns block objects including `{ type: 'monster', data: object }` for valid blocks and `{ type: 'monster', error: string }` for invalid blocks. Existing block shapes unchanged.

- [ ] **Step 1: Write the failing parser tests**

Add to `tests/markdown.test.js`:

```js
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

test('non-object monster JSON becomes an error block', () => {
  for (const raw of ['[]', 'null', '"x"', '1']) {
    const blocks = parseMarkdown(`[monster]\n${raw}\n[/monster]`);
    assert.equal(blocks[0].type, 'monster', raw);
    assert.equal(blocks[0].error, 'Блок [monster] должен содержать JSON-объект');
  }
});

test('monster markers inside heading and pipe table are not parsed', () => {
  assert.deepEqual(parseMarkdown('# [monster]'), [
    { type: 'heading', level: 1, text: '[monster]' },
  ]);
  assert.deepEqual(parseMarkdown('| A | B |\n| --- | --- |\n| [monster] | x |'), [
    { type: 'table', headers: ['A', 'B'], rows: [['[monster]', 'x']] },
  ]);
});
```

- [ ] **Step 2: Run parser tests to verify they fail**

Run: `node --test tests/markdown.test.js`
Expected: FAIL because `[monster]` is currently parsed as paragraph/tableRef-unrelated text, not `type: 'monster'`.

- [ ] **Step 3: Implement monster block parsing in `src/utils/markdown.js`**

Add block delimiter constants near the top-level parser constants:

```js
const MONSTER_OPEN = '[monster]';
const MONSTER_CLOSE = '[/monster]';
```

In `parseMarkdown`, before heading/table parsing (after empty-line handling, before `HEADING_RE.exec` is decisive for this line), detect a block-level monster open when `line === MONSTER_OPEN`:
- `flushParagraph()`.
- Advance `i` past the opening line and collect raw lines until a trimmed line equals `MONSTER_CLOSE` or EOF.
- If EOF reached without close, push `{ type: 'monster', error: 'Незакрытый блок [monster]' }` and break/finish.
- Otherwise join collected lines with `\n`, `JSON.parse` inside `try/catch`.
- On parse failure push `{ type: 'monster', error: 'Некорректный JSON в блоке [monster]' }`.
- On parse success, if value is a plain object and not array/null, push `{ type: 'monster', data: value }`; else push `{ type: 'monster', error: 'Блок [monster] должен содержать JSON-объект' }`.
- Advance `i` past closing delimiter and `continue`.

Keep the check on the trimmed current line so indented accidental whitespace is tolerated only if you intentionally trim; prefer exact/trimmed-line semantics consistent with existing `line = lines[i].trim()` usage.

- [ ] **Step 4: Run parser tests to verify they pass**

Run: `node --test tests/markdown.test.js`
Expected: PASS for all markdown parser tests.

- [ ] **Step 5: Commit**

```bash
git add src/utils/markdown.js tests/markdown.test.js
git commit -m "feat: parse markdown monster blocks"
```

---

### Task 2: Render `[monster]` blocks in Markdown

**Files:**
- Modify: `src/components/Markdown.jsx:1-138`
- Modify: `src/components/Markdown.module.css:97-103` (append nearby warning/block styles)
- Test: `tests/markdownComponent.test.js`

**Interfaces:**
- Consumes: `parseMarkdown` monster blocks from Task 1; `StatBlock` component (`src/components/StatBlock.jsx`, props `monster`, `compact`).
- Produces: Markdown renders valid monster block as compact statblock; invalid monster block as `<p role="alert">` warning with escaped text. Existing table/tooltip behavior unchanged.

- [ ] **Step 1: Write the failing renderer tests**

Add to `tests/markdownComponent.test.js`:

```js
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
```

- [ ] **Step 2: Run renderer tests to verify they fail**

Run: `node --test tests/markdownComponent.test.js`
Expected: FAIL because renderer has no `monster` case; invalid block currently leaks as text or is not rendered as alert.

- [ ] **Step 3: Implement monster rendering**

In `src/components/Markdown.jsx`:
- Add `import StatBlock from './StatBlock';`.
- In `renderBlock`, add:

```jsx
case 'monster':
  if (block.error) {
    return (
      <p key={key} className={styles.monsterError} role="alert">
        {`⚠️ ${block.error}`}
      </p>
    );
  }
  return (
    <div key={key} className={styles.monsterBlock}>
      <StatBlock monster={block.data} compact />
    </div>
  );
```

In `src/components/Markdown.module.css`, add paired selectors after `.markdown .tableError` (or near other block warnings):

```css
.markdown .monsterBlock {
  margin: 1rem 0;
}

.markdown .monsterError {
  margin: 0.8rem 0;
  color: var(--danger, #e5484d);
  font-style: italic;
  text-indent: 0;
}
```

Do not add `dangerouslySetInnerHTML`; `block.error` is plain text rendered by React.

- [ ] **Step 4: Run renderer tests to verify they pass**

Run: `node --test tests/markdownComponent.test.js`
Expected: PASS, including existing markdown component tests.

- [ ] **Step 5: Commit**

```bash
git add src/components/Markdown.jsx src/components/Markdown.module.css tests/markdownComponent.test.js
git commit -m "feat: render markdown monster blocks"
```

---

### Task 3: Verify detail-page integration

**Files:**
- Modify: `tests/itemdetail.test.js`

**Interfaces:**
- Consumes: normal item detail render path (`ItemDetail` page, `FavoritesProvider`, router, data store prime) used by existing tests.
- Produces: proof that a Markdown description containing `[monster]` renders a statblock in a real detail view, without breaking existing spell `item.statblocks` behavior.

- [ ] **Step 1: Write the failing integration test**

Add to `tests/itemdetail.test.js` a test that temporarily mutates a known item's description, similar to the existing missing-spell-statblock test style. Use a stable entity that renders Markdown description, e.g. a feat/item/background; set `item.description` to include a `[monster]` block and restore it in `finally`.

```js
test('markdown monster block renders inside item description', async () => {
  const savedLocalStorage = globalThis.localStorage;
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  const server = await createServer({
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true, watch: null },
  });
  await primeStore(server);
  let item;
  let originalDescription;
  try {
    const { default: ItemDetail } = await server.ssrLoadModule('/src/pages/ItemDetail.jsx');
    const { FavoritesProvider } = await server.ssrLoadModule('/src/context/FavoritesContext.jsx');
    const { data } = await server.ssrLoadModule('/src/data/index.js');
    item = data.feats[0];
    originalDescription = item.description;
    item.description = [
      'До блока',
      '',
      '[monster]',
      '{"name":"Тестовый монстр","type":"Объект","armor_class":"10","hit_points":"5","actions":[{"name":"Проверка","description":"Работает"}]}',
      '[/monster]',
      '',
      'После блока',
    ].join('\n');

    const html = renderToStaticMarkup(
      React.createElement(
        StaticRouter,
        { location: `/category/feats/${item.id}` },
        React.createElement(
          FavoritesProvider,
          null,
          React.createElement(
            Routes,
            null,
            React.createElement(Route, {
              path: '/category/:category/:id',
              element: React.createElement(ItemDetail),
            })
          )
        )
      )
    );

    assert.match(html, /Тестовый монстр/);
    assert.match(html, /Проверка/);
    assert.match(html, /До блока/);
    assert.match(html, /После блока/);
    assert.ok(!html.includes('[monster]'));
  } finally {
    if (item) item.description = originalDescription;
    await server.close();
    if (savedLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = savedLocalStorage;
  }
});
```

If `data.feats[0]` is not stable enough in this repo, pick a specific known feat id by finding one first and hardcode that id/location.

- [ ] **Step 2: Run integration test to verify it fails before implementation or passes after Tasks 1-2**

Run: `node --test tests/itemdetail.test.js`
Expected: PASS after Tasks 1-2 are complete. If run before Tasks 1-2, FAIL with missing monster rendering; do not commit a failing integration test without implementation unless you are executing task-by-task in order.

- [ ] **Step 3: Adjust only if needed for real detail rendering**

If the chosen entity/detail route does not render description through Markdown in a way that exposes the block, switch the test to a known Markdown description entity (feat/background/item/homerule) but keep the assertion shape the same. Do not change production behavior for spell `item.statblocks`.

- [ ] **Step 4: Run focused verification**

Run: `node --test tests/markdown.test.js tests/markdownComponent.test.js tests/itemdetail.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add tests/itemdetail.test.js
git commit -m "test: cover markdown monster blocks in item detail"
```

---

### Task 4: Full verification

**Files:**
- Modify: none (verification only)

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: PASS with existing suite green.

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: PASS with no warnings.

- [ ] **Step 3: Run build**

Run: `npm run build`
Expected: PASS; Vite build completes without errors.

- [ ] **Step 4: Record verification evidence**

Capture command outcomes in the final handoff: which commands ran, pass/fail, and any noteworthy warnings.

- [ ] **Step 5: Commit only if verification required a fix**

If fixes were needed, commit them with a focused message. If no fixes were needed, no empty commit.
