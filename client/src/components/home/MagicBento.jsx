import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { prefetchHandlers } from '../../hooks/usePrefetchRoute';
import { loadShop } from '../../lib/routeLoaders';

import './MagicBento.css';

const DEFAULT_ITEMS = [
  { slug: 'deals', label: 'Daily deals', tag: 'Today', tint: '#C9A227', note: 'Reduced prices while the stock lasts.', img: '/categories/deals-900.jpg', feature: true },
  { slug: 'juices', label: 'Juices', tag: 'Pressed', tint: '#E4EFC8', note: 'Cold pressed each morning, nothing added.', img: '/categories/juices-900.jpg' },
  { slug: 'shakes', label: 'Shakes', tag: 'Blended', tint: '#F6DDD0', note: 'Blended to order with whole fruit and milk.', img: '/categories/shakes-900.jpg' },
  { slug: 'fruits', label: 'Fruits', tag: 'Handpicked', tint: '#EBB0AC', note: 'Chosen by hand at the Vizag market.', img: '/categories/fruits-900.jpg' },
  { slug: 'salads', label: 'Salads', tag: 'Crisp', tint: '#C5D89E', note: 'Cut fresh, never sitting in a tray.', img: '/categories/salads-900.jpg' }
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const supportsHover = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function BentoCard({
  item,
  glowColor,
  enableStars,
  enableBorderGlow,
  enableTilt,
  enableMagnetism,
  clickEffect,
  particleCount,
  textAutoHide
}) {
  const cardRef = useRef(null);
  const layerRef = useRef(null);
  const particlesRef = useRef([]);
  const timersRef = useRef([]);
  const activeRef = useRef(false);

  const clearParticles = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    particlesRef.current.forEach((node) => {
      gsap.killTweensOf(node);
      gsap.to(node, { scale: 0, opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: () => node.remove() });
    });
    particlesRef.current = [];
  }, []);

  useEffect(() => () => {
    activeRef.current = false;
    timersRef.current.forEach(clearTimeout);
    particlesRef.current.forEach((node) => {
      gsap.killTweensOf(node);
      node.remove();
    });
    if (cardRef.current) gsap.killTweensOf(cardRef.current);
  }, []);

  const spawnParticles = useCallback(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const { width, height } = layer.getBoundingClientRect();

    for (let index = 0; index < particleCount; index += 1) {
      const timer = setTimeout(() => {
        if (!activeRef.current || !layerRef.current) return;

        const node = document.createElement('span');
        node.className = 'mb-particle';
        node.style.left = `${Math.random() * width}px`;
        node.style.top = `${Math.random() * height}px`;
        node.style.background = `rgba(${glowColor}, 0.95)`;
        node.style.boxShadow = `0 0 7px rgba(${glowColor}, 0.75)`;

        layerRef.current.appendChild(node);
        particlesRef.current.push(node);

        gsap.fromTo(node, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(2)' });
        gsap.to(node, {
          x: (Math.random() - 0.5) * 70,
          y: (Math.random() - 0.5) * 70,
          rotation: Math.random() * 320,
          duration: 2.4 + Math.random() * 1.8,
          ease: 'none',
          repeat: -1,
          yoyo: true
        });
        gsap.to(node, { opacity: 0.32, duration: 1.4, ease: 'sine.inOut', repeat: -1, yoyo: true });
      }, index * 90);

      timersRef.current.push(timer);
    }
  }, [glowColor, particleCount]);

  const handleEnter = useCallback(() => {
    if (!supportsHover() || prefersReducedMotion()) return;
    activeRef.current = true;
    if (enableStars) spawnParticles();
  }, [enableStars, spawnParticles]);

  const handleMove = useCallback((event) => {
    const card = cardRef.current;
    if (!card || !supportsHover() || prefersReducedMotion()) return;

    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (enableBorderGlow) {
      card.style.setProperty('--mb-glow-x', `${x}px`);
      card.style.setProperty('--mb-glow-y', `${y}px`);
      card.style.setProperty('--mb-glow-intensity', '1');
    }

    if (enableTilt) {
      gsap.to(card, {
        rotateX: ((y - rect.height / 2) / rect.height) * -7,
        rotateY: ((x - rect.width / 2) / rect.width) * 7,
        transformPerspective: 1000,
        duration: 0.35,
        ease: 'power2.out'
      });
    }

    if (enableMagnetism) {
      gsap.to(card, {
        x: (x - rect.width / 2) * 0.045,
        y: (y - rect.height / 2) * 0.045,
        duration: 0.4,
        ease: 'power2.out'
      });
    }
  }, [enableBorderGlow, enableMagnetism, enableTilt]);

  const handleLeave = useCallback(() => {
    const card = cardRef.current;
    activeRef.current = false;
    clearParticles();

    if (!card) return;
    card.style.setProperty('--mb-glow-intensity', '0');
    gsap.to(card, { rotateX: 0, rotateY: 0, x: 0, y: 0, duration: 0.5, ease: 'power3.out' });
  }, [clearParticles]);

  const handleClick = useCallback((event) => {
    const card = cardRef.current;
    if (!card || !clickEffect || prefersReducedMotion()) return;

    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const reach = Math.max(
      Math.hypot(x, y),
      Math.hypot(rect.width - x, y),
      Math.hypot(x, rect.height - y),
      Math.hypot(rect.width - x, rect.height - y)
    );

    const ripple = document.createElement('span');
    ripple.className = 'mb-ripple';
    ripple.style.width = `${reach * 2}px`;
    ripple.style.height = `${reach * 2}px`;
    ripple.style.left = `${x - reach}px`;
    ripple.style.top = `${y - reach}px`;
    ripple.style.background = `radial-gradient(circle, rgba(${glowColor}, 0.38) 0%, rgba(${glowColor}, 0.16) 34%, transparent 68%)`;

    card.appendChild(ripple);
    gsap.fromTo(
      ripple,
      { scale: 0, opacity: 1 },
      { scale: 1, opacity: 0, duration: 0.75, ease: 'power2.out', onComplete: () => ripple.remove() }
    );
  }, [clickEffect, glowColor]);

  return (
    <Link
      ref={cardRef}
      to={`/shop?category=${item.slug}`}
      className={`mb-card${item.feature ? ' mb-card-feature' : ''}${enableBorderGlow ? ' mb-card-glow' : ''}`}
      data-autohide={textAutoHide ? '' : undefined}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      {...prefetchHandlers(loadShop)}
    >
      <img className="mb-card-img" src={item.img} alt="" loading="lazy" decoding="async" />
      <span className="mb-card-particles" ref={layerRef} aria-hidden="true" />

      <span className="mb-card-tag" style={{ '--mb-tag': item.tint }}>{item.tag}</span>

      <span className="mb-card-body">
        <span className="mb-card-head">
          <span className="mb-card-label">{item.label}</span>
          <span className="mb-card-arrow" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg>
          </span>
        </span>
        <span className="mb-card-note">{item.note}</span>
      </span>
    </Link>
  );
}

