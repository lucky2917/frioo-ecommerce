import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { notify } from '../lib/feedbackStore';
import SEO from '../components/SEO';
import FetchError from '../components/FetchError';
import ProductCard from '../components/shop/ProductCard';
import HomeHero from '../components/home/HomeHero';
import CategoryRail from '../components/home/CategoryRail';
import ProductRail from '../components/home/ProductRail';
import NutritionPanel from '../components/home/NutritionPanel';
import StoryBand from '../components/home/StoryBand';
import ClosingBand from '../components/home/ClosingBand';
import { useProducts } from '../hooks/useProducts';
import { prefetchHandlers } from '../hooks/usePrefetchRoute';
import { loadShop } from '../lib/routeLoaders';
import { useCart } from '../context/cart-context';
import { PRODUCT_CATEGORIES } from '../config/constants';

const homeSchema = {
  "@context": "https://schema.org",
  "@type": "Store",
  "name": "Frioo — Fresh Fruits & Juices in Vizag",
  "description": "Best fresh fruits, pure juices, fruit milkshakes, and healthy salads delivered in Visakhapatnam (Vizag). 100% natural, farm-fresh, no preservatives.",
  "url": "https://frioo.in",
  "telephone": "+91-9347043329",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Railway Quarters, Allipuram",
    "addressLocality": "Visakhapatnam",
    "addressRegion": "Andhra Pradesh",
    "postalCode": "530004",
    "addressCountry": "IN"
  },
  "geo": { "@type": "GeoCoordinates", "latitude": 17.721086639920603, "longitude": 83.29694119604164 }
};

const PRODUCT_TABS = PRODUCT_CATEGORIES.filter(c => c.dbValue !== null).slice(0, 3);

const COUPON_CODE = 'FRESH10';

const FRUIT_CATEGORY = PRODUCT_CATEGORIES.find(c => c.slug === 'fruits').dbValue;

const shuffle = (items) => {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
};

