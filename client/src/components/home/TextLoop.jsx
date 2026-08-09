import { useCallback, useEffect, useId, useRef, useState } from 'react';

import './TextLoop.css';

const toItems = (text) => {
  const raw = Array.isArray(text) ? text : String(text).split('|');
  return raw
    .map((entry) => (typeof entry === 'object' && entry !== null ? entry : { label: String(entry).trim() }))
    .filter((entry) => entry.label);
};

export default function TextLoop({
  text = '',
  shape = 'line',
  speed = 90,
  direction = 'forward',
  separator = '',
  curviness = 90,
  fontSize = 46,
  fontWeight = 800,
  letterSpacing = 2,
  uppercase = false,
  color = '#ffffff',
  ribbon = false,
  ribbonColor = '#0a7a1e',
  ribbonWidth = 86,
  separatorColor,
  pauseOnHover = false,
  className = ''
}) {
  const rootRef = useRef(null);
  const runRef = useRef(null);
  const [duration, setDuration] = useState(24);

  const items = toItems(text);

  const measure = useCallback(() => {
    const run = runRef.current;
    if (!run) return;
    const width = run.scrollWidth;
    if (width <= 0) return;
    setDuration(Math.max(4, width / Math.max(1, speed)));
  }, [speed]);

  useEffect(() => {
    measure();
    const run = runRef.current;
    if (!run) return;
    const ro = new ResizeObserver(measure);
    ro.observe(run);
    if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure, text]);

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const pathId = `tl-path-${uid}`;

  const style = {
    '--tl-duration': `${duration}s`,
    '--tl-direction': direction === 'reverse' ? 'normal' : 'reverse',
    '--tl-size': `${fontSize}px`,
    '--tl-size-sm': `${Math.max(18, Math.round(fontSize * 0.6))}px`,
    '--tl-weight': fontWeight,
    '--tl-tracking': `${letterSpacing}px`,
    '--tl-color': color,
    '--tl-ribbon': ribbonColor,
    '--tl-accent': separatorColor || color,
    textTransform: uppercase ? 'uppercase' : 'none',
    minHeight: ribbon ? `${ribbonWidth}px` : undefined
  };

  const renderRun = (hidden) => (
    <span className="tl-run" ref={hidden ? undefined : runRef} aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span className="tl-item" key={item.label + i}>
          {item.icon ? <span className="tl-icon" aria-hidden="true">{item.icon}</span> : null}
          <span className="tl-label">{item.label}</span>
          <span className="tl-sep" aria-hidden="true">
            {separator ? <span className="tl-sep-text">{separator}</span> : <span className="tl-diamond" />}
          </span>
        </span>
      ))}
    </span>
  );

  if (shape === 'wave') {
    const amplitude = Math.max(0, curviness) * 0.28;
    const height = ribbonWidth;
    const mid = height / 2;
    return (
      <div
        ref={rootRef}
        className={`tl-root${ribbon ? ' tl-ribbon' : ''} ${className}`.trim()}
        style={style}
        data-pause-on-hover={pauseOnHover || undefined}
      >
        <svg className="tl-curve" height={height} viewBox={`0 0 1200 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <path id={pathId} d={`M0 ${mid} Q 300 ${mid - amplitude} 600 ${mid} T 1200 ${mid}`} fill="none" />
          </defs>
          <text fontSize={fontSize}>
            <textPath href={`#${pathId}`} startOffset="0%">
              {items.map((item) => item.label).join(separator || ' / ')}
            </textPath>
          </text>
        </svg>
        <span className="fr-sr-only">{items.map((item) => item.label).join('. ')}</span>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`tl-root${ribbon ? ' tl-ribbon' : ''} ${className}`.trim()}
      style={style}
      data-pause-on-hover={pauseOnHover || undefined}
    >
      <div className="tl-track">
        {renderRun(false)}
        {renderRun(true)}
      </div>
      <span className="fr-sr-only">{items.map((item) => item.label).join('. ')}</span>
    </div>
  );
}
