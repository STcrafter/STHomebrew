# Markdown Monster Blocks

## Goal

Allow statblocks to be embedded directly in any Markdown-rendered description using a `[monster]...[/monster]` block containing a JSON object shaped like entries in `src/data/monsters.js`. This makes statblocks authorable anywhere Markdown is used and keeps the object copy/export-friendly for the bestiary.

## Scope

- Add block syntax parsing in the Markdown pipeline.
- Render embedded monster blocks with the existing `StatBlock` component.
- Keep existing spell `item.statblocks` behavior working as-is.
- Do not add a separate statblock registry or `[statblock:id]` syntax.

## Syntax

A monster block is a block-level construct delimited by lines containing `[monster]` and `[/monster]`:

```md
[monster]
{
  "name": "Мгновенная баррикада",
  "type": "Предмет переменного размера",
  "armor_class": "12 + уровень заклинания",
  "hit_points": "10 × уровень заклинания",
  "damage_immunities": ["Яд", "Психика"],
  "actions": [
    {
      "name": "Взрывная разборка",
      "description": "Если хиты баррикады опускаются до 0..."
    }
  ]
}
[/monster]
```

Rules:

- Opening and closing delimiters are recognized on their own trimmed lines.
- Content between delimiters is parsed with `JSON.parse`.
- Parsed value must be a plain object (not array/null/primitive). Valid objects produce a `monster` block.
- Invalid JSON, non-object values, or missing closing delimiter produce a visible warning block; they must not throw or break surrounding Markdown rendering.
- The object uses the same field names already consumed by `src/components/StatBlock.jsx` / monster data. Unknown extra fields are ignored by rendering.
- No narrative/export metadata is required; users can include or omit fields such as `description`, `image`, `lore`, `habitat` as they choose.

## Rendering

- `src/utils/markdown.js` emits a new block type, e.g. `{ type: 'monster', data }` for valid blocks and `{ type: 'monster', error, raw }` for invalid blocks.
- `src/components/Markdown.jsx` renders valid monster blocks as `<StatBlock monster={block.data} compact />`.
- Invalid monster blocks render an inline warning similar to existing table/statblock missing warnings, using `role="alert"` and no raw HTML injection.
- Embedded blocks render in compact mode by default, matching spell statblock presentation and avoiding narrative sections in description flow.

## Coverage

Because all detail descriptions flow through `<Markdown>`, the syntax works in every Markdown description field, including spells, monsters, items, feats, backgrounds, homerules, subclasses, races, and class features. `SpellDetail` keeps rendering `item.statblocks` after Markdown; both mechanisms can coexist.

## Data/Compatibility

- No change to `src/data/statblocks.js` required.
- No schema change required for constructor/content data; authors can paste blocks into existing Markdown text fields.
- Existing `[table:id]`, headings, paragraphs, pipe tables, and tooltips must keep current behavior.

## Tests

- `tests/markdown.test.js`: parser recognizes `[monster]...[/monster]`, produces monster block, handles invalid JSON/missing close as error block.
- `tests/markdownComponent.test.js`: renders StatBlock content for valid block; renders alert warning for invalid block; HTML in error/content is escaped by React rendering.
- `tests/itemdetail.test.js` or a focused detail test: verify an entity description containing `[monster]` renders a statblock through the normal item/detail path.
- Existing markdown/statblock/spell tests remain green.

## Risks / Notes

- Block parsing must not misinterpret `[monster]` inside normal paragraph text except when used as a block delimiter; initial implementation should treat it as block-level on its own line, like table refs/headings boundaries.
- `StatBlock` expects monster-like fields; compact mode already omits story/lore sections via `compactStatblock`, which fits embedded usage.
- Keep the warning style consistent with existing `.tableError`/missing statblock alert patterns.
