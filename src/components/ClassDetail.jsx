import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './ClassDetail.module.css';
import Markdown from './Markdown';
import ClassSpellsPanel from './ClassSpellsPanel';
import { pluralizeRu } from '../utils/helpers';
import { resolveFeatures } from '../data/features.js';

const columnLabels = {
  level: 'Уровень',
  proficiency_bonus: 'Бонус мастерства',
};

const tabOrder = ['class', 'spells'];

const slugify = (value) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

const getFeatureAnchorId = (feature, classId, subclass) => {
  if (feature?.id) return String(feature.id);
  const parts = [
    classId,
    subclass ? (subclass.id ?? slugify(subclass.name)) : null,
    feature?.level,
    slugify(feature?.name) || 'feature',
  ];
  return parts.filter((part) => part !== null && part !== undefined && part !== '').join('-');
};

export default function ClassDetail({ classData, selectedSubclassId, onSubclassChange }) {
  const [internalSubclass, setInternalSubclass] = useState(null);
  const isSubclassControlled = selectedSubclassId !== undefined;
  const selectedSubclass = isSubclassControlled ? selectedSubclassId : internalSubclass;
  const scrollTimer = useRef(null);
  useEffect(() => () => clearTimeout(scrollTimer.current), []);
  const [openSections, setOpenSections] = useState({
    features: true,
    proficiencies: false,
    equipment: false,
  });
  const [activeTab, setActiveTab] = useState('class');

  const features = useMemo(
    () => resolveFeatures(classData?.features),
    [classData]
  );
  const subclasses = useMemo(
    () => (Array.isArray(classData?.subclasses) ? classData.subclasses : []),
    [classData]
  );
  const classTable = Array.isArray(classData?.class_table) ? classData.class_table : [];
  const tables = Array.isArray(classData?.tables) ? classData.tables : [];
  const classColumns = useMemo(
    () => (Array.isArray(classData?.columns) ? classData.columns : []),
    [classData]
  );

  const displayFeatures = useMemo(() => {
    const usedAnchorIds = new Set();
    const withAnchor = (feature, isSubclass, subclass = null) => {
      const baseId = getFeatureAnchorId(feature, classData?.id, subclass);
      let anchorId = baseId;
      let suffix = 2;
      while (usedAnchorIds.has(anchorId)) {
        anchorId = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedAnchorIds.add(anchorId);
      return {
        ...feature,
        isSubclass,
        anchorId,
        subclassName: subclass?.name ?? null,
        subclassSource: subclass?.source ?? null,
      };
    };

    const baseFeatures = features.map(f => withAnchor(f, false));
    if (!selectedSubclass) {
      return baseFeatures;
    }
    const subclass = subclasses.find(s => String(s.id ?? s.name) === String(selectedSubclass));
    if (!subclass) return baseFeatures;
    // The generic subclass-feature placeholder is replaced by the chosen subclass's own features.
    const visibleBase = baseFeatures.filter(f => f.ref !== 'subclass-feature');
    const subclassFeatures = resolveFeatures(subclass.features)
      .map(f => withAnchor(f, true, subclass));
    return [...visibleBase, ...subclassFeatures].sort((a, b) => (a.level || 0) - (b.level || 0));
  }, [features, subclasses, selectedSubclass, classData?.id]);

  if (!classData) return <div>Данные класса не найдены</div>;

  const showTabs = classData.spellcaster === true;

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleFeatureClick = (level, anchorId = null) => {
    if (!openSections.features) {
      setOpenSections(prev => ({ ...prev, features: true }));
    }
    const levelKey = `level_${level}`;
    setOpenSections(prev => ({ ...prev, [levelKey]: true }));
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      const target = anchorId ? document.getElementById(anchorId) : null;
      const el = target || document.getElementById(`level-${level}`);
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (el) {
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }, 150);
  };

  const selectSubclass = (value) => {
    const next = value || null;
    if (isSubclassControlled) onSubclassChange?.(next);
    else setInternalSubclass(next);
  };

  const handleTabKeyDown = (event) => {
    const currentIndex = tabOrder.indexOf(activeTab);
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabOrder.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabOrder.length) % tabOrder.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabOrder.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = tabOrder[nextIndex];
    setActiveTab(nextTab);
    document.getElementById(`class-tab-${nextTab}`)?.focus();
  };

  const getFeaturesForLevel = (level) => {
    return displayFeatures.filter(f => Number(f.level) === Number(level));
  };

  const groupFeaturesByLevel = () => {
    const groups = {};
    displayFeatures.forEach(f => {
      const level = f.level || 0;
      if (!groups[level]) groups[level] = [];
      groups[level].push(f);
    });
    return Object.keys(groups).sort((a, b) => Number(a) - Number(b));
  };

  const getFeatureLabel = (feature) =>
    `${feature.name || 'Без названия'}${feature.optional ? ' (опционально)' : ''}`;

  const getFeatureName = (feature) => {
    const base = getFeatureLabel(feature);
    if (!feature.isSubclass) return base;
    const subclassLabel = feature.subclassName
      ? ` — умение подкласса ${feature.subclassName}`
      : ' — умение подкласса';
    const source = feature.source || feature.subclassSource;
    return `${base}${subclassLabel}${source ? ` (${source})` : ''}`;
  };

  const renderFeatures = () => {
    const levels = groupFeaturesByLevel();
    if (levels.length === 0) {
      return <p className={styles.emptyMessage}>Нет способностей для отображения</p>;
    }
    return (
      <div className={styles.featuresContainer}>
        <h3>Способности</h3>
        {levels.map(level => {
          const levelFeatures = displayFeatures.filter(f => Number(f.level) === Number(level));
          const sectionKey = `level_${level}`;
          const isLevelOpen = openSections[sectionKey] !== false;
          return (
            <div key={level} id={`level-${level}`} className={styles.levelGroup}>
              <button
                type="button"
                className={styles.levelHeader}
                aria-expanded={isLevelOpen}
                aria-controls={`level-${level}-content`}
                onClick={() => toggleSection(sectionKey)}
              >
                <span>{level} {pluralizeRu(level, ['уровень', 'уровня', 'уровней'])}</span>
                <span aria-hidden="true">{isLevelOpen ? '−' : '+'}</span>
              </button>
              {isLevelOpen && (
                <div id={`level-${level}-content`} className={styles.levelContent}>
                  {levelFeatures.map((feature) => (
                    <div
                      key={feature.anchorId}
                      id={feature.anchorId}
                      className={`${styles.featureItem} ${feature.isSubclass ? styles.subclassFeature : ''}`}
                    >
                      <div className={styles.featureName}>{getFeatureName(feature)}</div>
                      <div className={styles.featureDescription}>
                        <Markdown content={feature.description} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const getTableRow = (level) => {
    return classTable.find(row => Number(row.level) === Number(level));
  };

  const getColumnLabel = (key) => {
    if (columnLabels[key]) return columnLabels[key];
    const column = classColumns.find((entry) => entry && entry.key === key);
    return column?.label || key;
  };

  const getColumnGroup = (key) => {
    const column = classColumns.find((entry) => entry && entry.key === key);
    return column?.group || null;
  };

  const extraColumns = () => {
    const keys = new Set();
    if (classTable.some((row) => row && Object.hasOwn(row, 'proficiency_bonus'))) {
      keys.add('proficiency_bonus');
    }
    classColumns.forEach((column) => {
      if (column?.key && column.key !== 'level') keys.add(column.key);
    });
    classTable.forEach((row) => {
      if (!row || typeof row !== 'object') return;
      Object.keys(row).forEach((key) => {
        if (key !== 'level') keys.add(key);
      });
    });
    return [...keys];
  };

  const renderTableHead = (extraCols) => {
    const hasGroups = extraCols.some((col) => getColumnGroup(col));
    if (!hasGroups) {
      return (
        <thead>
          <tr>
            <th>Уровень</th>
            <th>Особенности</th>
            {extraCols.map(col => (
              <th key={col}>{getColumnLabel(col)}</th>
            ))}
          </tr>
        </thead>
      );
    }

    const groups = [];
    extraCols.forEach((col) => {
      const group = getColumnGroup(col);
      const last = groups[groups.length - 1];
      if (group && last && last.group === group) {
        last.columns.push(col);
      } else {
        groups.push({ group, columns: [col] });
      }
    });

    return (
      <thead>
        <tr>
          <th rowSpan={2}>Уровень</th>
          <th rowSpan={2}>Особенности</th>
          {groups.map((entry, index) => (
            entry.group
              ? <th key={`group-${index}`} colSpan={entry.columns.length} scope="colgroup">{entry.group}</th>
              : entry.columns.map((col) => (
                <th key={col} rowSpan={2} scope="col">{getColumnLabel(col)}</th>
              ))
          ))}
        </tr>
        <tr>
          {groups.flatMap((entry) => (
            entry.group
              ? entry.columns.map((col) => (
                <th key={col} scope="col">{getColumnLabel(col)}</th>
              ))
              : []
          ))}
        </tr>
      </thead>
    );
  };

  const renderStandardTable = () => {
    const levels = Array.from({ length: 20 }, (_, i) => i + 1);
    const extraCols = extraColumns();
    return (
      <table key={selectedSubclass || 'base'}>
        {renderTableHead(extraCols)}
        <tbody>
          {levels.map(level => {
            const features = getFeaturesForLevel(level);
            const rowData = getTableRow(level);
            return (
              <tr key={level} className={styles.tableRowClickable}>
                <td>
                  <button
                    type="button"
                    className={styles.levelLink}
                    aria-label={`Показать особенности ${level} уровня`}
                    onClick={() => handleFeatureClick(level)}
                  >
                    {level}
                  </button>
                </td>
                <td>
                  {features.length > 0 ? (
                    features.map((f, idx) => (
                      <span key={f.anchorId} className={f.isSubclass ? styles.subclassFeatureInTable : ''}>
                        <a
                          href={`#${f.anchorId}`}
                          className={styles.featureLink}
                          onClick={(event) => {
                            event.preventDefault();
                            handleFeatureClick(f.level, f.anchorId);
                          }}
                        >
                          {getFeatureLabel(f)}
                        </a>
                        {idx < features.length - 1 ? ', ' : ''}
                      </span>
                    ))
                  ) : (
                    '—'
                  )}
                </td>
                {extraCols.map(col => (
                  <td key={col}>{rowData ? rowData[col] : '—'}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  const renderCustomTables = () => {
    if (tables.length === 0) return null;
    return tables.map((table, index) => (
      <div key={index} className={styles.customTable}>
        <h4>{table.title || `Таблица ${index + 1}`}</h4>
        <div
          className={styles.tableScroll}
          role="region"
          aria-label={table.title || `Таблица ${index + 1}`}
          tabIndex={0}
        >
          <table>
            <thead>
              <tr>
                {table.headers.map((header, i) => (
                  <th key={i}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    ));
  };

  const renderProficiencies = () => {
    const prof = classData.proficiencies || {};
    if (Object.keys(prof).length === 0) {
      return <p className={styles.emptyMessage}>Нет данных о владениях</p>;
    }
    return (
      <>
        {prof.armor && Array.isArray(prof.armor) && (
          <div><strong>Доспехи:</strong> {prof.armor.join(', ')}</div>
        )}
        {prof.weapons && Array.isArray(prof.weapons) && (
          <div><strong>Оружие:</strong> {prof.weapons.join(', ')}</div>
        )}
        {prof.tools && Array.isArray(prof.tools) && (
          <div><strong>Инструменты:</strong> {prof.tools.join(', ')}</div>
        )}
        {prof.saving_throws && Array.isArray(prof.saving_throws) && (
          <div><strong>Спасброски:</strong> {prof.saving_throws.join(', ')}</div>
        )}
        {prof.skills && (
          <div>
            <strong>Навыки:</strong>
            {prof.skills.choices
              ? ` выберите ${prof.skills.choices} из: ${prof.skills.options?.join(', ') || ''}`
              : (Array.isArray(prof.skills) ? prof.skills.join(', ') : '—')
            }
          </div>
        )}
      </>
    );
  };

  const formatEquipmentList = (value) =>
    Array.isArray(value) ? value.join(', ') : value;

  const renderEquipment = () => {
    const equipment = classData.equipment;
    if (typeof equipment === 'string') {
      return <p>{equipment}</p>;
    }
    const choices = Array.isArray(equipment?.choices) ? equipment.choices : [];
    return (
      <div className={styles.equipmentChoices}>
        {choices.map((choice, index) => (
          <div key={index} className={styles.equipmentChoice}>
            {choice.label && <p>{choice.label}</p>}
            {choice.a != null && (
              <p><strong>А)</strong> {formatEquipmentList(choice.a)}</p>
            )}
            {choice.b != null && (
              <p><strong>Б)</strong> {formatEquipmentList(choice.b)}</p>
            )}
          </div>
        ))}
        {equipment?.gold && (
          <p className={styles.equipmentGold}><strong>Золото:</strong> {equipment.gold}</p>
        )}
      </div>
    );
  };

  const classContent = (
    <>
      {classData.image && (
        <div className={styles.imageWrapper}>
          <img
            src={classData.image}
            alt={classData.name || 'Класс'}
            className={styles.classImage}
            width="600"
            height="400"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
      )}
      <div className={styles.classDescription}>
        <Markdown content={classData.description} />
      </div>

      <div className={styles.classStats}>
        <div><strong>Основная характеристика:</strong> {classData.primary_ability || '—'}</div>
        <div><strong>Спасброски:</strong> {Array.isArray(classData.saving_throws) ? classData.saving_throws.join(', ') : '—'}</div>
        {classData.hit_points ? (
          <>
            <div><strong>Кость хитов:</strong> {classData.hit_points.die || '—'}</div>
            <div><strong>Хиты на 1-м уровне:</strong> {classData.hit_points.first || '—'}</div>
            <div><strong>Хиты на следующих уровнях:</strong> {classData.hit_points.higher || '—'}</div>
          </>
        ) : (
          <div><strong>Кость хитов:</strong> {classData.hit_die || '—'}</div>
        )}
        {classData.multiclass && (
          <div>
            <strong>Мультикласс:</strong>
            {Array.isArray(classData.multiclass.requirements) && classData.multiclass.requirements.length > 0
              ? ` требования ${classData.multiclass.requirements.join(', ')}`
              : ''}
            {classData.multiclass.gains ? `; владения: ${classData.multiclass.gains}` : ''}
          </div>
        )}
        {classData.source && <div><strong>Источник:</strong> {classData.source}</div>}
        {classData.author && <div><strong>Автор:</strong> {classData.author}</div>}
      </div>

      {!showTabs && Array.isArray(classData.spell_classes) && classData.spell_classes.length > 0 && (
        <div className={styles.spellListLink}>
          <Link
            to={`/category/spells?${new URLSearchParams(
              classData.spell_classes.map((name) => ['classes', name])
            ).toString()}`}
          >
            Список заклинаний
          </Link>
        </div>
      )}

      {subclasses.length > 0 && (
        <div className={styles.subclassSelector}>
          <label htmlFor="subclass-select">Подкласс:</label>
          <select
            id="subclass-select"
            value={selectedSubclass || ''}
            onChange={(e) => selectSubclass(e.target.value)}
          >
            <option value="">Без подкласса</option>
            {subclasses.map((sub) => (
              <option key={sub.id ?? sub.name} value={sub.id ?? sub.name}>{sub.name}</option>
            ))}
          </select>
          {selectedSubclass && (() => {
            const subclass = subclasses.find((s) => String(s.id ?? s.name) === selectedSubclass);
            if (!subclass) return null;
            return (
              <div className={styles.subclassDescription}>
                {(subclass.source || subclass.author) && (
                  <p className={styles.subclassSource}>
                    {[subclass.source, subclass.author].filter(Boolean).join(' · ')}
                  </p>
                )}
                <Markdown content={subclass.description || 'Описание подкласса отсутствует'} />
                <Link
                  to={`/category/subclasses/${subclass.id ?? subclass.name}`}
                  className={styles.subclassPageLink}
                >
                  Открыть страницу подкласса
                </Link>
              </div>
            );
          })()}
        </div>
      )}

      <div className={styles.classTable}>
        <h3>Таблица классов</h3>
        <div
          className={styles.tableScroll}
          role="region"
          aria-label="Таблица классов"
          tabIndex={0}
        >
          {renderStandardTable()}
        </div>
      </div>

      {tables.length > 0 && (
        <div className={styles.customTables}>
          <h3>Дополнительные таблицы</h3>
          {renderCustomTables()}
        </div>
      )}

      {/* Миньоны (прислужники) */}
      {Array.isArray(classData.minions) && classData.minions.length > 0 && (
        <div className={styles.minionsSection}>
          <h3>Прислужники</h3>
          <div className={styles.minionsGrid}>
            {classData.minions.map((minion, index) => (
              <div key={index} className={styles.minionCard}>
                {minion.image && (
                  <img src={minion.image} alt={minion.name} className={styles.minionImage} width="300" height="200" loading="lazy" />
                )}
                <div className={styles.minionContent}>
                  <h4>{minion.name}</h4>
                  <p>{minion.description}</p>
                  {minion.statblock_id ? (
                    <Link to={`/category/monsters/${minion.statblock_id}`} className={styles.minionLink}>
                      → Открыть статблок
                    </Link>
                  ) : (
                    <span className={styles.minionNoLink}>Статблок не задан</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <button
          type="button"
          className={styles.sectionHeader}
          aria-expanded={Boolean(openSections.proficiencies)}
          aria-controls="class-proficiencies"
          onClick={() => toggleSection('proficiencies')}
        >
          <span className={styles.sectionTitle}>Владения</span>
          <span aria-hidden="true">{openSections.proficiencies ? '−' : '+'}</span>
        </button>
        {openSections.proficiencies && (
          <div id="class-proficiencies" className={styles.sectionContent}>
            {renderProficiencies()}
          </div>
        )}
      </div>

      {classData.equipment && (
        <div className={styles.section}>
          <button
            type="button"
            className={styles.sectionHeader}
            aria-expanded={Boolean(openSections.equipment)}
            aria-controls="class-equipment"
            onClick={() => toggleSection('equipment')}
          >
            <span className={styles.sectionTitle}>Снаряжение</span>
            <span aria-hidden="true">{openSections.equipment ? '−' : '+'}</span>
          </button>
          {openSections.equipment && (
            <div id="class-equipment" className={styles.sectionContent}>
              {renderEquipment()}
            </div>
          )}
        </div>
      )}

      <div className={styles.section}>
        <button
          type="button"
          className={styles.sectionHeader}
          aria-expanded={Boolean(openSections.features)}
          aria-controls="class-features"
          onClick={() => toggleSection('features')}
        >
          <span className={styles.sectionTitle}>Способности</span>
          <span aria-hidden="true">{openSections.features ? '−' : '+'}</span>
        </button>
        {openSections.features && (
          <div id="class-features" className={styles.sectionContent}>
            {renderFeatures()}
          </div>
        )}
      </div>
    </>
  );

  if (!showTabs) {
    return <div className={styles.classPage}>{classContent}</div>;
  }

  return (
    <div className={styles.classPage}>
      <div className={styles.tabBar} role="tablist" aria-label="Разделы класса">
        <button
          type="button"
          role="tab"
          id="class-tab-class"
          aria-controls="class-panel-class"
          aria-selected={activeTab === 'class'}
          tabIndex={activeTab === 'class' ? 0 : -1}
          className={`${styles.tabButton} ${activeTab === 'class' ? styles.tabButtonActive : ''}`}
          onClick={() => setActiveTab('class')}
          onKeyDown={handleTabKeyDown}
        >
          Класс
        </button>
        <button
          type="button"
          role="tab"
          id="class-tab-spells"
          aria-controls="class-panel-spells"
          aria-selected={activeTab === 'spells'}
          tabIndex={activeTab === 'spells' ? 0 : -1}
          className={`${styles.tabButton} ${activeTab === 'spells' ? styles.tabButtonActive : ''}`}
          onClick={() => setActiveTab('spells')}
          onKeyDown={handleTabKeyDown}
        >
          Заклинания
        </button>
      </div>
      <div
        role="tabpanel"
        id="class-panel-class"
        aria-labelledby="class-tab-class"
        className={styles.tabPanel}
        hidden={activeTab !== 'class'}
      >
        {classContent}
      </div>
      <div
        role="tabpanel"
        id="class-panel-spells"
        aria-labelledby="class-tab-spells"
        className={styles.tabPanel}
        hidden={activeTab !== 'spells'}
      >
        {activeTab === 'spells' && <ClassSpellsPanel classData={classData} />}
      </div>
    </div>
  );
}