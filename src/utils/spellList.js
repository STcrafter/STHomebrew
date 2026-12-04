const booleanOptions = { true: 'Да', false: 'Нет' };

export function normalizeSpellName(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('ru');
}

export function isRitual(spell) {
  if (typeof spell?.ritual === 'boolean') return spell.ritual;
  return typeof spell?.casting_time === 'string' && /ритуал/i.test(spell.casting_time);
}

function classNamesFor(classData) {
  const spellClasses = classData?.spell_classes;
  if (Array.isArray(spellClasses) && spellClasses.length > 0) return spellClasses;
  return classData?.name ? [classData.name] : [];
}

function homebrewRow(spell) {
  return {
    name: spell.name,
    level: Number(spell.level ?? 0),
    school: spell.school ?? '',
    components: spell.components ?? '',
    concentration: spell.concentration === true,
    ritual: isRitual(spell),
    spellId: spell.id ?? null,
  };
}

function externalRow(spell, spellId) {
  return {
    name: spell.name,
    level: Number(spell.level ?? 0),
    school: spell.school ?? '',
    components: spell.components ?? '',
    concentration: spell.concentration === true,
    ritual: spell.ritual === true,
    spellId: spellId ?? null,
  };
}

export function buildClassSpellList({ classData = {}, spells = [], externalSpells = [] } = {}) {
  const classNames = classNamesFor(classData);
  const visibleByName = new Map();
  for (const spell of spells) {
    const key = normalizeSpellName(spell.name);
    if (!visibleByName.has(key)) visibleByName.set(key, spell);
  }

  const addedNames = new Set();
  const rows = [];
  for (const spell of spells) {
    if (!Array.isArray(spell.classes) || !spell.classes.some((name) => classNames.includes(name))) continue;
    const key = normalizeSpellName(spell.name);
    if (addedNames.has(key)) continue;
    addedNames.add(key);
    rows.push(homebrewRow(spell));
  }
  for (const spell of externalSpells) {
    const key = normalizeSpellName(spell.name);
    if (addedNames.has(key)) continue;
    addedNames.add(key);
    rows.push(externalRow(spell, visibleByName.get(key)?.id ?? null));
  }
  return rows;
}

export function getSpellFilterOptions(spells = []) {
  const levels = new Set();
  const schools = new Set();
  const concentration = new Set();
  const ritual = new Set();

  for (const spell of spells) {
    if (spell.level !== undefined && spell.level !== null && spell.level !== '') levels.add(String(spell.level));
    if (spell.school !== undefined && spell.school !== null && spell.school !== '') schools.add(String(spell.school));
    if (typeof spell.concentration === 'boolean') concentration.add(booleanOptions[String(spell.concentration)]);
    if (typeof spell.ritual === 'boolean') ritual.add(booleanOptions[String(spell.ritual)]);
  }

  const options = {};
  if (levels.size > 0) {
    options.level = [...levels].sort((a, b) => {
      const difference = Number(a) - Number(b);
      return Number.isNaN(difference) ? a.localeCompare(b, 'ru') : difference;
    });
  }
  if (schools.size > 0) options.school = [...schools].sort((a, b) => a.localeCompare(b, 'ru'));
  if (concentration.size > 0) options.concentration = [...concentration].sort((a, b) => a.localeCompare(b, 'ru'));
  if (ritual.size > 0) options.ritual = [...ritual].sort((a, b) => a.localeCompare(b, 'ru'));
  return options;
}

export function filterSpells(spells = [], filters = {}) {
  return spells.filter((spell) => Object.entries(filters ?? {}).every(([key, filter]) => {
    if (!filter) return true;
    const { include = [], exclude = [] } = filter;
    if (include.length === 0 && exclude.length === 0) return true;

    const itemValue = spell[key];
    let values = [];
    if (typeof itemValue === 'boolean') values = [booleanOptions[String(itemValue)]];
    else if (Array.isArray(itemValue)) values = itemValue.map(String);
    else if (itemValue !== undefined && itemValue !== null) values = [String(itemValue)];

    if (exclude.some((excluded) => values.includes(excluded))) return false;
    if (include.length > 0 && !include.some((included) => values.includes(included))) return false;
    return true;
  }));
}

export function sortSpellsByLevelAndName(spells = []) {
  return [...spells].sort((a, b) => {
    const levelDifference = Number(a.level ?? 0) - Number(b.level ?? 0);
    if (levelDifference !== 0) return levelDifference;
    const nameDifference = String(a.name ?? '').localeCompare(String(b.name ?? ''), 'ru');
    if (nameDifference !== 0) return nameDifference;
    return String(a.spellId ?? '').localeCompare(String(b.spellId ?? ''), 'ru');
  });
}
