# Шаблон класса

Класс добавляется в массив `classes` в `src/data/classes.js`. Таблица уровней
генерируется из `src/data/tables/progression/<class-id>.csv` в `class_table` автоматически —
вручную её в объект класса не добавляют. Подклассы лежат отдельно в
`src/data/subclasses.js` и подключаются через `subclass_ids`.

## Объект класса

```json
{
  "id": "class-example",
  "name": "Example",
  "description": "Описание класса. Поддерживается markdown: **жирный**, *курсив*, [tooltip: подсказка], [spell:id|Название заклинания], [item:id|Название предмета], [feat:id|Название черты], [table:id].",
  "image": "/STHomebrew/images/classes/example.jpg",
  "primary_ability": "Dexterity and Charisma",
  "saving_throws": ["Dexterity", "Charisma"],
  "source": "Example Source (2024)",
  "author": "Example Author",
  "hit_points": {
    "die": "d8",
    "first": "8 + модификатор Телосложения",
    "higher": "d8 (или 5) + модификатор Телосложения за каждый уровень после 1-го"
  },
  "multiclass": {
    "requirements": ["Ловкость 13", "Харизма 13"],
    "gains": "Лёгкая броня, простое оружие"
  },
  "proficiencies": {
    "armor": ["Лёгкая броня"],
    "weapons": ["Простое оружие"],
    "tools": [],
    "saving_throws": ["Ловкость", "Харизма"],
    "skills": {
      "choices": 2,
      "options": ["Акробатика", "Выступление", "Обман", "Убеждение"]
    }
  },
  "equipment": {
    "choices": [
      {
        "label": "Выберите один набор",
        "a": ["Кожаный доспех", "Кинжал", "Набор путешественника"],
        "b": ["12 зм"]
      }
    ],
    "gold": "2к4 × 10"
  },
  "columns": [
    { "key": "resource", "label": "Ресурс", "group": "Класс" },
    { "key": "resource_die", "label": "Кость ресурса", "group": "Класс" }
  ],
  "features": [
    {
      "id": "example-core-feature",
      "level": 1,
      "name": "Core Feature",
      "description": "Описание умения.",
      "optional": false
    },
    {
      "id": "example-ability-score-improvement-4",
      "level": 4,
      "ref": "ability-score-improvement",
      "optional": false
    },
    {
      "id": "example-subclass-feature-3",
      "level": 3,
      "ref": "subclass-feature",
      "optional": false
    }
  ],
  "subclass_ids": ["example-subclass-1", "example-subclass-2"],
  "spell_classes": ["Бард", "Волшебник"],
  "spellcaster": true,
  "tables": [
    {
      "title": "Дополнительная таблица",
      "headers": ["к10", "Результат"],
      "rows": [["1", "Описание результата"]]
    }
  ],
  "minions": [
    {
      "name": "Прислужник",
      "description": "Описание прислужника.",
      "statblock_id": "monster-id"
    }
  ]
}
```

## Обязательные и необязательные поля

- Обязательные: `id`, `name`.
- `id` класса — уникальный, в формате `class-<slug>`.
- `subclass_ids` обязателен, если у класса есть подклассы.
- `spell_classes` необязателен и содержит русские названия классов из
  `src/data/spells.js`. Если поля нет, ссылка «Список заклинаний» не выводится.
- `spellcaster` необязателен; `true` включает вкладку «Класс | Заклинания».
  Без маркера вкладок нет, а при наличии `spell_classes` остаётся прежняя
  ссылка «Список заклинаний».
- `tables` и `minions` можно не указывать или оставить пустыми массивами.
- `image` можно не указывать.

## Заклинания класса

Маркер `"spellcaster": true` включает на странице класса вкладку
«Класс | Заклинания». Список собирается из двух источников:

- домашние заклинания из `src/data/spells.js` — по русским названиям классов
  в `spell_classes`;
- внешние заклинания класса — из CSV.

Домашняя карточка побеждает при совпадении названий. Внешнее название
становится ссылкой на карточку заклинания только тогда, когда на сайте есть
видимая карточка с таким названием; иначе оно выводится обычным текстом.

Внешние заклинания лежат в
`src/data/tables/spell-lists/<class-id>.csv`. Имя файла — `id` класса,
заголовок ровно такой:

```csv
name,level,school,components,concentration,ritual
```

Правила:

- `level` — целое число от 0 до 9 (0 — заговор).
- `concentration` и `ritual` принимают `true`/`false`, `1`/`0` или `да`/`нет`;
  пустое значение означает `false`.
- Названия в пределах файла не повторяются.
- Пустой файл с одним заголовком допустим: вкладка покажет только домашние
  заклинания, если они есть.
- После изменения CSV выполните `npm run generate-tables`; файл
  `src/data/spellLists.js` генерируется и не редактируется вручную.

## Особенности

Полная особенность:

```json
{
  "id": "example-feature",
  "level": 1,
  "name": "Feature",
  "description": "Описание.",
  "optional": false
}
```

Ссылка на общее умение из `src/data/features.js`:

```json
{
  "id": "example-ability-score-improvement-4",
  "level": 4,
  "ref": "ability-score-improvement",
  "optional": false
}
```

Правила:

- `id` особенности уникален и используется как якорь на странице класса.
  Для подклассов рекомендуется префикс подкласса, например
  `dan_acrobat-momentum`.
- `level` должен совпадать с уровнем из таблицы класса.
- `optional` указывается явно (`true` или `false`).
- Вместо повторяющегося текста используйте `ref`; доступные значения:
  `ability-score-improvement`, `subclass-feature`.
- Для подклассов используйте такие же объекты особенностей.

## Таблица прогрессии

У каждого класса свой CSV с собственным заголовком:
`src/data/tables/progression/<class-id>.csv`. Например,
`src/data/tables/progression/class-example.csv`:

```csv
class_id,level,proficiency_bonus,resource,resource_die
class-example,1,2,1,d4
class-example,2,2,2,d4
```

Затем выполните:

```bash
npm run generate-tables
```

Требования:

- Имя файла — `<class-id>.csv`; `class_id` в строках совпадает с `id` класса.
- Первая строка — заголовок. У каждого класса он свой и включает его колонки.
- 20 строк данных, уровни строго с 1 по 20 без повторов.
- `proficiency_bonus` должен соответствовать формуле `2 + floor((level - 1) / 4)`.
- Ключи дополнительных колонок в заголовке должны совпадать с `key` в `columns`.
- `class_table` в объект класса не пишется — он подставляется из `progressions`.

Не добавляйте второй заголовок в середину файла: заголовок — только первая
строка, дальше идут строки уровней. Для нового класса создайте отдельный файл,
а не дописывайте колонки в существующий.

## Подкласс

Подкласс добавляется в `src/data/subclasses.js`, а его `id` — в `subclass_ids`
класса:

```json
{
  "id": "example-subclass-1",
  "name": "Example Subclass",
  "class_id": "class-example",
  "class": "Example",
  "source": "Example Source (2024)",
  "author": "Example Author",
  "subtitle": "Короткий подзаголовок",
  "description": "Описание подкласса.",
  "tags": ["example-tag"],
  "features": [
    {
      "id": "example-subclass-1-feature-3",
      "level": 3,
      "name": "Subclass Feature",
      "description": "Описание умения подкласса.",
      "optional": false
    }
  ]
}
```

`class_id` должен ссылаться на существующий класс, а уровни особенностей
подкласса должны присутствовать в таблице класса.

## Проверка

```bash
npm test
npm run lint
npm run build
npm run check:bundles
```
