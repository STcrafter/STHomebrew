/**
 * Разбор markdown-подобной разметки страниц (например, домашних правил).
 *
 * Поддерживается:
 * - заголовки трёх уровней: `#`, `##`, `###`
 * - абзацы через пустую строку, перенос строки внутри абзаца через `\n`
 * - `**жирный**`, `*курсив*`, `***жирный курсив***`
 * - pipe-таблицы в стиле markdown
 * - ссылки `[table:id]` на общие таблицы из data/tables.js
 * - `[tooltip: текст]` — подсказка
 * - `[spell:id]`, `[item:id]`, `[feat:id]` — кросс-ссылки на записи каталога
 * - `[spell:id|текст]` — кросс-ссылка с авторской подписью
 *
 * Модуль не зависит от React — только разбор текста в структуры данных.
 */

export const INLINE_RE = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|\[tooltip:[^\]]*\]|\[(?:spell|item|feat):[^\]]+\])/g;

const LINK_CATEGORIES = {
  spell: 'spells',
  item: 'items',
  feat: 'feats',
};
const INLINE_LINK_RE = /^\[(spell|item|feat):([^|\]]+)(?:\|([^\]]+))?\]$/;

const HEADING_RE = /^(#{1,3})\s+(.+)$/;
const INLINE_TABLE_REF_RE = /\[table:([^\]]+)\]/g;
const TABLE_SEPARATOR_RE = /^\|[\s:|-]+\|$/;
const TOOLTIP_PREFIX = '[tooltip:';
const MONSTER_OPEN = '[monster]';
const MONSTER_CLOSE = '[/monster]';

/**
 * Убирает инлайновые маркеры из текста подсказки.
 * Подсказка выводится через CSS `content: attr(data-tip)`, поэтому
 * `**жирный**` внутри неё не рендерится, а показывается звёздочками.
 */
const stripInlineMarkup = (value) =>
  value
    .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');

/**
 * Разбирает инлайновую разметку в массив токенов:
 * { type: 'text' | 'bold' | 'italic' | 'bolditalic' | 'tooltip', value }
 * { type: 'link', category, id, label? } — кросс-ссылка на каталог
 */
export const parseInline = (text) => {
  const source = String(text ?? '');
  const tokens = [];
  let lastIndex = 0;
  let match;

  INLINE_RE.lastIndex = 0;
  while ((match = INLINE_RE.exec(source)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: source.slice(lastIndex, match.index) });
    }

    const token = match[0];
    const link = INLINE_LINK_RE.exec(token);
    if (token.startsWith('***')) {
      tokens.push({ type: 'bolditalic', value: token.slice(3, -3) });
    } else if (token.startsWith('**')) {
      tokens.push({ type: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('*')) {
      tokens.push({ type: 'italic', value: token.slice(1, -1) });
    } else if (link) {
      const label = link[3]?.trim();
      tokens.push({
        type: 'link',
        category: LINK_CATEGORIES[link[1]],
        id: link[2].trim(),
        ...(label ? { label } : {}),
      });
    } else {
      tokens.push({
        type: 'tooltip',
        value: stripInlineMarkup(token.slice(TOOLTIP_PREFIX.length, -1).trim()),
      });
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < source.length) {
    tokens.push({ type: 'text', value: source.slice(lastIndex) });
  }

  return tokens;
};

/** Разбивает строку pipe-таблицы на ячейки */
export const splitTableRow = (line) =>
  String(line)
    .trim()
    .replace(/^\|/, '')
    .replace(/\|\s*$/, '')
    .split('|')
    .map((cell) => cell.trim());

/**
 * Разбирает текст на блоки:
 * - { type: 'heading', level, text }
 * - { type: 'paragraph', text }
 * - { type: 'table', headers, rows }
 * - { type: 'tableRef', id }
 */
export const parseMarkdown = (text) => {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];

  const flushParagraph = () => {
    const value = paragraph.join('\n').trim();
    if (value) blocks.push({ type: 'paragraph', text: value });
    paragraph = [];
  };

  const pushLineWithTableRefs = (line) => {
    let lastIndex = 0;
    let match;

    INLINE_TABLE_REF_RE.lastIndex = 0;
    while ((match = INLINE_TABLE_REF_RE.exec(line)) !== null) {
      const text = line.slice(lastIndex, match.index);
      if (text) paragraph.push(text);
      flushParagraph();
      blocks.push({ type: 'tableRef', id: match[1].trim() });
      lastIndex = match.index + match[0].length;
    }

    const rest = line.slice(lastIndex);
    if (rest) paragraph.push(rest);
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();

    // Пустая строка — граница абзаца
    if (!line) {
      flushParagraph();
      i += 1;
      continue;
    }

    // Блок монстра/статблока: [monster] ... [/monster]
    if (line.startsWith(MONSTER_OPEN)) {
      flushParagraph();
      const sameLine = line.slice(MONSTER_OPEN.length);
      const closeIndex = sameLine.indexOf(MONSTER_CLOSE);
      let body = '';
      let trailing = '';

      if (closeIndex !== -1) {
        body = sameLine.slice(0, closeIndex);
        trailing = sameLine.slice(closeIndex + MONSTER_CLOSE.length).trim();
        i += 1;
      } else {
        const collected = sameLine ? [sameLine] : [];
        let closed = false;
        i += 1;
        while (i < lines.length) {
          const current = lines[i].trim();
          if (current === MONSTER_CLOSE) {
            closed = true;
            i += 1;
            break;
          }
          collected.push(lines[i]);
          i += 1;
        }
        if (!closed) {
          blocks.push({ type: 'monster', error: 'Незакрытый блок [monster]' });
          break;
        }
        body = collected.join('\n');
      }

      try {
        const data = JSON.parse(body);
        const isObject = data && typeof data === 'object' && !Array.isArray(data);
        if (isObject || Array.isArray(data) || typeof data === 'string') {
          blocks.push({ type: 'monster', data });
        } else {
          blocks.push({ type: 'monster', error: 'Блок [monster] должен содержать JSON-объект, массив или строку' });
        }
      } catch {
        blocks.push({ type: 'monster', error: 'Некорректный JSON в блоке [monster]' });
      }

      if (trailing) paragraph.push(trailing);
      continue;
    }

    // Заголовок: #, ##, ###
    const heading = HEADING_RE.exec(line);
    if (heading) {
      flushParagraph();
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2].trim() });
      i += 1;
      continue;
    }

    // Pipe-таблица: строка | a | b | и следующая строка-разделитель | --- | --- |
    const nextLine = lines[i + 1] ? lines[i + 1].trim() : '';
    if (line.startsWith('|') && TABLE_SEPARATOR_RE.test(nextLine)) {
      flushParagraph();
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i].trim()));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    pushLineWithTableRefs(line);
    i += 1;
  }

  flushParagraph();
  return blocks;
};