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

test('subclass feature levels and class links use the shared subclass source', () => {
  const classesById = new Map(classes.map((classData) => [classData.id, classData]));
  const subclassesById = new Map(subclasses.map((subclass) => [subclass.id, subclass]));
  const missingClassData = new Set();

  for (const subclass of subclasses) {
    assert.equal(
      typeof subclass.class_id,
      'string',
      `${subclass.id}: не указан class_id`
    );

    const classData = classesById.get(subclass.class_id);
    if (!classData) missingClassData.add(subclass.class_id);
    const levels = classData ? classLevels(classData) : new Set(LEVELS);
    assertSubclassLevels(levels, classData?.id ?? subclass.class_id, subclass);
  }

  // Nested subclasses must be references to the same records, not copies.
  for (const classData of classes) {
    for (const subclass of classData.subclasses || []) {
      assert.equal(
        subclassesById.get(subclass.id),
        subclass,
        `${classData.id}: подкласс ${subclass.id} не скомпилирован из subclasses.js`
      );
      assert.equal(
        subclass.class_id,
        classData.id,
        `${classData.id}: подкласс ${subclass.id} ссылается на другой класс`
      );
    }
  }

  assert.equal(
    subclassesById.size,
    subclasses.length,
    'в subclasses.js повторяются id подклассов'
  );

  // These subclasses reference external classes that do not have a class page yet.
  // Their levels are still checked against the standard 1-20 progression above.
  assert.deepEqual(
    [...missingClassData].sort(),
    [
      'class-artificer',
      'class-barbarian',
      'class-bard',
      'class-cleric',
      'class-druid',
      'class-fighter',
      'class-monk',
      'class-paladin',
      'class-ranger',
      'class-rogue',
      'class-sorcerer',
      'class-warlock',
      'class-wizard',
    ]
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
