import { Link } from 'react-router-dom';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadShop } from '../../lib/routeLoaders';

const STORY_IMAGE = '/how/market-1200.jpg';
const STORY_SRCSET = '/how/market-768.jpg 768w, /how/market-1200.jpg 1200w, /how/market-1536.jpg 1536w';

const STEPS = [
  { key: 'market', title: 'Before sunrise', body: 'We buy from the Vizag markets each morning, choosing by hand rather than by order sheet.' },
  { key: 'kitchen', title: 'Cut the same day', body: 'Juices are pressed and salads are cut in our Allipuram kitchen, never the night before.' },
  { key: 'door', title: 'At your door', body: 'Packed cold and driven out within our 6 km radius, so it reaches you while it still is.' }
];

export default function StoryBand() {
  return (
    <section className="fr-story" aria-label="How Frioo works">
      <div className="fr-story-media" aria-hidden="true">
        <img src={STORY_IMAGE} srcSet={STORY_SRCSET} sizes="100vw" alt="" loading="lazy" decoding="async" />
        <div className="fr-story-veil" />
      </div>

      <div className="fr-wrap fr-story-inner">
        <header className="fr-story-head">
          <p className="fr-eyebrow fr-story-eyebrow">How we work</p>
          <h2 className="fr-story-title fr-gold-reflect">From the market to your door, the same day</h2>
        </header>

        <ol className="fr-story-steps">
          {STEPS.map(({ key, title, body }, index) => (
            <li className="fr-story-step" key={key}>
              <span className="fr-story-num">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="fr-story-step-title">{title}</h3>
              <p className="fr-story-step-body">{body}</p>
            </li>
          ))}
        </ol>

        <Link to="/shop" className="fr-story-cta" {...prefetchHandlers(loadShop)}>Shop today&apos;s range</Link>
      </div>

      <style>{`
        .fr-story { position: relative; display: flex; align-items: center; min-height: 100svh; padding: clamp(72px, 8vw, 104px) 0; overflow: hidden; isolation: isolate; background: #3A211E; }
        .fr-story-media { position: absolute; inset: 0; z-index: -1; }
        .fr-story-media img { width: 100%; height: 100%; object-fit: cover; object-position: center 42%; display: block; transform: scale(1.04); filter: blur(1px) sepia(0.5) saturate(1.25) hue-rotate(-14deg) brightness(1.04); }
        .fr-story-veil { position: absolute; inset: 0; background: rgba(48, 25, 22, 0.66); }

        .fr-story-inner { position: relative; width: 100%; }
        .fr-story-head { max-width: 34rem; margin-bottom: clamp(36px, 4.5vw, 60px); }
        .fr-story-eyebrow { color: var(--fr-rosegold); margin-bottom: var(--fr-s4); text-shadow: 0 1px 3px rgba(34, 14, 12, 0.82); }
        .fr-story-title { font-family: var(--fr-font-display); font-size: var(--fr-fs-headline); font-weight: var(--fr-fw-bold); line-height: var(--fr-lh-tight); letter-spacing: var(--fr-track-headline); margin: 0; text-wrap: balance; }
        .fr-story-title.fr-gold-reflect { background-image: linear-gradient(101deg, var(--fr-gold-2) 0%, var(--fr-gold-3) 18%, var(--fr-gold-4) 34%, var(--fr-gold-5) 46%, var(--fr-gold-4) 58%, var(--fr-gold-3) 78%, var(--fr-gold-2) 100%); filter: drop-shadow(0 2px 6px rgba(34, 14, 12, 0.78)); }

        .fr-story-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(28px, 4vw, 56px); list-style: none; margin: 0 0 clamp(36px, 4.5vw, 56px); padding: 0; }
        .fr-story-step { border-top: 1px solid rgba(246, 221, 208, 0.38); padding-top: var(--fr-s5); }
        .fr-story-num { display: block; font-family: var(--fr-font-mono); font-size: var(--fr-fs-eyebrow); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-snug); letter-spacing: var(--fr-track-eyebrow); color: var(--fr-gold-4); margin-bottom: var(--fr-s5); text-shadow: 0 1px 3px rgba(34, 14, 12, 0.82); }
        .fr-story-step-title { font-family: var(--fr-font-display); font-size: var(--fr-fs-title); font-weight: var(--fr-fw-bold); line-height: var(--fr-lh-snug); letter-spacing: var(--fr-track-headline); color: #FFFDF6; margin: 0 0 var(--fr-s3); text-shadow: 0 1px 5px rgba(34, 14, 12, 0.78); }
        .fr-story-step-body { font-family: var(--fr-font-sans); font-size: var(--fr-fs-body); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-relaxed); color: rgba(255, 253, 246, 0.94); margin: 0; max-width: 30ch; text-shadow: 0 1px 4px rgba(34, 14, 12, 0.82); }

        .fr-story-cta { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 var(--fr-s7); border-radius: var(--fr-r-control); background-image: linear-gradient(150deg, var(--fr-rosegold-soft) 0%, var(--fr-rosegold) 52%, var(--fr-rosegold-deep) 100%); color: var(--fr-ink); font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-control); text-decoration: none; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 10px 22px -14px rgba(122, 70, 54, 0.7); transition: box-shadow var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-story-cta:hover { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7), 0 14px 26px -14px rgba(122, 70, 54, 0.8); }
        .fr-story-cta:focus-visible { outline: 2px solid var(--fr-rosegold-soft); outline-offset: 3px; }

        @media (prefers-reduced-motion: reduce) { .fr-story-cta { transition: none; } }

        @media (max-width: 900px) {
          .fr-story { min-height: 0; }
          .fr-story-steps { grid-template-columns: minmax(0, 1fr); gap: 0; }
          .fr-story-step { padding: var(--fr-s5) 0; }
          .fr-story-step-body { max-width: 46ch; }
          .fr-story-cta { width: 100%; }
        }
      `}</style>
    </section>
  );
}