export default function Home() {
  const { products, loading, error: productsError, refetch: loadProducts } = useProducts();
  const { addToCart } = useCart();
  const [couponCopied, setCouponCopied] = useState(false);
  const [activeProductTab, setActiveProductTab] = useState(PRODUCT_TABS[0].slug);

  const dealProducts = useMemo(() => products.filter(p => p.featured === true).slice(0, 10), [products]);

  const fruitPicks = useMemo(() => {
    const fruits = products.filter(p => p.category === FRUIT_CATEGORY);
    return shuffle(fruits).slice(0, 10);
  }, [products]);

  const tabGroups = useMemo(() => {
    return PRODUCT_TABS.reduce((acc, tab) => {
      acc[tab.slug] = products.filter(p => p.category === tab.dbValue).slice(0, 8);
      return acc;
    }, {});
  }, [products]);

  const activeTabProducts = tabGroups[activeProductTab] ?? [];

  const copyResetTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(copyResetTimerRef.current), []);

  const copyCoupon = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(COUPON_CODE);
      setCouponCopied(true);
      clearTimeout(copyResetTimerRef.current);
      copyResetTimerRef.current = setTimeout(() => setCouponCopied(false), 2000);
    } catch {
      notify.info(`Copy this code to use it: ${COUPON_CODE}`);
    }
  }, []);

  const isLoadingProducts = loading && products.length === 0;
  const isEmpty = !loading && !productsError && products.length === 0;

  return (
    <div className="home-page">
      <SEO
        title="Fresh Fruits, Juices & Salads Delivered in Vizag"
        description="Order the best fresh fruits, pure juices, fruit milkshakes & healthy salads in Visakhapatnam (Vizag). 100% natural, no preservatives. Farm-fresh delivery daily. Shop Frioo now!"
        canonical="/"
        keywords="fresh fruits vizag, best fruits in vizag, fruit delivery visakhapatnam, fresh juice vizag, buy fruits online vizag, best juice shop vizag, fruit milkshake vizag, healthy salad vizag"
        structuredData={homeSchema}
      />

      <h1 className="seo-h1">Frioo — Best Fresh Fruits, Juices & Salads Delivery in Vizag, Visakhapatnam</h1>

      <HomeHero couponCode={COUPON_CODE} />

      <CategoryRail />

      <ProductRail
        title="Today's deals"
        description="Lower prices on selected items, while stock lasts."
        products={dealProducts}
        onAdd={addToCart}
        loading={isLoadingProducts}
        viewAllTo="/shop?category=deals"
      />

      <StoryBand />

      {fruitPicks.length > 0 && (
        <ProductRail
          title="Fresh fruit from today's market"
          description="A changing selection from what came in this morning."
          products={fruitPicks}
          onAdd={addToCart}
          loading={false}
          viewAllTo="/shop?category=fruits"
        />
      )}

      <NutritionPanel products={products} />

      <section className="fr-sec fr-sec-tight fr-offer" aria-labelledby="fr-offer-title">
        <div className="fr-wrap">
          <div className="fr-offer-panel">
            <div className="fr-offer-text">
              <h2 className="fr-offer-title" id="fr-offer-title">10% off your first order</h2>
              <p className="fr-offer-body">No minimum order value. Use the code at checkout.</p>
            </div>
            <div className="fr-offer-action">
              <div className="fr-offer-code">
                <span className="fr-offer-code-text">{COUPON_CODE}</span>
                <button className="fr-offer-copy" onClick={copyCoupon}>{couponCopied ? 'Copied' : 'Copy code'}</button>
              </div>
              <Link to="/shop" className="fr-offer-link" {...prefetchHandlers(loadShop)}>Start shopping</Link>
            </div>
          </div>
        </div>
      </section>

      {productsError && products.length === 0 && (
        <section className="fr-sec fr-sec-tight">
          <div className="fr-wrap">
            <FetchError message="We couldn't load our fresh picks right now. Please try again." onRetry={loadProducts} />
          </div>
        </section>
      )}

      {isEmpty && (
        <section className="fr-sec fr-sec-tight">
          <div className="fr-wrap">
            <div className="home-empty">
              <p className="home-empty-title">We could not load our products</p>
              <p className="home-empty-sub">Check your connection and try again.</p>
              <Link to="/shop" className="fr-offer-link">Browse the shop</Link>
            </div>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="fr-sec fr-browse" aria-label="Browse by category">
          <div className="fr-wrap">
            <header className="fr-sec-head">
              <h2 className="fr-sec-title">Browse the full range</h2>
              <Link to="/shop" className="fr-sec-link" {...prefetchHandlers(loadShop)}>See all</Link>
            </header>
            <div className="fr-tabs" role="tablist">
              {PRODUCT_TABS.map((tab) => (
                <button
                  key={tab.slug}
                  role="tab"
                  aria-selected={activeProductTab === tab.slug}
                  className={`fr-tab${activeProductTab === tab.slug ? ' fr-tab-on' : ''}`}
                  onClick={() => setActiveProductTab(tab.slug)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="fr-browse-grid" role="tabpanel">
              {activeTabProducts.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={addToCart} />
              ))}
            </div>
          </div>
        </section>
      )}

      <ClosingBand />

      <style>{`
        .home-page { position: relative; }

        .fr-offer-panel { display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s6); flex-wrap: wrap; padding: var(--fr-s7) var(--fr-s8); background: var(--fr-mango); color: var(--fr-ink); border-radius: var(--fr-r-surface); }
        .fr-offer-title { font-family: var(--fr-font-display); font-size: clamp(1.75rem, 1.2rem + 2.2vw, 2.5rem); font-weight: 800; line-height: 1.02; letter-spacing: -0.035em; margin: 0 0 var(--fr-s2); }
        .fr-offer-body { font-family: var(--fr-font-sans); font-size: 1rem; line-height: 1.5; margin: 0; color: rgba(16, 42, 30, 0.82); }
        .fr-offer-action { display: flex; align-items: center; gap: var(--fr-s5); flex-wrap: wrap; }
        .fr-offer-code { display: flex; align-items: stretch; border-radius: var(--fr-r-control); overflow: hidden; background: var(--fr-surface); box-shadow: 0 8px 20px -14px rgba(122, 78, 0, 0.7); }
        .fr-offer-code-text { display: flex; align-items: center; padding: 0 var(--fr-s5); font-family: var(--fr-font-display); font-size: 1.125rem; font-weight: 800; letter-spacing: 0.04em; color: var(--fr-ink); border: 2px dashed var(--fr-mango-press); border-right: none; border-radius: var(--fr-r-control) 0 0 var(--fr-r-control); }
        .fr-offer-copy { border: none; background: var(--fr-ink); color: #FFFFFF; font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); min-height: 52px; padding: 0 var(--fr-s5); cursor: pointer; transition: background var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-offer-copy:hover { background: var(--fr-leaf-press); }
        .fr-offer-copy:focus-visible { outline: 3px solid var(--fr-ink); outline-offset: 2px; }
        .fr-offer-link { font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); color: var(--fr-ink); text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 2px; }
        .fr-offer-link:focus-visible { outline: 2px solid var(--fr-ink); outline-offset: 3px; border-radius: 4px; }

        .fr-tabs { display: flex; gap: var(--fr-s2); margin-bottom: var(--fr-s5); overflow-x: auto; scrollbar-width: none; }
        .fr-tabs::-webkit-scrollbar { display: none; }
        .fr-tab { flex-shrink: 0; min-height: 44px; padding: 0 var(--fr-s4); background: var(--fr-surface); border: 1px solid var(--fr-line-strong); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-medium); color: var(--fr-text-2); white-space: nowrap; cursor: pointer; transition: color var(--fr-dur-quick) var(--fr-ease-standard), border-color var(--fr-dur-quick) var(--fr-ease-standard), background var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-tab:hover { border-color: var(--fr-brand); color: var(--fr-brand); }
        .fr-tab-on, .fr-tab-on:hover { background: var(--fr-brand); border-color: var(--fr-brand); color: var(--fr-on-brand); }
        .fr-tab:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }

        .fr-browse-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--fr-s5); }

        .home-empty { text-align: center; padding: var(--fr-s9) var(--fr-s5); display: flex; flex-direction: column; align-items: center; gap: var(--fr-s3); }
        .home-empty-title { font-family: var(--fr-font-display); font-size: var(--fr-fs-title); font-weight: var(--fr-fw-bold); line-height: var(--fr-lh-snug); color: var(--fr-text); margin: 0; }
        .home-empty-sub { font-family: var(--fr-font-sans); font-size: var(--fr-fs-body); line-height: var(--fr-lh-normal); color: var(--fr-text-2); margin: 0 0 var(--fr-s3); }
        .home-empty .fr-offer-link { color: var(--fr-brand); }

        @media (max-width: 900px) {
          .fr-offer-panel { padding: var(--fr-s6) var(--fr-s5); }
          .fr-offer-action { width: 100%; }
          .fr-offer-code { flex: 1 1 auto; }
          .fr-offer-code-text { flex: 1; justify-content: center; }
          .fr-browse-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--fr-s3); }
        }
        @media (min-width: 600px) and (max-width: 1199px) {
          .fr-browse-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .fr-tab, .fr-offer-copy { transition: none; }
        }
      `}</style>
    </div>
  );
}
