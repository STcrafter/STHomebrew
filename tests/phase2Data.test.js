import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import classes from '../src/data/classes.js';
import subclasses from '../src/data/subclasses.js';
import { featureDictionary, resolveFeature } from '../src/data/features.js';
import { progressions } from '../src/data/progression.js';
import { spellLists } from '../src/data/spellLists.js';
import { constructorSchemas } from '../src/config/constructorSchemas.js';

const dancer = classes.find((classData) => classData.id === 'class-dancer');
const allFeatures = [
  ...(dancer?.features || []),
  ...subclasses.flatMap((subclass) => subclass.features || []),
];

test('class and subclass provenance is optional but Dancer is attributed', () => {
  assert.equal(dancer.source, 'Complete Dancer (2024)');
  assert.equal(dancer.author, 'Mage Hand Press');

  const dancerSubclasses = subclasses.filter((subclass) => subclass.class_id === dancer.id);
  assert.equal(dancerSubclasses.length, 15);
  for (const subclass of dancerSubclasses) {
    assert.equal(subclass.source, dancer.source);
    assert.equal(subclass.author, dancer.author);
  }

  for (const subclass of subclasses.filter((entry) => entry.class_id !== dancer.id)) {
    assert.ok(!Object.hasOwn(subclass, 'source') || typeof subclass.source === 'string');
    assert.ok(!Object.hasOwn(subclass, 'author') || typeof subclass.author === 'string');
  }
});

test('hit points replace the single hit die with three display lines', () => {
  assert.equal(Object.hasOwn(dancer, 'hit_die'), false);
  assert.deepEqual(Object.keys(dancer.hit_points), ['die', 'first', 'higher']);
  assert.equal(dancer.hit_points.die, 'd8');
  assert.match(dancer.hit_points.first, /8 \+/);
  assert.match(dancer.hit_points.higher, /d8/);
  assert.ok(dancer.hit_points.first !== dancer.hit_points.higher);
});

test('multiclass requirements are reference strings only', () => {
  assert.deepEqual(dancer.multiclass.requirements, ['Dexterity 13', 'Charisma 13']);
  assert.equal(typeof dancer.multiclass.gains, 'string');
  assert.ok(dancer.multiclass.gains.length > 0);
});

test('equipment uses choices plus gold', () => {
  assert.ok(Array.isArray(dancer.equipment.choices));
  assert.ok(dancer.equipment.choices.length > 0);
  for (const choice of dancer.equipment.choices) {
    assert.ok(Array.isArray(choice.a));
    assert.ok(Array.isArray(choice.b));
  }
  assert.equal(dancer.equipment.gold, '2к4 × 10');
});

test('every feature has a stable id and an explicit optional flag', () => {
  const ids = new Set();
  for (const feature of allFeatures) {
    assert.equal(typeof feature.id, 'string', `${feature.name}: missing id`);
    assert.ok(feature.id.length > 0, `${feature.name}: empty id`);
    assert.ok(!ids.has(feature.id), `duplicate feature id: ${feature.id}`);
    ids.add(feature.id);
    assert.equal(typeof feature.optional, 'boolean', `${feature.id}: missing optional flag`);
  }
});

test('every feature ref resolves in the shared dictionary', () => {
  const referenced = allFeatures.filter((feature) => feature.ref);
  assert.ok(referenced.length > 0, 'в данных нет ни одной ссылки на общее умение');

  for (const feature of referenced) {
    assert.ok(
      Object.hasOwn(featureDictionary, feature.ref),
      `${feature.id}: неизвестный ref «${feature.ref}»`
    );
    assert.equal(typeof resolveFeature(feature).name, 'string');
  }
});

test('unknown feature refs warn and keep the original entry', () => {
  const feature = { id: 'feature-unknown-ref', ref: 'missing-definition' };
  const originalWarn = console.warn;
  const warnings = [];
  console.warn = (message) => warnings.push(message);
  try {
    assert.equal(resolveFeature(feature), feature);
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /Unknown feature ref: missing-definition/);
});

