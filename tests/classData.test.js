import test from 'node:test';
import assert from 'node:assert/strict';
import classes from '../src/data/classes.js';
import subclasses from '../src/data/subclasses.js';
import monsters from '../src/data/monsters.js';
import { statblocks } from '../src/data/statblocks.js';

const LEVELS = Array.from({ length: 20 }, (_, index) => index + 1);
const monsterIds = new Set(monsters.map((monster) => monster.id));

const tableLevels = (classData) =>
  (classData.class_table || []).map((row) => Number(row.level));

const classLevels = (classData) => new Set(tableLevels(classData));

const assertSubclassLevels = (levels, label, subclass) => {
  for (const feature of subclass.features || []) {
    assert.ok(
      levels.has(Number(feature.level)),
      `${label}/${subclass.name}: уровень ${feature.level} отсутствует в таблице класса`
    );
  }
};

test('each class table covers levels 1-20 without duplicates', () => {
  assert.ok(classes.length > 0, 'классы не найдены');

  for (const classData of classes) {
    const levels = tableLevels(classData);
    assert.equal(
      new Set(levels).size,
      levels.length,
      `${classData.id}: в таблице класса повторяются уровни`
    );
    assert.deepEqual(
      [...new Set(levels)].sort((a, b) => a - b),
      LEVELS,
      `${classData.id}: таблица класса должна покрывать уровни 1-20`
    );
  }
});

test('proficiency bonus matches the level formula', () => {
  for (const classData of classes) {
    for (const row of classData.class_table || []) {
      const level = Number(row.level);
      const expected = 2 + Math.floor((level - 1) / 4);
      assert.equal(
        Number(row.proficiency_bonus),
        expected,
        `${classData.id}: неверный бонус мастерства на уровне ${level}`
      );
    }
  }
});

test('subclass feature levels belong to the class progression', () => {
  for (const classData of classes) {
    const levels = classLevels(classData);
    for (const subclass of classData.subclasses || []) {
      assertSubclassLevels(levels, classData.id, subclass);
    }
  }

  // У standalone-подклассов может не быть класса в classes.js.
  // В этом случае проверяем их уровни по стандартной прогрессии 1-20.
  const classesByName = new Map(classes.map((classData) => [classData.name, classData]));
  const missingClassData = new Set();
  let checked = 0;

  for (const subclass of subclasses) {
    const classData = classesByName.get(subclass.class);
    const levels = classData ? classLevels(classData) : new Set(LEVELS);
    if (!classData) missingClassData.add(subclass.class);
    assertSubclassLevels(levels, classData?.id ?? subclass.class, subclass);
    checked += 1;
  }

  assert.equal(
    checked,
    subclasses.length,
    `Проверено ${checked} из ${subclasses.length} standalone-подклассов; нет данных класса: ${[...missingClassData].join(', ') || 'нет'}`
  );
});

test('every minion statblock_id resolves to monster data', () => {
  for (const classData of classes) {
    for (const minion of classData.minions || []) {
      const id = minion.statblock_id;
      assert.equal(
        typeof id,
        'string',
        `${classData.id}: у прислужника «${minion.name}» не указан statblock_id`
      );
      assert.ok(
        monsterIds.has(id) || Object.hasOwn(statblocks, id),
        `${classData.id}: statblock_id «${id}» не найден`
      );
    }
  }
});
