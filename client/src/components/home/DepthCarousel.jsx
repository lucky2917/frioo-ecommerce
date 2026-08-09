import { useCallback, useEffect, useRef, useState } from 'react';

import './DepthCarousel.css';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const signedOffset = (index, active, count, loop) => {
  const raw = index - active;
  if (!loop) return raw;
  const half = count / 2;
  if (raw > half) return raw - count;
  if (raw < -half) return raw + count;
  return raw;
};

export default function DepthCarousel({
  items = [],
  index,
  onChange,
  depth = 220,
  spread = 90,
  tilt = 22,
  tiltDirection = 'right',
  perspective = 1400,
  visibleCards = 4,
  falloff = 0.2,
  blur = 6,
  autoplay = false,
  interval = 4200,
  loop = false,
  showArrows = true,
  label = 'Image carousel'
}) {
  const count = items.length;
  const [internal, setInternal] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragRef = useRef(null);
  const rootRef = useRef(null);

  const controlled = Number.isInteger(index);
  const active = clamp(controlled ? index : internal, 0, Math.max(count - 1, 0));

  const reduced =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const select = useCallback(
    (next) => {
      if (!count) return;
      const wrapped = loop ? (next + count) % count : clamp(next, 0, count - 1);
      if (!controlled) setInternal(wrapped);
      onChange?.(wrapped);
    },
    [controlled, count, loop, onChange]
  );

  useEffect(() => {
    if (!autoplay || reduced || paused || count < 2) return undefined;
    const timer = setInterval(() => select(active + 1), interval);
    return () => clearInterval(timer);
  }, [active, autoplay, count, interval, paused, reduced, select]);

  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      select(active + 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      select(active - 1);
    }
  };

  const handlePointerDown = (event) => {
    dragRef.current = { x: event.clientX, moved: false };
  };

  const handlePointerUp = (event) => {
    const start = dragRef.current;
    dragRef.current = null;
    if (!start) return;
    const delta = event.clientX - start.x;
    if (Math.abs(delta) < 40) return;
    select(delta < 0 ? active + 1 : active - 1);
  };

  if (!count) return null;

  const dir = tiltDirection === 'right' ? -1 : 1;

  return (
    <div
      ref={rootRef}
      className="dc-root"
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { dragRef.current = null; }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {showArrows && count > 1 && (
        <button
          type="button"
          className="dc-nav dc-nav-prev"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          onClick={() => select(active - 1)}
          disabled={!loop && active === 0}
          aria-label="Previous product"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="20" y1="12" x2="5" y2="12" /><polyline points="11 6 5 12 11 18" /></svg>
        </button>
      )}

      {showArrows && count > 1 && (
        <button
          type="button"
          className="dc-nav dc-nav-next"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          onClick={() => select(active + 1)}
          disabled={!loop && active === count - 1}
          aria-label="Next product"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="4" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
        </button>
      )}

      <div className="dc-viewport" style={{ perspective: `${perspective}px` }}>
        <div className="dc-stage">
          {items.map((item, i) => {
          const offset = signedOffset(i, active, count, loop);
          const distance = Math.abs(offset);
          const hidden = distance > visibleCards;
          const scale = Math.max(0.4, 1 - falloff * distance);
          const fade = Math.max(0, 1 - falloff * distance * 1.15);

          return (
            <button
              type="button"
              key={item.key || item.image || i}
              className={`dc-card${offset === 0 ? ' dc-card-active' : ''}`}
              style={{
                transform: `translate3d(calc(-50% + ${offset * spread}px), -50%, ${-distance * depth}px) rotateY(${offset === 0 ? 0 : dir * tilt}deg) scale(${scale.toFixed(3)})`,
                filter: distance ? `blur(${Math.min(blur, blur * distance * 0.75).toFixed(1)}px)` : 'none',
                opacity: hidden ? 0 : fade.toFixed(3),
                zIndex: 100 - distance,
                pointerEvents: hidden ? 'none' : 'auto'
              }}
              onClick={() => select(i)}
              aria-label={item.alt || `Item ${i + 1}`}
              aria-current={offset === 0 ? 'true' : undefined}
              tabIndex={hidden ? -1 : 0}
            >
              <img src={item.image} alt="" loading="lazy" decoding="async" draggable="false" />
              {item.caption && <span className="dc-card-caption">{item.caption}</span>}
            </button>
          );
          })}
        </div>
      </div>
    </div>
  );
}