test('repeated typical features are stored as refs to one dictionary', () => {
  const classRefs = dancer.features.filter((feature) => feature.ref);
  assert.equal(classRefs.filter((feature) => feature.ref === 'ability-score-improvement').length, 4);
  assert.equal(classRefs.filter((feature) => feature.ref === 'subclass-feature').length, 3);

  for (const feature of classRefs) {
    assert.equal(Object.hasOwn(feature, 'description'), false);
    const resolved = resolveFeature(feature);
    assert.equal(resolved.name, featureDictionary[feature.ref].name);
    assert.equal(resolved.description, featureDictionary[feature.ref].description);
  }

  const asiNames = dancer.features
    .filter((feature) => feature.ref === 'ability-score-improvement')
    .map((feature) => resolveFeature(feature).name);
  assert.deepEqual(new Set(asiNames), new Set(['Ability Score Improvement']));
});

test('nested subclasses are compiled from the standalone id-based source', () => {
  const standaloneById = new Map(subclasses.map((subclass) => [subclass.id, subclass]));
  assert.deepEqual(
    dancer.subclasses.map((subclass) => subclass.id),
    dancer.subclass_ids
  );
  for (const subclass of dancer.subclasses) {
    assert.equal(standaloneById.get(subclass.id), subclass);
    assert.equal(subclass.class_id, dancer.id);
  }
});

test('class tables come from a per-class progression CSV rather than hand-written JSON', () => {
  const progressionDir = 'src/data/tables/progression';
  assert.ok(
    !fs.existsSync('src/data/tables/progression.csv'),
    'progression.csv must be split into per-class files'
  );
  assert.ok(fs.existsSync(progressionDir), `${progressionDir} must exist`);

  const files = fs.readdirSync(progressionDir).filter((file) => file.endsWith('.csv'));
  assert.ok(files.length > 0, 'per-class progression directory is empty');

  for (const classData of classes) {
    const file = path.join(progressionDir, `${classData.id}.csv`);
    assert.ok(fs.existsSync(file), `${classData.id}: missing ${file}`);

    const csv = fs.readFileSync(file, 'utf8');
    const lines = csv.trim().split(/\r?\n/);
    assert.equal(lines.length, 21, `${file} must have a header and 20 levels`);
    assert.match(lines[0], /class_id,level,proficiency_bonus/);

    const headers = lines[0].split(',');
    for (const column of classData.columns || []) {
      assert.ok(
        headers.includes(column.key),
        `${file}: header is missing the "${column.key}" column`
      );
    }

    const rows = progressions[classData.id];
    assert.equal(rows.length, 20, `${classData.id}: progression is missing`);
    assert.deepEqual(
      rows.map((row) => row.level),
      Array.from({ length: 20 }, (_, index) => index + 1)
    );
    assert.equal(classData.class_table, rows);
  }

  const source = fs.readFileSync('src/data/classes.js', 'utf8');
  assert.ok(!source.includes('"class_table"'), 'class_table must not be hand-written in classes.js');
});

test('grouped columns are data, not a special-case table', () => {
  const groups = dancer.columns.map((column) => column.group);
  assert.deepEqual(groups, ['Танец', 'Танец']);
});

test('class constructor does not offer hand-written progression', () => {
  const fields = constructorSchemas.classes.fields.map((field) => field.key);
  assert.ok(!fields.includes('class_table'), 'class_table генерируется из CSV, а не заполняется вручную');
});

test('spellcaster classes have generated spell lists', () => {
  const spellcasters = classes.filter((classData) => classData.spellcaster === true);
  assert.ok(spellcasters.some((classData) => classData.id === 'class-healer'));

  for (const classData of spellcasters) {
    assert.ok(
      Object.hasOwn(spellLists, classData.id),
      `spell list for ${classData.id} is missing`
    );
    assert.ok(Array.isArray(spellLists[classData.id]));
  }
});

test('spell list rows match the class spell contract', () => {
  const classIds = new Set(classes.map((classData) => classData.id));

  for (const [classId, entries] of Object.entries(spellLists)) {
    assert.ok(classIds.has(classId), `unknown class id in spellLists: ${classId}`);
    const names = new Set();

    for (const row of entries) {
      assert.equal(typeof row.name, 'string');
      assert.ok(row.name.trim(), `empty spell name in ${classId}`);
      assert.ok(Number.isInteger(row.level) && row.level >= 0 && row.level <= 9);
      assert.equal(typeof row.school, 'string');
      assert.equal(typeof row.components, 'string');
      assert.equal(typeof row.concentration, 'boolean');
      assert.equal(typeof row.ritual, 'boolean');

      const key = row.name.trim().toLowerCase();
      assert.ok(!names.has(key), `duplicate spell in ${classId}: ${row.name}`);
      names.add(key);
    }
  }
});
