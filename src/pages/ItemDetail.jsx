import { useNavigate, useParams, Link } from 'react-router-dom';
import styles from './ItemDetail.module.css';
import FavoriteButton from '../components/FavoriteButton';
import Breadcrumbs from '../components/Breadcrumbs';
import { categoryViews } from '../config/categoryViews';
import { useCategoryData } from '../hooks/useCategoryData';

export default function ItemDetail() {
  const params = useParams();
  const category = params.category ?? (params.subclassId ? 'classes' : undefined);
  const { id, subclassId } = params;
  const navigate = useNavigate();
  const { getById, getNeighbours } = useCategoryData(category);
  const item = getById(id);
  const { prev: prevItem, next: nextItem } = getNeighbours(id);

  if (!item) {
    return (
      <div className={styles.notFound}>
        <h2>Объект не найден</h2>
        <Link to={`/category/${category}`}>← Вернуться к списку</Link>
      </div>
    );
  }

  const Detail = categoryViews[category]?.Detail;
  const detailProps = {
    item,
    ...(category === 'classes'
      ? {
          selectedSubclassId: subclassId ?? null,
          onSubclassChange: (nextSubclassId) => {
            navigate(
              nextSubclassId
                ? `/category/classes/${item.id}/${nextSubclassId}`
                : `/category/classes/${item.id}`
            );
          },
        }
      : {}),
  };

  return (
    <div className={styles.page} id="main-content">
      <Breadcrumbs />
      <div className={styles.header}>
        <Link to={`/category/${category}`} className={styles.back}>← К списку</Link>
        <h1>{item.name}</h1>
        <FavoriteButton id={item.id} className={styles.favoriteIcon} />
      </div>
      <div className={styles.content}>
        {Detail ? <Detail key={item.id} {...detailProps} /> : <p>Нет данных для этой категории</p>}
      </div>
      <div className={styles.navigation}>
        {prevItem && (
          <Link to={`/category/${category}/${prevItem.id}`} className={styles.navLink}>
            ← {prevItem.name}
          </Link>
        )}
        {nextItem && (
          <Link to={`/category/${category}/${nextItem.id}`} className={styles.navLink}>
            {nextItem.name} →
          </Link>
        )}
      </div>
    </div>
  );
}