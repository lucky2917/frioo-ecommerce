import { PhoneIcon, WhatsAppIcon } from '../contact/ContactIcons';
import { STORE_PHONE_DISPLAY, STORE_PHONE_HREF, STORE_WHATSAPP_HREF } from '../../config/constants';

export default function ClosingBand() {
  return (
    <section className="fr-sec fr-help" aria-labelledby="fr-help-title">
      <div className="fr-wrap">
        <div className="fr-help-panel">
          <div className="fr-help-text">
            <p className="fr-help-badge">Open 24/7 for calls and WhatsApp</p>
            <h2 className="fr-help-title" id="fr-help-title">Talk to the store, any time</h2>
            <p className="fr-help-body">
              Questions about an order, a product, delivery or what is fresh today? Call or WhatsApp us, day or night, and someone answers straight away.
            </p>
          </div>
          <div className="fr-help-actions">
            <a href={STORE_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="fr-help-btn fr-help-wa">
              <WhatsAppIcon size={22} />
              Chat on WhatsApp
            </a>
            <a href={STORE_PHONE_HREF} className="fr-help-btn fr-help-call">
              <PhoneIcon size={20} />
              Call {STORE_PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .fr-help-panel { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: var(--fr-s7); align-items: center; padding: var(--fr-s8); background: var(--fr-leaf); color: var(--fr-on-brand); border-radius: var(--fr-r-surface); }
        .fr-help-badge { display: inline-block; margin: 0 0 var(--fr-s4); padding: 6px 12px; background: var(--fr-mango); color: var(--fr-ink); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: 0.8125rem; font-weight: var(--fr-fw-bold); line-height: 1.2; }
        .fr-help-title { font-family: var(--fr-font-display); font-size: clamp(1.75rem, 1.2rem + 2.4vw, 2.75rem); font-weight: 800; line-height: 1.02; letter-spacing: -0.035em; color: #FFFFFF; margin: 0 0 var(--fr-s3); text-wrap: balance; }
        .fr-help-body { font-family: var(--fr-font-sans); font-size: 1rem; line-height: 1.55; color: rgba(255, 255, 255, 0.86); margin: 0; max-width: 48ch; }
        .fr-help-actions { display: flex; flex-direction: column; gap: var(--fr-s3); }
        .fr-help-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--fr-s3); min-height: 56px; padding: 0 var(--fr-s5); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: 1rem; font-weight: var(--fr-fw-bold); text-decoration: none; font-variant-numeric: tabular-nums; transition: background var(--fr-dur-quick) var(--fr-ease-standard); }
        .fr-help-wa { background: var(--fr-whatsapp); color: #FFFFFF; }
        .fr-help-wa:hover { background: var(--fr-whatsapp-press); }
        .fr-help-call { background: #FFFFFF; color: var(--fr-ink); }
        .fr-help-call:hover { background: var(--fr-leaf-tint); }
        .fr-help-btn:focus-visible { outline: 3px solid var(--fr-mango); outline-offset: 2px; }

        @media (max-width: 900px) {
          .fr-help-panel { grid-template-columns: 1fr; gap: var(--fr-s6); padding: var(--fr-s6) var(--fr-s5); }
        }

        @media (prefers-reduced-motion: reduce) {
          .fr-help-btn { transition: none; }
        }
      `}</style>
    </section>
  );
}
