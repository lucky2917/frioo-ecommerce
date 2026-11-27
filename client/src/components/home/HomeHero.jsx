import { Link } from 'react-router-dom';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadShop } from '../../lib/routeLoaders';
import { MAX_DELIVERY_RANGE_KM, MAX_TAKEAWAY_RANGE_KM, MIN_CART_VALUE } from '../../config/constants';

const HERO_IMAGE = '/hero/fruit-1280.jpg';
const HERO_SRCSET = '/hero/fruit-768.jpg 768w, /hero/fruit-1280.jpg 1280w, /hero/fruit-1920.jpg 1920w';

const HERO_FACTS = [
  `Delivery within ${MAX_DELIVERY_RANGE_KM} km`,
  `Pickup up to ${MAX_TAKEAWAY_RANGE_KM} km`,
  `Orders from ₹${MIN_CART_VALUE}`
];

export default function HomeHero({ couponCode }) {
  return (
    <section className="fr-hero" aria-labelledby="fr-hero-title">
      <div className="fr-wrap fr-hero-grid">
        <div className="fr-hero-copy">
          <h2 className="fr-hero-title" id="fr-hero-title">Picked this morning. At your door today.</h2>
          <p className="fr-hero-sub">Fresh fruit, cold pressed juices, shakes and salads from our Allipuram kitchen, delivered across Visakhapatnam.</p>
          <div className="fr-hero-actions">
            <Link to="/shop" className="fr-hero-cta" {...prefetchHandlers(loadShop)}>Start shopping</Link>
            <Link to="/shop?category=deals" className="fr-hero-cta fr-hero-cta-quiet" {...prefetchHandlers(loadShop)}>Today&apos;s deals</Link>
          </div>
          <ul className="fr-hero-facts">
            {HERO_FACTS.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
        </div>

        <div className="fr-hero-media">
          <img
            src={HERO_IMAGE}
            srcSet={HERO_SRCSET}
            sizes="(min-width: 901px) 50vw, 100vw"
            alt="A row of fresh fruit shakes with strawberries and blueberries at the Frioo kitchen"
            fetchPriority="high"
            decoding="async"
            className="fr-hero-img"
          />
          <p className="fr-hero-sticker">
            <strong>10% off</strong>
            <span>first order</span>
            <span className="fr-hero-sticker-code">{couponCode}</span>
          </p>
        </div>
      </div>

      <style>{`
        .fr-hero { padding: calc(var(--navbar-height-mobile) + var(--fr-s5)) 0 var(--fr-s7); }
        .fr-hero-grid { display: grid; gap: var(--fr-s6); align-items: center; }
        .fr-hero-title { font-family: var(--fr-font-display); font-size: clamp(2.5rem, 1.4rem + 5.2vw, 5rem); font-weight: 800; line-height: 0.98; letter-spacing: -0.04em; color: var(--fr-text); margin: 0 0 var(--fr-s4); text-wrap: balance; max-width: 13ch; }
        .fr-hero-sub { font-family: var(--fr-font-sans); font-size: clamp(1rem, 0.95rem + 0.3vw, 1.1875rem); line-height: 1.55; color: var(--fr-text-2); margin: 0 0 var(--fr-s5); max-width: 44ch; }
        .fr-hero-actions { display: flex; flex-wrap: wrap; gap: var(--fr-s3); }
        .fr-hero-cta { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 var(--fr-s6); background: var(--fr-brand); color: var(--fr-on-brand); border: 1px solid var(--fr-brand); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: 1rem; font-weight: var(--fr-fw-bold); text-decoration: none; transition: background var(--fr-dur-quick) var(--fr-ease-standard), border-color var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-hero-cta:hover { background: var(--fr-brand-press); border-color: var(--fr-brand-press); }
        .fr-hero-cta-quiet { background: var(--fr-surface); color: var(--fr-text); border-color: var(--fr-line-strong); }
        .fr-hero-cta-quiet:hover { background: var(--fr-surface); border-color: var(--fr-brand); color: var(--fr-brand); }
        .fr-hero-cta:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 3px; }
        .fr-hero-facts { display: flex; flex-wrap: wrap; gap: var(--fr-s2); list-style: none; margin: var(--fr-s5) 0 0; padding: 0; }
        .fr-hero-facts li { padding: 6px 12px; background: var(--fr-leaf-tint); color: var(--fr-leaf-press); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: 0.8125rem; font-weight: var(--fr-fw-medium); line-height: 1.2; }
        .fr-hero-media { position: relative; }
        .fr-hero-img { display: block; width: 100%; aspect-ratio: 16 / 11; object-fit: cover; border-radius: var(--fr-r-surface); background: var(--fr-surface-2); }
        .fr-hero-sticker { position: absolute; right: var(--fr-s4); top: calc(var(--fr-s5) * -1); display: flex; flex-direction: column; align-items: center; justify-content: center; width: 104px; height: 104px; margin: 0; background: var(--fr-mango); color: var(--fr-ink); border-radius: 50%; transform: rotate(-8deg); box-shadow: 0 12px 28px -12px rgba(122, 78, 0, 0.6); font-family: var(--fr-font-sans); text-align: center; line-height: 1.05; }
        .fr-hero-sticker strong { font-family: var(--fr-font-display); font-size: 1.375rem; font-weight: 800; letter-spacing: -0.03em; }
        .fr-hero-sticker span { font-size: 0.75rem; font-weight: var(--fr-fw-medium); }
        .fr-hero-sticker .fr-hero-sticker-code { margin-top: 4px; font-weight: 800; }

        @media (max-width: 900px) {
          .fr-hero-sticker { width: 88px; height: 88px; right: var(--fr-s3); top: calc(var(--fr-s4) * -1); }
          .fr-hero-sticker strong { font-size: 1.125rem; }
          .fr-hero-cta { flex: 1 1 auto; }
        }

        @media (min-width: 901px) {
          .fr-hero { padding: calc(var(--navbar-height-desktop) + var(--fr-s8)) 0 var(--fr-s9); }
          .fr-hero-grid { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: var(--fr-s9); }
          .fr-hero-img { aspect-ratio: 5 / 4; }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-hero-cta { transition: none; }
        }
      `}</style>
    </section>
  );
}
