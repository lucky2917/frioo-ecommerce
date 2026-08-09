import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { notify } from '../lib/feedbackStore';
import SEO from '../components/SEO';
import FetchError from '../components/FetchError';
import ProductCard from '../components/shop/ProductCard';
import ScrollExpandText from '../components/home/ScrollExpandText';
import RotatingText from '../components/home/RotatingText';
import { heroStore } from '../lib/heroStore';
import TextLoop from '../components/home/TextLoop';
import CategoryRail from '../components/home/CategoryRail';
import ProductRail from '../components/home/ProductRail';
import NutritionPanel from '../components/home/NutritionPanel';
import StoryBand from '../components/home/StoryBand';
import MagicBento from '../components/home/MagicBento';
import ClosingBand from '../components/home/ClosingBand';
import SwipeRow from '../components/home/SwipeRow';
import { useProducts } from '../hooks/useProducts';
import { useReveal } from '../hooks/useReveal';
import { prefetchHandlers } from '../hooks/usePrefetchRoute';
import { loadShop } from '../lib/routeLoaders';
import { useCart } from '../context/cart-context';
import {
  PRODUCT_CATEGORIES,
  MAX_DELIVERY_RANGE_KM,
  MAX_TAKEAWAY_RANGE_KM,
  MIN_CART_VALUE
} from '../config/constants';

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

const loopIcon = (paths) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths}
  </svg>
);

const LOOP_PROMISES = [
  {
    label: `Delivery within ${MAX_DELIVERY_RANGE_KM} km`,
    icon: loopIcon(<><path d="M1 3h15v13H1z" /><path d="M16 8h4l3 3v5h-7z" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></>)
  },
  {
    label: `Orders from ₹${MIN_CART_VALUE}`,
    icon: loopIcon(<><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></>)
  },
  {
    label: `Pickup up to ${MAX_TAKEAWAY_RANGE_KM} km`,
    icon: loopIcon(<><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>)
  },
  {
    label: 'Picked each morning',
    icon: loopIcon(<><path d="M17 18a5 5 0 0 0-10 0" /><line x1="12" y1="2" x2="12" y2="9" /><line x1="4.22" y1="10.22" x2="5.64" y2="11.64" /><line x1="1" y1="18" x2="3" y2="18" /><line x1="21" y1="18" x2="23" y2="18" /><line x1="18.36" y1="11.64" x2="19.78" y2="10.22" /><line x1="23" y1="22" x2="1" y2="22" /><polyline points="8 6 12 2 16 6" /></>)
  },
  {
    label: 'Open 8 am to 10 pm',
    icon: loopIcon(<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>)
  }
];

const HERO_IMAGE = '/hero/fruit-1920.jpg';

