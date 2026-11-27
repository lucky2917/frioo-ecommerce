import { Link } from 'react-router-dom';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadShop } from '../../lib/routeLoaders';

const CATEGORIES = [
  { slug: 'fruits', label: 'Fruits', note: 'Picked by hand each morning', img: 'fruits' },
  { slug: 'juices', label: 'Juices', note: 'Pressed fresh, nothing added', img: 'juices' },
  { slug: 'shakes', label: 'Shakes', note: 'Blended to order', img: 'shakes' },
  { slug: 'salads', label: 'Salads', note: 'Cut the same day', img: 'salads' },
  { slug: 'deals', label: 'Deals', note: 'Lower prices while stock lasts', img: 'deals' }
];

export default function CategoryRail() {
  return (
    <section className="fr-sec fr-sec-tight fr-cats" aria-labelledby="fr-cats-title">
      <div className="fr-wrap">
        <header className="fr-sec-head">
          <h2 className="fr-sec-title" id="fr-cats-title">Shop by category</h2>
          <Link to="/shop" className="fr-sec-link" {...prefetchHandlers(loadShop)}>See all</Link>
        </header>
        <ul className="fr-cats-grid">
          {CATEGORIES.map(({ slug, label, note, img }) => (
            <li key={slug} className={`fr-cat fr-cat--${slug}`}>
              <Link to={`/shop?category=${slug}`} className="fr-cat-link" {...prefetchHandlers(loadShop)}>
                <img
                  src={`/categories/${img}-600.jpg`}
                  srcSet={`/categories/${img}-600.jpg 600w, /categories/${img}-900.jpg 900w`}
                  sizes="(min-width: 901px) 20vw, 50vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="fr-cat-img"
                />
                <span className="fr-cat-text">
                  <span className="fr-cat-label">{label}</span>
                  <span className="fr-cat-note">{note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .fr-cats-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--fr-s4); list-style: none; margin: 0; padding: 0; }
        .fr-cat-link { position: relative; display: block; aspect-ratio: 3 / 4; overflow: hidden; border-radius: var(--fr-r-card); background: var(--fr-surface-2); text-decoration: none; isolation: isolate; }
        .fr-cat-link::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16, 42, 30, 0) 45%, rgba(16, 42, 30, 0.78) 100%); z-index: 0; }
        .fr-cat-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform var(--fr-dur-expressive) var(--fr-ease-settle); }
        .fr-cat-link:hover .fr-cat-img { transform: scale(1.05); }
        .fr-cat-link:focus-visible { outline: 3px solid var(--fr-brand); outline-offset: 3px; }
        .fr-cat-text { position: absolute; left: var(--fr-s4); right: var(--fr-s4); bottom: var(--fr-s4); z-index: 1; display: flex; flex-direction: column; gap: 2px; color: #FFFFFF; }
        .fr-cat-label { font-family: var(--fr-font-display); font-size: 1.5rem; font-weight: 700; letter-spacing: -0.03em; line-height: 1.05; }
        .fr-cat-note { font-family: var(--fr-font-sans); font-size: 0.8125rem; line-height: 1.3; opacity: 0.9; }

        @media (max-width: 900px) {
          .fr-cats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--fr-s3); }
          .fr-cat--deals { grid-column: 1 / -1; }
          .fr-cat--deals .fr-cat-link { aspect-ratio: 2 / 1; }
          .fr-cat-text { left: var(--fr-s3); right: var(--fr-s3); bottom: var(--fr-s3); }
          .fr-cat-label { font-size: 1.25rem; }
          .fr-cat-note { font-size: 0.75rem; }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-cat-img { transition: none; }
        }
      `}</style>
    </section>
  );
}
