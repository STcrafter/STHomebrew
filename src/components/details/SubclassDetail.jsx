import styles from '../../pages/ItemDetail.module.css';
import Markdown from '../Markdown';
import { pluralizeRu } from '../../utils/helpers';
import { resolveFeatures } from '../../data/features.js';

export default function SubclassDetail({ item }) {
  const features = resolveFeatures(item.features);
  return (
    <div className={styles.subclassPage}>
      <div className={styles.subclassDescription}>
        <h2>Описание подкласса</h2>
        {item.subtitle && <p className={styles.subclassSubtitle}>{item.subtitle}</p>}
        {(item.source || item.author) && (
          <p className={styles.subclassSource}>
            {[item.source, item.author].filter(Boolean).join(' · ')}
          </p>
        )}
        <Markdown content={item.description} />
      </div>
      {features.length > 0 && (
        <div className={styles.subclassFeatures}>
          <h2>Особенности</h2>
          {features.map((feature, idx) => (
            <div key={feature.id ?? idx} className={styles.subclassFeature}>
              <h3 className={styles.featureTitle}>
                {feature.name}{feature.optional ? ' (опционально)' : ''}
              </h3>
              <div className={styles.featureLevel}>
                {feature.level} {pluralizeRu(feature.level, ['уровень', 'уровня', 'уровней'])} {item.name}
              </div>
              <hr className={styles.featureDivider} />
              <div className={styles.featureDescription}>
                <Markdown content={feature.description} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
