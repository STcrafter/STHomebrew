import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FilterPanel from './FilterPanel';
import { loadCategory } from '../data/store.js';
import { pluralizeRu } from '../utils/helpers';
import {
  buildClassSpellList,
  filterSpells,
  getSpellFilterOptions,
  normalizeSpellName,
  sortSpellsByLevelAndName,
} from '../utils/spellList';
import styles from './ClassSpellsPanel.module.css';

export async function loadClassSpells(classData) {
  const [spellStore, listsModule] = await Promise.all([
    loadCategory('spells'),
    import('../data/spellLists.js'),
  ]);

  const externalSpells = listsModule.spellLists?.[classData?.id] ?? [];
  return buildClassSpellList({
    classData,
    spells: spellStore.getVisible(),
    externalSpells,
  });
}

export default function ClassSpellsPanel({ classData, loadSpells = loadClassSpells }) {
  const [status, setStatus] = useState('loading');
  const [spells, setSpells] = useState([]);
  const [filters, setFilters] = useState({});

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setSpells([]);
    setFilters({});

    async function load() {
      try {
        const result = await loadSpells(classData);
        if (cancelled) return;
        setSpells(Array.isArray(result) ? result : []);
        setStatus('ready');
      } catch {
        if (cancelled) return;
        setSpells([]);
        setStatus('error');
      }
    }

    load();
    return () => { cancelled = true; };
  }, [classData, loadSpells]);

  const filterOptions = getSpellFilterOptions(spells);
  const visibleSpells = sortSpellsByLevelAndName(filterSpells(spells, filters));

  const handleFilterChange = (field, selected) => {
    setFilters((previous) => {
      if (selected === null) {
        if (!(field in previous)) return previous;
        const next = { ...previous };
        delete next[field];
        return next;
      }
      return {
        ...previous,
        [field]: {
          include: selected.include ?? [],
          exclude: selected.exclude ?? [],
        },
      };
    });
  };

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h3>Заклинания</h3>
        {status === 'ready' && (
          <span className={styles.count}>
            {visibleSpells.length} {pluralizeRu(visibleSpells.length, ['заклинание', 'заклинания', 'заклинаний'])}
          </span>
        )}
      </div>

      {status === 'loading' && <p className={styles.state}>Загрузка заклинаний…</p>}
      {status === 'error' && (
        <p className={styles.state}>Не удалось загрузить заклинания. Обновите страницу.</p>
      )}
      {status === 'ready' && spells.length === 0 && (
        <p className={styles.state}>Для этого класса пока нет заклинаний</p>
      )}

      {status === 'ready' && spells.length > 0 && (
        <div className={styles.layout}>
          {Object.keys(filterOptions).length > 0 && (
            <div className={styles.filters}>
              <FilterPanel
                options={filterOptions}
                selected={filters}
                onFilterChange={handleFilterChange}
              />
            </div>
          )}

          <div className={styles.list}>
            {visibleSpells.length === 0 ? (
              <p className={styles.state}>Ничего не найдено</p>
            ) : (
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Название</th>
                      <th>Уровень</th>
                      <th>Компоненты</th>
                      <th>Метки</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSpells.map((spell) => (
                      <tr key={normalizeSpellName(spell.name)}>
                        <td>
                          {spell.spellId ? (
                            <Link to={`/category/spells/${spell.spellId}`}>{spell.name}</Link>
                          ) : spell.name}
                        </td>
                        <td>{spell.level === 0 ? 'Заговор' : spell.level}</td>
                        <td>{spell.components}</td>
                        <td>
                          <span className={styles.badges}>
                            {spell.concentration === true && (
                              <span className={styles.badge}>Концентрация</span>
                            )}
                            {spell.ritual === true && (
                              <span className={styles.badge}>Ритуал</span>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
