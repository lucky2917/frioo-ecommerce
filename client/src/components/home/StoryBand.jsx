import { Link } from 'react-router-dom';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadShop } from '../../lib/routeLoaders';

const STORY_IMAGE = '/how/market-1200.jpg';
const STORY_SRCSET = '/how/market-768.jpg 768w, /how/market-1200.jpg 1200w, /how/market-1536.jpg 1536w';

const STEPS = [
  { key: 'market', title: 'Before sunrise', body: 'We buy from the Vizag markets each morning, choosing by hand rather than by order sheet.' },
  { key: 'kitchen', title: 'Cut the same day', body: 'Juices are pressed and salads are cut in our Allipuram kitchen, never the night before.' },
  { key: 'door', title: 'At your door', body: 'Packed cold and driven out within our 6 km radius, so it reaches you while it is still fresh.' }
];

export default function StoryBand() {
  return (
    <section className="fr-sec fr-story" aria-labelledby="fr-story-title">
      <div className="fr-wrap fr-story-grid">
        <img src={STORY_IMAGE} srcSet={STORY_SRCSET} sizes="(min-width: 901px) 45vw, 100vw" alt="Fresh fruit piled high at a Vizag market stall" loading="lazy" decoding="async" className="fr-story-img" />
        <div className="fr-story-copy">
          <h2 className="fr-sec-title" id="fr-story-title">From the market to your door, the same day</h2>
          <ol className="fr-story-steps">
            {STEPS.map(({ key, title, body }, index) => (
              <li className="fr-story-step" key={key}>
                <span className="fr-story-num" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3 className="fr-story-step-title">{title}</h3>
                  <p className="fr-story-step-body">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/shop" className="fr-story-cta" {...prefetchHandlers(loadShop)}>Shop today&apos;s range</Link>
        </div>
      </div>

      <style>{`
        .fr-story { background: var(--fr-surface-2); }
        .fr-story-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr); gap: var(--fr-s9); align-items: center; }
        .fr-story-img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: var(--fr-r-surface); }
        .fr-story-steps { list-style: none; margin: var(--fr-s6) 0 var(--fr-s6); padding: 0; display: flex; flex-direction: column; gap: var(--fr-s5); }
        .fr-story-step { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: var(--fr-s4); align-items: start; }
        .fr-story-num { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; background: var(--fr-leaf); color: var(--fr-on-brand); font-family: var(--fr-font-display); font-size: 1.125rem; font-weight: 800; }
        .fr-story-step-title { font-family: var(--fr-font-sans); font-size: 1.0625rem; font-weight: var(--fr-fw-bold); line-height: 1.3; color: var(--fr-text); margin: 6px 0 var(--fr-s1); }
        .fr-story-step-body { font-family: var(--fr-font-sans); font-size: 0.9375rem; line-height: 1.55; color: var(--fr-text-2); margin: 0; max-width: 46ch; }
        .fr-story-cta { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 var(--fr-s6); background: var(--fr-brand); color: var(--fr-on-brand); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); text-decoration: none; transition: background var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-story-cta:hover { background: var(--fr-brand-press); }
        .fr-story-cta:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 3px; }

        @media (max-width: 900px) {
          .fr-story-grid { grid-template-columns: 1fr; gap: var(--fr-s6); }
          .fr-story-img { aspect-ratio: 16 / 10; }
          .fr-story-cta { width: 100%; }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-story-cta { transition: none; }
        }
      `}</style>
    </section>
  );
}
