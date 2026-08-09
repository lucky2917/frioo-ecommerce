import { useCallback, useEffect, useId, useRef } from 'react';

import './ScrollExpandText.css';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

const ScrollExpandText = ({
  text = '',
  src = '',
  srcSet = '',
  sizes = '',
  alt = '',
  scrollHint = '',
  textWidthRatio = 0.82,
  originCharIndex = null,
  originOffsetX = 0,
  maxScale = 34,
  veilClearStart = 0.86,
  scrollDistance = 1.05,
  holdDistance = 0.3,
  smoothing = 0.085,
  overlayScrim = 0.55,
  introDelay = 0.12,
  introDuration = 1.25,
  introRise = 26,
  fetchPriority = 'auto',
  enabled = true,
  onRevealChange,
  children,
  className = '',
  ...rest
}) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const veilRef = useRef(null);
  const veilRectRef = useRef(null);
  const grainRef = useRef(null);
  const groupRef = useRef(null);
  const textRef = useRef(null);
  const rulerRef = useRef(null);
  const maskRectRef = useRef(null);
  const maskRef = useRef(null);
  const scrimRef = useRef(null);
  const overlayRef = useRef(null);
  const hintRef = useRef(null);
  const originRef = useRef({ x: 0, y: 0 });
  const introRef = useRef(0);

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const maskId = `set-mask-${uid}`;
  const gradId = `set-grad-${uid}`;
  const grainId = `set-grain-${uid}`;
  const grainPatternId = `set-grainp-${uid}`;

  const settings = {
    textWidthRatio, originCharIndex, originOffsetX, maxScale, veilClearStart,
    scrollDistance, holdDistance, smoothing, overlayScrim, introDelay,
    introDuration, introRise, enabled
  };

  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
  });

  const revealRef = useRef(null);
  const onRevealRef = useRef(onRevealChange);
  useEffect(() => { onRevealRef.current = onRevealChange; });

  const applyProgress = useCallback((p) => {
    const group = groupRef.current;
    if (!group) return;
    const c = settingsRef.current;
    const origin = originRef.current;
    const intro = introRef.current;

    const expansion = smoothstep(0, 1, p);
    const zoom = Math.pow(Math.max(1.01, c.maxScale), expansion);
    const settleIn = 0.92 + 0.08 * intro;
    const rise = c.introRise * (1 - intro);

    if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y) || !Number.isFinite(zoom)) return;

    group.setAttribute(
      'transform',
      `translate(0 ${rise.toFixed(2)}) translate(${origin.x} ${origin.y}) scale(${(zoom * settleIn).toFixed(4)}) translate(${-origin.x} ${-origin.y})`
    );

    if (textRef.current) {
      textRef.current.setAttribute('fill-opacity', `${intro.toFixed(3)}`);
    }

    if (veilRef.current) {
      veilRef.current.style.opacity = `${(1 - smoothstep(c.veilClearStart, 1, p)).toFixed(3)}`;
    }

    if (scrimRef.current) {
      scrimRef.current.style.opacity = `${(c.overlayScrim * smoothstep(0.55, 1, p)).toFixed(3)}`;
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, p);
      hintRef.current.style.opacity = `${((1 - gone) * smoothstep(0.55, 1, intro)).toFixed(3)}`;
      hintRef.current.style.transform = `translate3d(0, ${(8 * gone).toFixed(2)}px, 0)`;
    }

    const revealed = p >= 0.9;
    if (revealRef.current !== revealed) {
      revealRef.current = revealed;
      onRevealRef.current?.(revealed);
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.72, 1, p);
      overlayRef.current.style.opacity = `${inn.toFixed(3)}`;
      overlayRef.current.style.transform = `translate3d(0, ${(20 * (1 - inn)).toFixed(2)}px, 0)`;
      overlayRef.current.style.pointerEvents = inn > 0.9 ? 'auto' : 'none';
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const label = textRef.current;
    const ruler = rulerRef.current;
    const maskRect = maskRectRef.current;
    if (!root || !track || !stage || !svg || !label || !ruler || !maskRect) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const skipMotion = motionQuery.matches || !settingsRef.current.enabled;

    let raf = 0;
    let scrolled = 0;
    let targetScroll = 0;
    let stageH = 0;
    let introClock = 0;
    let last = 0;

    introRef.current = skipMotion ? 1 : 0;

    const resolveOriginX = (stageW, measured, fitted) => {
      const index = settingsRef.current.originCharIndex;
      const node = ruler.firstChild;
      const centre = stageW / 2;

      if (!Number.isInteger(index) || index < 0 || index >= text.length) return centre;
      if (!node || node.nodeType !== Node.TEXT_NODE || measured <= 0) return centre;

      const range = document.createRange();
      let prefix = 0;
      if (index > 0) {
        range.setStart(node, 0);
        range.setEnd(node, index);
        prefix = range.getBoundingClientRect().width;
      }
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const glyphWidth = range.getBoundingClientRect().width;
      range.detach?.();

      const ratio = fitted / 100;
      return centre - (measured * ratio) / 2 + (prefix + glyphWidth / 2) * ratio;
    };

    const layout = () => {
      const c = settingsRef.current;
      stageH = window.innerHeight;
      const stageW = root.clientWidth || window.innerWidth;
      if (stageH <= 0 || stageW <= 0) return;

      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`;

      svg.setAttribute('viewBox', `0 0 ${stageW} ${stageH}`);
      maskRect.setAttribute('width', `${stageW}`);
      maskRect.setAttribute('height', `${stageH}`);
      maskRef.current?.setAttribute('width', `${stageW}`);
      maskRef.current?.setAttribute('height', `${stageH}`);

      [veilRectRef.current, grainRef.current].forEach((node) => {
        if (!node) return;
        node.setAttribute('width', `${stageW}`);
        node.setAttribute('height', `${stageH}`);
      });

      const measured = ruler.offsetWidth;
      const fitted = measured > 0
        ? clamp((100 * stageW * c.textWidthRatio) / measured, 24, stageH * 0.42)
        : 64;

      label.style.fontSize = `${fitted}px`;
      label.setAttribute('x', `${stageW / 2}`);
      label.setAttribute('y', `${stageH / 2 + fitted * 0.34}`);

      const originX = resolveOriginX(stageW, measured, fitted) + (c.originOffsetX || 0);

      originRef.current = {
        x: Number.isFinite(originX) ? originX : stageW / 2,
        y: stageH / 2
      };
    };

    const readProgress = () => {
      const c = settingsRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      return clamp(-track.getBoundingClientRect().top / span, 0, 1);
    };

    const needsFrame = () =>
      introRef.current < 1 || Math.abs(targetScroll - scrolled) > 0.0004;

    const tick = (now) => {
      const c = settingsRef.current;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (introRef.current < 1) {
        introClock += dt;
        introRef.current = easeOutCubic(
          (introClock - c.introDelay) / Math.max(0.01, c.introDuration)
        );
      }

      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-dt / c.smoothing);
      scrolled += (targetScroll - scrolled) * k;
      if (Math.abs(targetScroll - scrolled) < 0.0004) scrolled = targetScroll;

      applyProgress(scrolled);
      raf = needsFrame() ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetScroll = readProgress();
      if (skipMotion || settingsRef.current.smoothing <= 0) {
        scrolled = targetScroll;
        applyProgress(scrolled);
        return;
      }
      kick();
    };

    const settle = () => {
      layout();
      targetScroll = readProgress();
      scrolled = targetScroll;
      applyProgress(scrolled);
    };

    settle();
    if (document.fonts?.ready) document.fonts.ready.then(settle).catch(() => {});
    if (!skipMotion) kick();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', settle);
    const ro = new ResizeObserver(settle);
    ro.observe(root);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', settle);
      ro.disconnect();
    };
  }, [applyProgress, text]);

  return (
    <div ref={rootRef} className={`set-root ${className}`.trim()} {...rest}>
      <div ref={trackRef} className="set-track">
        <div ref={stageRef} className="set-stage">
          <span ref={rulerRef} className="set-glyphs set-ruler" aria-hidden="true">{text}</span>

          <span className="set-layer set-page">
            <img
              src={src}
              srcSet={srcSet || undefined}
              sizes={sizes || undefined}
              alt={alt}
              fetchPriority={fetchPriority}
              decoding="async"
              draggable={false}
            />
          </span>

          <div ref={scrimRef} className="set-scrim" aria-hidden="true" />

          {children ? <div ref={overlayRef} className="set-overlay">{children}</div> : null}

          <svg ref={svgRef} className="set-veil" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id={gradId} cx="0.5" cy="0.42" r="0.92">
                <stop offset="0%" stopColor="#F3F8E6" />
                <stop offset="38%" stopColor="#E4EFC8" />
                <stop offset="70%" stopColor="#C5D89E" />
                <stop offset="100%" stopColor="#A6BC79" />
              </radialGradient>

              <filter id={grainId} x="0" y="0" width="180" height="180" filterUnits="userSpaceOnUse">
                <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>

              <pattern id={grainPatternId} width="180" height="180" patternUnits="userSpaceOnUse">
                <rect width="180" height="180" filter={`url(#${grainId})`} />
              </pattern>
              <mask id={maskId} ref={maskRef} maskUnits="userSpaceOnUse" x="0" y="0">
                <rect ref={maskRectRef} x="0" y="0" fill="#FFFFFF" />
                <g ref={groupRef}>
                  <text ref={textRef} textAnchor="middle" className="set-glyphs" fill="#000000" fillOpacity="0">
                    {text}
                  </text>
                </g>
              </mask>
            </defs>
            <g ref={veilRef}>
              <rect ref={veilRectRef} x="0" y="0" fill={`url(#${gradId})`} mask={`url(#${maskId})`} />
              <rect
                ref={grainRef}
                x="0"
                y="0"
                fill={`url(#${grainPatternId})`}
                mask={`url(#${maskId})`}
                opacity="0.34"
                className="set-grain"
              />
            </g>
          </svg>

          {scrollHint ? <div ref={hintRef} className="set-hint">{scrollHint}</div> : null}

          <h2 className="set-a11y">{text}</h2>
        </div>
      </div>
    </div>
  );
};

export default ScrollExpandText;
