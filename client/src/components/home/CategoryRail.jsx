import { Link } from 'react-router-dom';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadShop } from '../../lib/routeLoaders';
import AccordionGallery from './AccordionGallery';

const CATEGORIES = [
  { slug: 'fruits', label: 'Fruits', note: 'Hand-picked daily', img: '/categories/fruits-900.jpg' },
  { slug: 'juices', label: 'Juices', note: 'Cold-pressed, no sugar', img: '/categories/juices-900.jpg' },
  { slug: 'shakes', label: 'Shakes', note: 'Made to order', img: '/categories/shakes-900.jpg' },
  { slug: 'salads', label: 'Salads', note: 'Crisp and seasonal', img: '/categories/salads-900.jpg' },
  { slug: 'deals', label: 'Deals', note: 'This week only', img: '/categories/deals-900.jpg' }
];

const GALLERY_ITEMS = CATEGORIES.map(({ slug, label, img }) => ({
  image: img,
  label,
  link: `/shop?category=${slug}`
}));

export default function CategoryRail() {
  return (
    <section className="fr-sec fr-sec-tight fr-cats" aria-label="Shop by category">
      <div className="fr-wrap">
        <header className="fr-sec-head">
          <div>
            <p className="fr-eyebrow">Categories</p>
            <h2 className="fr-sec-title">Shop by category</h2>
          </div>
          <Link to="/shop" className="fr-sec-link" {...prefetchHandlers(loadShop)}>
            View all
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
          </Link>
        </header>

        <AccordionGallery
          items={GALLERY_ITEMS}
          defaultIndex={2}
          expandRatio={0.52}
          trigger="hover"
          accentColor="#FFFFFF"
          overlayColor="#0C1A14"
          textColor="#FFFFFF"
          grayscale={false}
          showLabels
          duration={0.6}
          ease="power3.out"
          parallax={0.5}
          tilt={8}
          stagger={0.06}
          height={460}
          gap={10}
          radius={16}
          orientation="horizontal"
          label="Shop by category"
          linkProps={prefetchHandlers(loadShop)}
        />
      </div>

      <style>{`
        .fr-cats { position: relative; isolation: isolate; background-color: var(--fr-rose-dark); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23c)' opacity='0.55'/%3E%3C/svg%3E"), radial-gradient(120% 90% at 22% 0%, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 58%), linear-gradient(168deg, rgba(255, 255, 255, 0.08) 0%, rgba(0, 0, 0, 0.24) 100%); background-size: 200px 200px, 100% 100%, 100% 100%; background-blend-mode: overlay, normal, normal; }
        .fr-cats .fr-eyebrow { color: var(--fr-rosegold); }
        .fr-cats .fr-sec-title.fr-sec-title { background-image: linear-gradient(101deg, var(--fr-gold-2) 0%, var(--fr-gold-3) 18%, var(--fr-gold-4) 34%, var(--fr-gold-5) 46%, var(--fr-gold-4) 58%, var(--fr-gold-3) 78%, var(--fr-gold-2) 100%); }
        .fr-cats .fr-sec-link { color: #FFFDF6; }
        .fr-cats .fr-sec-link:hover { color: var(--fr-rosegold); }
        .fr-cats .fr-sec-link:focus-visible { outline-color: var(--fr-rosegold); }
      `}</style>
    </section>
  );
}
