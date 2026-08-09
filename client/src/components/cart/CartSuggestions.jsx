import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadProductDetails } from '../../lib/routeLoaders';

const MAX_SUGGESTIONS = 8;

export default function CartSuggestions({ products, cartItems, onAdd, isCategoryUnavailable }) {
  const suggestions = useMemo(() => {
    if (!products?.length || !cartItems?.length) return [];

    const inBag = new Set(cartItems.map((item) => item.id));
    const wanted = new Set(
      products.filter((product) => inBag.has(product.id)).map((product) => product.category).filter(Boolean)
    );

    const eligible = products.filter((product) => {
      if (inBag.has(product.id)) return false;
      if (product.stock === 0) return false;
      if (isCategoryUnavailable?.(product.category)) return false;
      return Boolean(product.images?.[0]);
    });

    const related = eligible.filter((product) => wanted.has(product.category));
    const rest = eligible.filter((product) => !wanted.has(product.category));

    return [...related, ...rest].slice(0, MAX_SUGGESTIONS);
  }, [products, cartItems, isCategoryUnavailable]);

  if (suggestions.length === 0) return null;

  return (
    <section className="cs" aria-label="Suggested additions">
      <header className="cs-head">
        <h2 className="cs-title">Goes well with your bag</h2>
        <p className="cs-sub">Picked from the ranges you are already buying.</p>
      </header>

      <ul className="cs-row">
        {suggestions.map((product) => {
          const price = product.price_cents / 100;
          return (
            <li className="cs-item" key={product.id}>
              <Link
                to={`/product/${product.id}`}
                className="cs-media"
                aria-label={product.title}
                {...prefetchHandlers(loadProductDetails)}
              >
                <img src={product.images[0]} alt="" loading="lazy" decoding="async" />
              </Link>

              <div className="cs-body">
                <Link to={`/product/${product.id}`} className="cs-name" {...prefetchHandlers(loadProductDetails)}>
                  {product.title}
                </Link>
                <span className="cs-price">&#8377;{price.toFixed(0)}</span>
              </div>

              <button
                type="button"
                className="cs-add"
                onClick={() => onAdd(product, 'Standard', price)}
                aria-label={`Add ${product.title} to bag`}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                Add
              </button>
            </li>
          );
        })}
      </ul>

      <style>{`
        .cs { margin: var(--fr-s6) 0 0; }
        .cs-head { margin-bottom: var(--fr-s4); }
        .cs-title { margin: 0; font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-deep); }
        .cs-sub { margin: 6px 0 0; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); line-height: 1.5; color: var(--fr-text-3); }

        .cs-row { list-style: none; margin: 0; padding: 0 0 var(--fr-s2); display: flex; gap: var(--fr-s3); overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
        .cs-row::-webkit-scrollbar { display: none; }
        .cs-item { flex: 0 0 auto; width: 148px; scroll-snap-align: start; display: flex; flex-direction: column; gap: 8px; padding: 8px; background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-card); }
        .cs-media { display: block; aspect-ratio: 4 / 3; border-radius: var(--fr-r-control); overflow: hidden; background: var(--fr-surface-2); }
        .cs-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .cs-body { display: flex; flex-direction: column; gap: 2px; padding: 0 2px; min-width: 0; }
        .cs-name { font-family: var(--fr-font-hero); font-style: italic; font-size: var(--fr-fs-caption); font-weight: 400; line-height: 1.25; color: var(--fr-text); text-decoration: none; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .cs-price { font-family: var(--fr-font-numeric); font-size: var(--fr-fs-caption); font-weight: 500; letter-spacing: -0.004em; color: var(--fr-text-2); font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'lnum' 1; }
        .cs-add { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 34px; background: none; border: 1px solid var(--fr-line-strong); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-medium); line-height: 1; color: var(--fr-text); cursor: pointer; transition: background var(--fr-dur-quick) var(--fr-ease-standard), border-color var(--fr-dur-quick) var(--fr-ease-standard), color var(--fr-dur-quick) var(--fr-ease-standard); }
        .cs-add:hover { background: var(--fr-brand); border-color: var(--fr-brand); color: var(--fr-on-brand); }
        .cs-add:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }

        @media (pointer: coarse) { .cs-add { min-height: 44px; } }
        @media (max-width: 560px) { .cs-item { width: 136px; } }
        @media (prefers-reduced-motion: reduce) { .cs-add { transition: none; } }
      `}</style>
    </section>
  );
}