const HERO_SRCSET = '/hero/fruit-768.jpg 768w, /hero/fruit-1280.jpg 1280w, /hero/fruit-1920.jpg 1920w';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  const [heroAnimated] = useState(() => !prefersReducedMotion());

  const offerRef = useReveal();

  useEffect(() => {
    heroStore.set(false);
    return () => heroStore.set(true);
  }, []);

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

      <ScrollExpandText
        text="FRIOO"
        src={HERO_IMAGE}
        srcSet={HERO_SRCSET}
        sizes="100vw"
        fetchPriority="high"
        alt="Fruit shakes and fresh berries prepared at the Frioo kitchen"
        scrollHint="Scroll"
        enabled={heroAnimated}
        onRevealChange={heroStore.set}
        maxScale={20}
        originCharIndex={2}
        veilClearStart={0.86}
        scrollDistance={1.05}
        holdDistance={0.3}
        overlayScrim={1}
      >
        <p className="fr-open-eyebrow">Fresh daily</p>
        <h2 className="fr-open-title">
          <RotatingText
            texts={['Handpicked Fruits', 'Cold Pressed Juices', 'Thick Shakes', 'Crisp Salads']}
            mainClassName="fr-rotate"
            splitLevelClassName="fr-rotate-line"
            staggerFrom="last"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-120%' }}
            staggerDuration={0.025}
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
            rotationInterval={2200}
            splitBy="characters"
            auto
            loop
          />
          <span className="fr-open-title-tail">delivered the same day</span>
        </h2>
        <p className="fr-open-body">Sourced fresh each morning and delivered across Visakhapatnam.</p>
        <div className="fr-open-actions">
          <Link to="/shop" className="fr-open-cta" {...prefetchHandlers(loadShop)}>Start picking</Link>
          <Link to="/shop?category=deals" className="fr-open-cta fr-open-cta-ghost" {...prefetchHandlers(loadShop)}>See today&apos;s deals</Link>
        </div>
      </ScrollExpandText>

      <TextLoop
        text={LOOP_PROMISES}
        shape="line"
        speed={90}
        direction="forward"
        separator=""
        curviness={90}
        fontSize={22}
        fontWeight={700}
        letterSpacing={1.5}
        uppercase
        color="#F5F7EC"
        separatorColor="#E6C766"
        ribbon
        ribbonColor="#2F3D1C"
        ribbonWidth={62}
        pauseOnHover
      />

      <CategoryRail />

      <StoryBand />

      <ProductRail
        eyebrow="Offers"
        title="Today's deals"
        description="Selected items at reduced prices, while stocks last."
        products={dealProducts}
        onAdd={addToCart}
        loading={isLoadingProducts}
        viewAllTo="/shop?category=deals"
      />

      <NutritionPanel products={products} />

      {fruitPicks.length > 0 && (
        <ProductRail
          eyebrow="Our selection"
          title="Selected fresh fruit"
          description="A rotating selection from today's stock."
          products={fruitPicks}
          onAdd={addToCart}
          loading={false}
          viewAllTo="/shop?category=fruits"
          tint
        />
      )}

      <MagicBento
        textAutoHide={false}
        enableStars
        enableSpotlight
        enableBorderGlow
        enableTilt
        enableMagnetism
        clickEffect
        spotlightRadius={300}
        particleCount={12}
        glowColor="233, 195, 176"
      />

      <section className="fr-sec fr-offer" aria-label="First order offer">
        <div className="fr-wrap">
          <div className="fr-offer-panel fr-reveal" ref={offerRef}>
            <div className="fr-offer-text">
              <p className="fr-eyebrow fr-offer-eyebrow">First order</p>
              <h2 className="fr-offer-title">10% off your first order</h2>
              <p className="fr-offer-body">No minimum order value. Apply this code at checkout.</p>
            </div>
            <div className="fr-offer-action">
              <div className="fr-offer-code">
                <span className="fr-offer-code-text">{COUPON_CODE}</span>
                <button className="fr-offer-copy" onClick={copyCoupon}>{couponCopied ? 'Copied' : 'Copy'}</button>
              </div>
              <Link to="/shop" className="fr-offer-link">Start shopping &rarr;</Link>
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
              <div>
                <p className="fr-eyebrow">All products</p>
                <h2 className="fr-sec-title">Browse our full range</h2>
              </div>
              <Link to="/shop" className="fr-sec-link">
                View all
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
              </Link>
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
            <SwipeRow className="fr-browse-grid" count={activeTabProducts.length} column="66%" key={activeProductTab}>
              {activeTabProducts.map((product, index) => (
                <div key={product.id} style={{ '--fr-stagger': index % 4 }}>
                  <ProductCard product={product} onAdd={addToCart} />
                </div>
              ))}
            </SwipeRow>
          </div>
        </section>
      )}

      <ClosingBand />

      <style>{`
        .home-page { position: relative; background: transparent; }

        .fr-open-eyebrow { display: inline-flex; align-items: center; gap: var(--fr-s3); font-family: var(--fr-font-mono); font-size: var(--fr-fs-eyebrow); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-snug); letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-soft); margin: 0 0 var(--fr-s5); }
        .fr-open-eyebrow::before { content: ''; width: 34px; height: 1px; background: var(--fr-gold-soft); opacity: 0.7; }
        .fr-open-title { display: flex; flex-direction: column; align-items: flex-start; gap: var(--fr-s3); font-family: var(--fr-font-display); font-size: clamp(2.5rem, 5.2vw, 4rem); font-weight: var(--fr-fw-bold); line-height: 1.04; letter-spacing: -0.025em; color: var(--fr-gold); margin: 0 0 var(--fr-s5); text-wrap: balance; }
        .fr-rotate { display: inline-flex; justify-content: center; overflow: hidden; white-space: nowrap; font-size: 0.6em; letter-spacing: -0.01em; padding: 0.16em 0.5em 0.24em; color: var(--fr-on-brand); border-radius: var(--fr-r-control); background-color: var(--fr-rose-dark); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='r'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23r)' opacity='0.6'/%3E%3C/svg%3E"), linear-gradient(158deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0) 46%, rgba(0, 0, 0, 0.3) 100%); background-size: 180px 180px, 100% 100%; background-blend-mode: overlay, normal; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -3px 8px rgba(0, 0, 0, 0.3), 0 12px 26px -16px rgba(52, 14, 20, 0.8); }
        .fr-rotate-line { overflow: hidden; }

        .fr-open-title-tail { display: inline-block; font-family: var(--fr-font-hero); font-style: italic; font-weight: 400; font-size: clamp(2.7rem, 5.6vw, 4.4rem); line-height: 1.04; letter-spacing: -0.022em; padding: 0.04em 0.06em 0.1em 0; margin: 0.06em 0 0; color: var(--fr-gold-4); }
        .fr-open-title-tail { filter: drop-shadow(0 2px 3px rgba(40, 26, 4, 0.45)) drop-shadow(0 12px 24px rgba(40, 26, 4, 0.22)); }

        @supports ((-webkit-background-clip: text) or (background-clip: text)) {
          .fr-open-title-tail {
            background-image:
              url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cfilter id='m'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7 0.04' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='150' height='150' filter='url(%23m)' opacity='0.42'/%3E%3C/svg%3E"),
              linear-gradient(179deg,
                var(--fr-gold-1) 0%,
                var(--fr-gold-2) 14%,
                var(--fr-gold-3) 28%,
                var(--fr-gold-4) 38%,
                var(--fr-gold-5) 45%,
                var(--fr-gold-4) 52%,
                var(--fr-gold-3) 66%,
                var(--fr-gold-2) 84%,
                var(--fr-gold-1) 100%);
            background-size: 150px 150px, 100% 210%;
            background-position: 0 0, 50% 88%;
            background-blend-mode: overlay, normal;
            background-repeat: repeat, no-repeat;
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: fr-gold-pour 2600ms var(--fr-ease-settle) 220ms both;
          }
        }

        @keyframes fr-gold-pour {
          from { background-position: 0 0, 50% 4%; }
          to { background-position: 0 0, 50% 88%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-open-title-tail { animation: none; }
        }
        .fr-open-body { font-family: var(--fr-font-sans); font-size: var(--fr-fs-lead); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-normal); color: rgba(255, 255, 255, 0.80); margin: 0 0 var(--fr-s7); max-width: 40ch; }
        .fr-open-actions { display: flex; flex-wrap: wrap; justify-content: flex-start; gap: var(--fr-s3); }
        .fr-open-cta { display: inline-flex; align-items: center; justify-content: center; min-height: 54px; padding: 0 var(--fr-s7); background-color: var(--fr-rosegold); background-image: linear-gradient(150deg, var(--fr-rosegold-soft) 0%, var(--fr-rosegold) 52%, var(--fr-rosegold-deep) 100%); color: var(--fr-ink); border: 1px solid rgba(255, 255, 255, 0.6); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-control); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 10px 22px -14px rgba(122, 70, 54, 0.7); transition: background-image var(--fr-dur-quick) var(--fr-ease-standard), box-shadow var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-open-cta:hover { background-image: linear-gradient(150deg, var(--fr-rosegold) 0%, var(--fr-rosegold-deep) 100%); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 14px 26px -14px rgba(122, 70, 54, 0.78); }
        .fr-open-cta:focus-visible { outline: 2px solid var(--fr-rosegold-soft); outline-offset: 3px; }
        .fr-open-cta-ghost { background: transparent; color: var(--fr-surface); border-color: rgba(255, 255, 255, 0.42); box-shadow: none; }
        .fr-open-cta-ghost:hover { background: rgba(255, 255, 255, 0.12); border-color: var(--fr-surface); color: var(--fr-surface); }

        .fr-offer { background: var(--fr-brand); }
        .fr-offer-panel { display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s8); flex-wrap: wrap; }
        .fr-offer-eyebrow { color: #A8D5B5; }
        .fr-offer-title { font-family: var(--fr-font-display); font-size: var(--fr-fs-headline); font-weight: var(--fr-fw-bold); line-height: var(--fr-lh-tight); letter-spacing: var(--fr-track-headline); color: #FFFFFF; margin: 0 0 var(--fr-s2); }
        .fr-offer-body { font-family: var(--fr-font-sans); font-size: var(--fr-fs-body); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-normal); color: #C9DED2; margin: 0; }
        .fr-offer-action { display: flex; flex-direction: column; align-items: flex-start; gap: var(--fr-s3); }
        .fr-offer-code { display: flex; align-items: stretch; border-radius: var(--fr-r-control); overflow: hidden; }
        .fr-offer-code-text { display: flex; align-items: center; font-family: var(--fr-font-mono); font-size: var(--fr-fs-body); font-weight: var(--fr-fw-bold); letter-spacing: var(--fr-track-eyebrow); color: #FFFFFF; padding: 0 var(--fr-s5); background: rgba(255, 255, 255, 0.14); border: 1px dashed rgba(255, 255, 255, 0.5); border-right: none; }
        .fr-offer-copy { border: none; background: var(--fr-surface); color: var(--fr-brand); font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-control); min-height: 48px; padding: 0 var(--fr-s5); cursor: pointer; transition: background var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-offer-copy:hover { background: #EAF3EC; }
        .fr-offer-copy:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 2px; }
        .fr-offer-link { font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-control); color: #FFFFFF; text-decoration: underline; text-underline-offset: 4px; }
        .fr-offer-link:hover { color: #C9DED2; }
        .fr-offer-link:focus-visible { outline: 2px solid #FFFFFF; outline-offset: 3px; border-radius: var(--fr-r-control); }

        .fr-tabs { display: flex; gap: var(--fr-s2); margin-bottom: var(--fr-s6); border-bottom: 1px solid var(--fr-line); }
        .fr-tab { padding: var(--fr-s3) var(--fr-s4); min-height: 44px; background: none; border: none; border-bottom: 2px solid transparent; margin-bottom: -1px; font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-control); color: var(--fr-text-2); cursor: pointer; transition: color var(--fr-dur-quick) var(--fr-ease-standard), border-color var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-tab:hover { color: var(--fr-brand); }
        .fr-tab-on { color: var(--fr-brand); border-bottom-color: var(--fr-brand); }
        .fr-tab:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; border-radius: var(--fr-r-control); }

        .fr-browse-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--fr-s5); }

        .home-empty { text-align: center; padding: var(--fr-s9) var(--fr-s5); display: flex; flex-direction: column; align-items: center; gap: var(--fr-s3); }
        .home-empty-title { font-family: var(--fr-font-display); font-size: var(--fr-fs-title); font-weight: var(--fr-fw-bold); line-height: var(--fr-lh-snug); color: var(--fr-text); margin: 0; }
        .home-empty-sub { font-family: var(--fr-font-sans); font-size: var(--fr-fs-body); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-normal); color: var(--fr-text-2); margin: 0 0 var(--fr-s3); }
        .home-empty .fr-offer-link { color: var(--fr-brand); }

        @media (max-width: 900px) {
          .fr-offer-panel { gap: var(--fr-s6); }
          .fr-open-cta { flex: 1 1 auto; }
          .fr-tabs { overflow-x: auto; scrollbar-width: none; }
          .fr-tabs::-webkit-scrollbar { display: none; }
          .fr-tab { white-space: nowrap; }
        }
        @media (prefers-reduced-motion: reduce) {
          .fr-tab, .fr-offer-copy, .fr-open-cta { transition: none; }
        }
      `}</style>
    </div>
  );
}
