import { useStoreSettings } from '../../context/store-settings-context';

const formatHour = (hour) => {
  const suffix = hour >= 12 ? 'pm' : 'am';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
};

export default function StoreNotice() {
  const { closedNotice, settings, loaded } = useStoreSettings();

  const opensAt = formatHour(settings?.opensAtHour ?? 8);
  const closesAt = formatHour(settings?.closesAtHour ?? 22);

  return (
    <div className={`fr-notice${closedNotice ? ' fr-notice--closed' : ''}`} role="status">
      <div className="fr-notice-inner">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" />
        </svg>
        {!loaded ? (
          <span className="fr-notice-text">
            <strong>Fresh fruit, juices and salads</strong>
            <span>Delivered across Visakhapatnam</span>
          </span>
        ) : closedNotice ? (
          <span className="fr-notice-text">
            <strong>{closedNotice.title}</strong>
            <span>{closedNotice.detail}</span>
          </span>
        ) : (
          <span className="fr-notice-text">
            <strong>Open {opensAt} to {closesAt}</strong>
            <span>Seven days a week</span>
          </span>
        )}
      </div>

      <style>{`
        .fr-notice { position: fixed; top: 0; left: 0; right: 0; z-index: calc(var(--fr-z-nav) + 1); height: var(--announcement-bar-height); display: flex; align-items: center; justify-content: center; background: var(--fr-leaf); color: #FFFFFF; transition: background var(--fr-dur-quick) var(--fr-ease-standard); padding-inline: max(var(--fr-s4), env(safe-area-inset-left)) max(var(--fr-s4), env(safe-area-inset-right)); }
        .fr-notice--closed { background: var(--fr-ink); }
        .fr-notice--closed .fr-notice-text strong { color: var(--fr-mango); }
        .fr-notice-inner { display: flex; align-items: center; gap: var(--fr-s2); min-width: 0; }
        .fr-notice svg { flex-shrink: 0; opacity: 0.85; }
        .fr-notice-text { display: flex; align-items: baseline; gap: var(--fr-s2); min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: var(--fr-font-sans); font-size: 0.8125rem; font-weight: var(--fr-fw-regular); line-height: 1; }
        .fr-notice-text strong { font-weight: var(--fr-fw-bold); }
        .fr-notice-text span { opacity: 0.85; }

        @media (max-width: 480px) {
          .fr-notice-text span { display: none; }
        }
      `}</style>
    </div>
  );
}
