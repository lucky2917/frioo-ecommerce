import { PhoneIcon, WhatsAppIcon } from '../contact/ContactIcons';
import { STORE_PHONE_DISPLAY, STORE_PHONE_HREF, STORE_WHATSAPP_HREF } from '../../config/constants';

export default function ContactDock() {
  return (
    <aside className="fr-dock" aria-label="Contact the store, open 24/7">
      <p className="fr-dock-note">
        <strong>Help, 24/7</strong>
        <span>We answer straight away</span>
      </p>
      <span className="fr-dock-tag" aria-hidden="true">24/7</span>
      <div className="fr-dock-actions">
        <a className="fr-dock-btn fr-dock-wa" href={STORE_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" aria-label="Message Frioo on WhatsApp">
          <WhatsAppIcon size={22} />
          <span className="fr-dock-label">WhatsApp</span>
        </a>
        <a className="fr-dock-btn fr-dock-call" href={STORE_PHONE_HREF} aria-label={`Call Frioo on ${STORE_PHONE_DISPLAY}`}>
          <PhoneIcon size={20} />
          <span className="fr-dock-label">Call</span>
        </a>
      </div>

      <style>{`
        .fr-dock { position: fixed; z-index: var(--fr-z-cta); right: max(var(--fr-s5), env(safe-area-inset-right)); bottom: calc(var(--fr-s5) + env(safe-area-inset-bottom)); display: flex; align-items: center; gap: var(--fr-s4); padding: 6px 6px 6px var(--fr-s5); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-pill); box-shadow: var(--fr-elev-3); }
        .fr-dock-note { display: flex; flex-direction: column; gap: 2px; margin: 0; font-family: var(--fr-font-sans); line-height: 1.15; }
        .fr-dock-note strong { font-size: 0.9375rem; font-weight: var(--fr-fw-bold); color: var(--fr-text); }
        .fr-dock-note span { font-size: 0.75rem; color: var(--fr-text-3); }
        .fr-dock-tag { display: none; }
        .fr-dock-actions { display: flex; gap: 6px; }
        .fr-dock-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--fr-s2); min-height: 48px; padding: 0 var(--fr-s5); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); color: #FFFFFF; text-decoration: none; transition: background var(--fr-dur-quick) var(--fr-ease-standard), transform var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-dock-wa { background: var(--fr-whatsapp); }
        .fr-dock-wa:hover { background: var(--fr-whatsapp-press); }
        .fr-dock-call { background: var(--fr-leaf); }
        .fr-dock-call:hover { background: var(--fr-leaf-press); }
        .fr-dock-btn:focus-visible { outline: 3px solid var(--fr-mango); outline-offset: 2px; }

        @media (max-width: 900px) {
          .fr-dock { right: max(var(--fr-s3), env(safe-area-inset-right)); bottom: calc(var(--fr-s4) + env(safe-area-inset-bottom)); flex-direction: column; gap: 0; padding: 0; background: none; border: none; box-shadow: none; }
          .fr-dock-note { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
          .fr-dock-tag { display: block; position: relative; z-index: 1; margin-bottom: -10px; padding: 4px 8px; background: var(--fr-mango); color: var(--fr-ink); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: 0.6875rem; font-weight: 800; line-height: 1; box-shadow: 0 2px 6px rgba(16, 42, 30, 0.2); }
          .fr-dock-actions { flex-direction: column; gap: 10px; }
          .fr-dock-btn { width: 54px; height: 54px; min-height: 0; padding: 0; box-shadow: 0 10px 24px -8px rgba(16, 42, 30, 0.45), 0 0 0 3px var(--fr-surface); }
          .fr-dock-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
          body:has(.pd-actions) .fr-dock,
          body:has(.cart-mobilebar) .fr-dock { bottom: calc(96px + env(safe-area-inset-bottom)); }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-dock-btn { transition: none; }
        }
      `}</style>
    </aside>
  );
}
