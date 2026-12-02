import { Link, useLocation, useParams } from 'react-router-dom';
import { categories } from '../config/categories';
import styles from './Breadcrumbs.module.css';
import { useCategoryData } from '../hooks/useCategoryData';

export default function Breadcrumbs() {
  const location = useLocation();
  const params = useParams();
  const { id, subclassId } = params;
  const category = params.category ?? (subclassId ? 'classes' : undefined);
  const { getById } = useCategoryData(category);
  const pathnames = location.pathname.split('/').filter(x => x);

  // Убираем 'STHomebrew' из пути
  const filtered = pathnames.filter(p => p !== 'STHomebrew');

  if (filtered.length === 0) return null;

  // Строим массив крошек
  const crumbs = [];
  crumbs.push({ label: 'Главная', path: '/' });

  // Если есть категория, добавляем её
  if (category) {
    const categoryLabel = categories[category]?.label || category;
    crumbs.push({ label: categoryLabel, path: `/category/${category}` });
  }

  // Если есть id, добавляем объект. Перед подклассом класс остаётся ссылкой.
  if (id) {
    const object = getById(id);
    const objectName = object?.name ?? id;
    crumbs.push({
      label: objectName,
      path: subclassId ? `/category/${category}/${id}` : null,
    });

    if (subclassId) {
      const subclass = (object?.subclasses || [])
        .find((entry) => String(entry.id ?? entry.name) === String(subclassId));
      crumbs.push({ label: subclass?.name ?? subclassId, path: null });
    }
  }

  return (
    <nav className={styles.breadcrumbs}>
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <span key={index}>
            {index > 0 && <span className={styles.separator}> / </span>}
            {isLast ? (
              <span className={styles.current}>{crumb.label}</span>
            ) : (
              <Link to={crumb.path} className={styles.crumb}>{crumb.label}</Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}