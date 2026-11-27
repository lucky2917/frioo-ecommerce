import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import DepthCarousel from './DepthCarousel';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadProductDetails, loadShop } from '../../lib/routeLoaders';
import { hasNutritionFacts } from '../../utils/productSignals';
import { getNutritionFacts, getProductBenefits } from '../../utils/productFacts';

const GROUPS = [
  { slug: 'fruits', label: 'Fruits', dbValue: 'Fresh Fruit' },
  { slug: 'juices', label: 'Juices', dbValue: 'Pure Fruit Juice' },
  { slug: 'shakes', label: 'Shakes', dbValue: 'Fruit Milkshake' },
  { slug: 'salads', label: 'Salads', dbValue: 'Salad' }
];

const MAX_ITEMS = 7;

const richness = (product) => {
  const nutrition = product.nutrition ?? {};
  const detailed = Object.keys(nutrition.nutrition_per_100g ?? {}).length > 0 ? 2 : 0;
  const benefits = (nutrition.health_benefits ?? nutrition.benefits ?? []).length > 0 ? 1 : 0;
  const ingredients = (nutrition.ingredients ?? []).length > 0 ? 1 : 0;
  return detailed + benefits + ingredients;
};

export default function NutritionPanel({ products }) {
  const [group, setGroup] = useState(GROUPS[0].slug);
  const [activeIndex, setActiveIndex] = useState(0);

  const available = useMemo(() => {
    const eligible = products.filter((product) => hasNutritionFacts(product) && product.images?.[0]);
    return GROUPS.filter(({ dbValue }) => eligible.some((product) => product.category === dbValue));
  }, [products]);

  const current = available.some(({ slug }) => slug === group) ? group : available[0]?.slug;
  const dbValue = GROUPS.find(({ slug }) => slug === current)?.dbValue;

  const items = useMemo(() => {
    if (!dbValue) return [];
    return products
      .filter((product) => product.category === dbValue && hasNutritionFacts(product) && product.images?.[0])
      .sort((a, b) => richness(b) - richness(a))
      .slice(0, MAX_ITEMS);
  }, [products, dbValue]);

  const slides = useMemo(
    () => items.map((item) => ({ key: item.id, image: item.images[0], alt: item.title })),
    [items]
  );

  const active = items[Math.min(activeIndex, Math.max(items.length - 1, 0))];

  if (!active) return null;

  const { basis, citation, macros } = getNutritionFacts(active);
  const benefits = getProductBenefits(active);
  const ingredients = active.nutrition?.ingredients?.filter(Boolean) ?? [];

  const selectGroup = (slug) => {
    setGroup(slug);
    setActiveIndex(0);
  };

  return (
    <section className="fr-sec fr-sec-tight fr-nutri" aria-labelledby="fr-nutri-title">
      <div className="fr-wrap">
        <div className="fr-nutri-panel">
        <header className="fr-nutri-head">
          <div>
            <h2 className="fr-sec-title" id="fr-nutri-title">What&apos;s inside</h2>
            <p className="fr-sec-sub">Calories, protein and more for what we sell, per 100 g.</p>
          </div>
          <div className="fr-nutri-picker" role="tablist" aria-label="Choose a range">
            {available.map(({ slug, label }) => (
              <button
                key={slug}
                type="button"
                role="tab"
                aria-selected={slug === current}
                className={`fr-nutri-chip${slug === current ? ' fr-nutri-chip-on' : ''}`}
                onClick={() => selectGroup(slug)}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <div className="fr-nutri-stage">
          <DepthCarousel
            key={current}
            items={slides}
            index={activeIndex}
            onChange={setActiveIndex}
            depth={220}
            spread={90}
            tilt={22}
            tiltDirection="right"
            perspective={1400}
            visibleCards={4}
            falloff={0.2}
            blur={6}
            autoplay
            loop
            label={`${dbValue} with nutrition information`}
          />
        </div>

        <div className="fr-nutri-strip">
          <dl className="fr-nutri-macros">
            {macros.map(({ key, label, unit, value }) => (
              <div className="fr-nutri-macro" key={key}>
                <dt>{label}</dt>
                <dd>
                  {value > 0 ? Math.round(value * 10) / 10 : '—'}
                  {value > 0 && <span>{unit}</span>}
                </dd>
              </div>
            ))}
          </dl>

          <Link to={`/product/${active.id}`} className="fr-nutri-link" {...prefetchHandlers(loadProductDetails)}>
            {active.title}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
          </Link>
        </div>

        <p className="fr-nutri-basis">
          {basis}
          {citation && <em>{citation}</em>}
        </p>

        {benefits.length > 0 && (
          <p className="fr-nutri-row">
            <span>Benefits</span>
            {benefits.join(' · ')}
          </p>
        )}

        {ingredients.length > 0 && (
          <p className="fr-nutri-row">
            <span>Ingredients</span>
            {ingredients.join(' · ')}
          </p>
        )}

        <Link
          to={`/shop?category=${current}`}
          className="fr-nutri-more"
          {...prefetchHandlers(loadShop)}
        >
          Shop all {GROUPS.find(({ slug }) => slug === current)?.label.toLowerCase()}
        </Link>
        </div>
      </div>

      <style>{`
        .fr-nutri { background: transparent; }
        .fr-nutri-panel { padding: var(--fr-s8); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-surface); }
        .fr-nutri-head { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: var(--fr-s4); margin-bottom: var(--fr-s5); }

        .fr-nutri-picker { display: flex; gap: var(--fr-s2); min-width: 0; overflow-x: auto; scrollbar-width: none; }
        .fr-nutri-picker::-webkit-scrollbar { display: none; }
        .fr-nutri-chip { flex: 0 0 auto; min-height: 40px; padding: 0 var(--fr-s4); background: var(--fr-surface); border: 1px solid var(--fr-line-strong); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); line-height: 1; color: var(--fr-text-2); cursor: pointer; white-space: nowrap; transition: border-color var(--fr-dur-quick) var(--fr-ease-standard), color var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-nutri-chip:hover { border-color: var(--fr-brand); color: var(--fr-brand); }
        .fr-nutri-chip-on, .fr-nutri-chip-on:hover { background: var(--fr-brand); border-color: var(--fr-brand); color: var(--fr-on-brand); }
        .fr-nutri-chip:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }

        .fr-nutri-stage { position: relative; height: clamp(260px, 30vw, 360px); margin-bottom: var(--fr-s5); }

        .fr-nutri-strip { display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s6); flex-wrap: wrap; padding: var(--fr-s5) 0; border-top: 1px solid var(--fr-line); border-bottom: 1px solid var(--fr-line); }
        .fr-nutri-macros { display: flex; align-items: baseline; gap: clamp(18px, 3.4vw, 48px); margin: 0; min-width: 0; }
        .fr-nutri-macro { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .fr-nutri-macro dt { font-family: var(--fr-font-sans); font-size: 0.8125rem; font-weight: var(--fr-fw-medium); line-height: 1; color: var(--fr-text-3); order: 2; }
        .fr-nutri-macro dd { margin: 0; order: 1; font-family: var(--fr-font-numeric); font-size: 1.5rem; font-weight: 700; line-height: 1.05; letter-spacing: -0.03em; color: var(--fr-text); font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'lnum' 1; white-space: nowrap; }
        .fr-nutri-macro dd span { font-family: var(--fr-font-sans); font-size: 0.75rem; font-weight: var(--fr-fw-medium); letter-spacing: 0; color: var(--fr-text-3); margin-left: 3px; }

        .fr-nutri-link { display: inline-flex; align-items: center; gap: var(--fr-s2); font-family: var(--fr-font-display); font-size: 1.25rem; font-weight: 700; letter-spacing: -0.02em; line-height: 1.2; color: var(--fr-text); text-decoration: none; white-space: nowrap; }
        .fr-nutri-link svg { transition: transform var(--fr-dur-quick) var(--fr-ease-settle); }
        .fr-nutri-link:hover svg { transform: translateX(4px); }
        .fr-nutri-link:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 3px; border-radius: var(--fr-r-control); }

        .fr-nutri-basis { font-family: var(--fr-font-sans); font-size: 0.8125rem; font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-normal); color: var(--fr-text-3); margin: var(--fr-s3) 0 0; }
        .fr-nutri-basis em { font-style: normal; }
        .fr-nutri-basis em::before { content: ' · '; }

        .fr-nutri-row { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--fr-s3); font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-normal); color: var(--fr-text-2); margin: var(--fr-s2) 0 0; }
        .fr-nutri-row span { font-weight: var(--fr-fw-bold); color: var(--fr-text); }

        .fr-nutri-more { display: inline-flex; align-items: center; min-height: 48px; margin-top: var(--fr-s5); padding: 0 var(--fr-s5); background: var(--fr-brand); color: var(--fr-on-brand); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); text-decoration: none; }
        .fr-nutri-more:hover { background: var(--fr-brand-press); }
        .fr-nutri-more:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 3px; border-radius: var(--fr-r-control); }

        @media (prefers-reduced-motion: reduce) {
          .fr-nutri-chip,
          .fr-nutri-link svg { transition: none; }
        }

        @media (pointer: coarse) {
          .fr-nutri-chip { min-height: 44px; }
        }

        @media (max-width: 720px) {
          .fr-nutri-panel { padding: var(--fr-s5) var(--fr-s4); }
          .fr-nutri-more { width: 100%; justify-content: center; }
          .fr-nutri-strip { gap: var(--fr-s5); }
          .fr-nutri-macros { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--fr-s5) var(--fr-s4); width: 100%; }
          .fr-nutri-macro dd { font-size: 1.25rem; }
          .fr-nutri-link { font-size: var(--fr-fs-body); }
        }
      `}</style>
    </section>
  );
}
