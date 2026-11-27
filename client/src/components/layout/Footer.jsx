import { Link } from 'react-router-dom';
import { STORE_PHONE_DISPLAY, STORE_PHONE_HREF, STORE_WHATSAPP_HREF } from '../../config/constants';

const SHOP_LINKS = [
  { to: '/shop', label: 'Shop all' },
  { to: '/shop?category=fruits', label: 'Fruits' },
  { to: '/shop?category=juices', label: 'Juices' },
  { to: '/shop?category=shakes', label: 'Shakes' },
  { to: '/shop?category=salads', label: 'Salads' },
  { to: '/shop?category=deals', label: 'Deals' }
];

const HELP_LINKS = [
  { to: '/orders', label: 'Track order' },
  { to: '/contact', label: 'Contact' },
  { to: '/faq', label: 'Help and FAQs' },
  { to: '/stores', label: 'Our stores' },
  { to: '/returns', label: 'Returns' }
];

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy' },
  { to: '/terms', label: 'Terms' },
  { to: '/shipping', label: 'Shipping' }
];

export default function Footer() {
  return (
    <footer className="fr-footer">
      <div className="fr-footer-main">
        <div className="fr-footer-col fr-footer-contact">
          <p className="fr-footer-logo">Frioo<span>.</span></p>
          <address className="fr-footer-address">
            Railway Quarters, Allipuram<br />
            Visakhapatnam, Andhra Pradesh 530004<br />
            India
          </address>
          <p className="fr-footer-help">Call or WhatsApp us 24/7 for any question about an order, a product or delivery.</p>
          <a className="fr-footer-line" href={STORE_PHONE_HREF}>{STORE_PHONE_DISPLAY}</a>
          <a className="fr-footer-line" href={STORE_WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
          <a className="fr-footer-line" href="mailto:frioo.trust@gmail.com">frioo.trust@gmail.com</a>
          <p className="fr-footer-note">Delivery within 6 km of the store</p>
        </div>

        <nav className="fr-footer-col" aria-label="Shop">
          <h2 className="fr-footer-heading">Shop</h2>
          <ul className="fr-footer-links">
            {SHOP_LINKS.map(({ to, label }) => (
              <li key={to}><Link to={to}>{label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav className="fr-footer-col" aria-label="Help">
          <h2 className="fr-footer-heading">Help</h2>
          <ul className="fr-footer-links">
            {HELP_LINKS.map(({ to, label }) => (
              <li key={to}><Link to={to}>{label}</Link></li>
            ))}
          </ul>
        </nav>

        <nav className="fr-footer-col" aria-label="Legal">
          <h2 className="fr-footer-heading">Legal</h2>
          <ul className="fr-footer-links">
            {LEGAL_LINKS.map(({ to, label }) => (
              <li key={to}><Link to={to}>{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="fr-footer-bottom">
        <p className="fr-footer-copyright">&copy; {new Date().getFullYear()} Frioo, Visakhapatnam</p>
        <div className="fr-footer-social">
          <a href="https://www.instagram.com/frioo.in" target="_blank" rel="noopener noreferrer" aria-label="Frioo on Instagram">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
          </a>
          <a href="https://www.facebook.com/frioo.in" target="_blank" rel="noopener noreferrer" aria-label="Frioo on Facebook">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
          </a>
        </div>
      </div>

      <style>{`
        .fr-footer { margin-top: auto; background: var(--fr-ink); font-family: var(--fr-font-sans); color: rgba(255, 255, 255, 0.78); }
        .fr-footer-main { max-width: var(--fr-container); margin: 0 auto; padding: var(--fr-s8) var(--fr-s7) var(--fr-s6); display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: var(--fr-s6); }
        .fr-footer-col { display: flex; flex-direction: column; min-width: 0; }

        .fr-footer-logo { font-family: var(--fr-font-display); font-size: 1.75rem; font-weight: 800; letter-spacing: -0.045em; line-height: 1; color: #FFFFFF; margin: 0 0 var(--fr-s4); }
        .fr-footer-logo span { color: var(--fr-mango); }
        .fr-footer-address { font-style: normal; font-size: 0.875rem; line-height: 1.5; margin: 0 0 var(--fr-s3); }
        .fr-footer-help { font-size: 0.875rem; line-height: 1.5; color: #FFFFFF; margin: 0 0 var(--fr-s2); max-width: 36ch; }
        .fr-footer-line { display: flex; align-items: center; min-height: 36px; font-size: 0.9375rem; font-weight: var(--fr-fw-medium); color: #FFFFFF; text-decoration: none; width: fit-content; }
        .fr-footer-line:hover { color: var(--fr-mango); }
        .fr-footer-line:focus-visible { outline: 2px solid var(--fr-mango); outline-offset: 2px; border-radius: 4px; }
        .fr-footer-note { font-size: 0.8125rem; line-height: 1.45; color: rgba(255, 255, 255, 0.6); margin: var(--fr-s2) 0 0; }

        .fr-footer-heading { font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); line-height: 1.2; color: #FFFFFF; margin: 0 0 var(--fr-s3); }
        .fr-footer-links { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
        .fr-footer-links a { display: flex; align-items: center; min-height: 36px; font-size: 0.9375rem; line-height: 1.3; color: rgba(255, 255, 255, 0.78); text-decoration: none; }
        .fr-footer-links a:hover { color: var(--fr-mango); }
        .fr-footer-links a:focus-visible { outline: 2px solid var(--fr-mango); outline-offset: 2px; border-radius: 4px; }

        .fr-footer-bottom { max-width: var(--fr-container); margin: 0 auto; padding: var(--fr-s4) var(--fr-s7); border-top: 1px solid rgba(255, 255, 255, 0.12); display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s4); flex-wrap: wrap; }
        .fr-footer-copyright { font-size: 0.8125rem; line-height: 1.45; color: rgba(255, 255, 255, 0.6); margin: 0; }
        .fr-footer-social { display: flex; align-items: center; gap: var(--fr-s2); }
        .fr-footer-social a { display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; color: rgba(255, 255, 255, 0.78); }
        .fr-footer-social a:hover { color: #FFFFFF; background: rgba(255, 255, 255, 0.08); }
        .fr-footer-social a:focus-visible { outline: 2px solid var(--fr-mango); outline-offset: 2px; }

        @media (max-width: 900px) {
          .fr-footer-main { grid-template-columns: 1fr 1fr; gap: var(--fr-s6) var(--fr-s4); padding: var(--fr-s7) var(--fr-s4) var(--fr-s5); }
          .fr-footer-contact { grid-column: 1 / -1; }
          .fr-footer-bottom { padding: var(--fr-s4) var(--fr-s4) calc(150px + env(safe-area-inset-bottom)); flex-direction: column; align-items: flex-start; gap: var(--fr-s2); }
        }
      `}</style>
    </footer>
  );
}
