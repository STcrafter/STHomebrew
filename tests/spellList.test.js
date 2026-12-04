import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildClassSpellList,
  filterSpells,
  getSpellFilterOptions,
  isRitual,
  normalizeSpellName,
  sortSpellsByLevelAndName,
} from '../src/utils/spellList.js';

const healer = {
  id: 'class-healer',
  name: 'Целитель',
  spell_classes: ['Целитель'],
};

const homebrewSpell = (overrides = {}) => ({
  id: 'spell-buff',
  name: 'Бафф',
  classes: ['Целитель'],
  level: 0,
  school: 'Воплощение',
  components: 'В, С',
  concentration: false,
  casting_time: '1 действие',
  ...overrides,
});

const externalSpell = (overrides = {}) => ({
  name: 'Лечение ран',
  level: 1,
  school: 'Воплощение',
  components: 'В, С',
  concentration: false,
  ritual: false,
  ...overrides,
});

test('normalizeSpellName trims, collapses whitespace, and lowercases', () => {
  assert.equal(normalizeSpellName('  Лечение   РАН '), 'лечение ран');
  assert.equal(normalizeSpellName(null), '');
});

test('isRitual uses an explicit field before casting_time', () => {
  assert.equal(isRitual({ casting_time: '1 минута или Ритуал' }), true);
  assert.equal(isRitual({ casting_time: '1 действие' }), false);
  assert.equal(isRitual({ casting_time: '1 минута или Ритуал', ritual: false }), false);
  assert.equal(isRitual({ casting_time: '1 действие', ritual: true }), true);
});

test('buildClassSpellList selects homebrew spells by spell_classes and falls back to class name', () => {
  const spells = [
    homebrewSpell(),
    homebrewSpell({ id: 'spell-fireball', name: 'Огненный шар', classes: ['Волшебник'] }),
  ];

  const byList = buildClassSpellList({ classData: healer, spells, externalSpells: [] });
  assert.equal(byList.length, 1);
  assert.equal(byList[0].name, 'Бафф');
  assert.equal(byList[0].spellId, 'spell-buff');

  const byName = buildClassSpellList({
    classData: { id: 'class-x', name: 'Целитель' },
    spells,
    externalSpells: [],
  });
  assert.equal(byName.length, 1);
  assert.equal(byName[0].name, 'Бафф');
});

test('buildClassSpellList links external rows and keeps the homebrew row on duplicate names', () => {
  const visibleCure = homebrewSpell({
    id: 'spell-cure',
    name: 'Лечение ран',
    classes: ['Жрец'],
    level: 1,
  });
  const linked = buildClassSpellList({
    classData: healer,
    spells: [visibleCure],
    externalSpells: [externalSpell()],
  });
  assert.equal(linked[0].spellId, 'spell-cure');

  const unlinked = buildClassSpellList({
    classData: healer,
    spells: [],
    externalSpells: [externalSpell()],
  });
  assert.equal(unlinked[0].spellId, null);

  const duplicate = buildClassSpellList({
    classData: healer,
    spells: [homebrewSpell()],
    externalSpells: [externalSpell({ name: '  бафф ', level: 5, school: 'Иллюзия' })],
  });
  assert.equal(duplicate.length, 1);
  assert.equal(duplicate[0].school, 'Воплощение');
  assert.equal(duplicate[0].level, 0);
  assert.equal(duplicate[0].spellId, 'spell-buff');
});

test('filter options and include/exclude filters use display values', () => {
  const rows = [
    { name: 'Бафф', level: 0, school: 'Воплощение', concentration: false, ritual: false },
    { name: 'Лечение ран', level: 1, school: 'Воплощение', concentration: false, ritual: false },
    { name: 'Регенерирующий оберег', level: 2, school: 'Некромантия', concentration: true, ritual: true },
  ];

  const options = getSpellFilterOptions(rows);
  assert.deepEqual(options.level, ['0', '1', '2']);
  assert.deepEqual(options.school, ['Воплощение', 'Некромантия']);
  assert.deepEqual(options.concentration, ['Да', 'Нет']);
  assert.deepEqual(options.ritual, ['Да', 'Нет']);

  assert.deepEqual(
    filterSpells(rows, { level: { include: ['1'] } }).map((spell) => spell.name),
    ['Лечение ран']
  );
  assert.deepEqual(
    filterSpells(rows, { school: { exclude: ['Воплощение'] } }).map((spell) => spell.name),
    ['Регенерирующий оберег']
  );
  assert.deepEqual(
    filterSpells(rows, { concentration: { include: ['Да'] } }).map((spell) => spell.name),
    ['Регенерирующий оберег']
  );
});

test('sortSpellsByLevelAndName sorts by level then Russian name without mutating input', () => {
  const rows = [
    { name: 'Яблоко', level: 1 },
    { name: 'Абрикос', level: 1 },
    { name: 'Бафф', level: 0 },
  ];

  const sorted = sortSpellsByLevelAndName(rows);
  assert.deepEqual(sorted.map((spell) => spell.name), ['Бафф', 'Абрикос', 'Яблоко']);
  assert.deepEqual(rows.map((spell) => spell.name), ['Яблоко', 'Абрикос', 'Бафф']);
});