export default function MagicBento({
  items = DEFAULT_ITEMS,
  eyebrow = 'The range',
  title = 'Everything we make, made today',
  textAutoHide = true,
  enableStars = true,
  enableSpotlight = true,
  enableBorderGlow = true,
  enableTilt = true,
  enableMagnetism = true,
  clickEffect = true,
  spotlightRadius = 300,
  particleCount = 12,
  glowColor = '233, 195, 176'
}) {
  const gridRef = useRef(null);
  const spotRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    const spot = spotRef.current;
    if (!grid || !spot || !enableSpotlight || !supportsHover() || prefersReducedMotion()) return undefined;

    const move = (event) => {
      const rect = grid.getBoundingClientRect();
      gsap.to(spot, {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    };

    const show = () => gsap.to(spot, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    const hide = () => gsap.to(spot, { opacity: 0, duration: 0.45, ease: 'power2.out' });

    grid.addEventListener('mousemove', move);
    grid.addEventListener('mouseenter', show);
    grid.addEventListener('mouseleave', hide);

    return () => {
      grid.removeEventListener('mousemove', move);
      grid.removeEventListener('mouseenter', show);
      grid.removeEventListener('mouseleave', hide);
      gsap.killTweensOf(spot);
    };
  }, [enableSpotlight]);

  return (
    <section className="fr-sec mb-sec" aria-label={title}>
      <div className="fr-wrap">
        <header className="fr-sec-head">
          <div>
            <p className="fr-eyebrow mb-eyebrow">{eyebrow}</p>
            <h2 className="fr-sec-title mb-title">{title}</h2>
          </div>
        </header>

        <div
          className="mb-grid"
          ref={gridRef}
          style={{ '--mb-glow': glowColor, '--mb-spot': `${spotlightRadius * 2}px` }}
        >
          {enableSpotlight && <span className="mb-spotlight" ref={spotRef} aria-hidden="true" />}

          {items.map((item) => (
            <BentoCard
              key={item.slug}
              item={item}
              glowColor={glowColor}
              enableStars={enableStars}
              enableBorderGlow={enableBorderGlow}
              enableTilt={enableTilt}
              enableMagnetism={enableMagnetism}
              clickEffect={clickEffect}
              particleCount={particleCount}
              textAutoHide={textAutoHide}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
