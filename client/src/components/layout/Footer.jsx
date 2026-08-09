import { Link } from 'react-router-dom';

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
          <p className="fr-footer-logo">Frioo</p>
          <address className="fr-footer-address">
            Railway Quarters, Allipuram<br />
            Visakhapatnam, Andhra Pradesh 530004<br />
            India
          </address>
          <a className="fr-footer-line" href="tel:+919347043329">+91 93470 43329</a>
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
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
          </a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
          </a>
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" /></svg>
          </a>
        </div>
      </div>

      <style>{`
        .fr-footer { margin-top: auto; background: var(--fr-pear-dark); border-top: none; font-family: var(--fr-font-sans); }
        .fr-footer-main { max-width: var(--fr-container); margin: 0 auto; padding: var(--fr-s5) var(--fr-s7) var(--fr-s4); display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: var(--fr-s4) var(--fr-s6); }
        .fr-footer-col { display: flex; flex-direction: column; min-width: 0; }

        .fr-footer-logo { font-family: var(--fr-font-hero); font-style: italic; font-size: var(--fr-fs-lead); font-weight: 400; line-height: 1.1; color: var(--fr-pear-soft); margin: 0 0 6px; }
        .fr-footer-address { font-style: normal; font-size: 0.8125rem; font-weight: var(--fr-fw-regular); line-height: 1.45; color: rgba(243, 248, 230, 0.76); margin: 0 0 6px; }
        .fr-footer-line { display: block; font-size: 0.8125rem; font-weight: var(--fr-fw-medium); line-height: 1.5; color: var(--fr-pear-soft); text-decoration: none; width: fit-content; }
        .fr-footer-line:hover { text-decoration: underline; text-underline-offset: 3px; }
        .fr-footer-line:focus-visible { outline: 2px solid var(--fr-pear); outline-offset: 2px; border-radius: 3px; }
        .fr-footer-note { font-size: var(--fr-fs-label); font-weight: var(--fr-fw-regular); line-height: 1.45; color: rgba(243, 248, 230, 0.58); margin: 6px 0 0; }

        .fr-footer-heading { font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-4); margin: 0 0 var(--fr-s3); }
        .fr-footer-links { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
        .fr-footer-links a { font-size: 0.8125rem; font-weight: var(--fr-fw-regular); line-height: 1.45; color: rgba(243, 248, 230, 0.78); text-decoration: none; }
        .fr-footer-links a:hover { color: #FFFDF6; text-decoration: underline; text-underline-offset: 3px; }
        .fr-footer-links a:focus-visible { outline: 2px solid var(--fr-pear); outline-offset: 2px; border-radius: 3px; }

        .fr-footer-bottom { max-width: var(--fr-container); margin: 0 auto; padding: var(--fr-s3) var(--fr-s7); border-top: 1px solid rgba(228, 239, 200, 0.16); display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s4); flex-wrap: wrap; }
        .fr-footer-copyright { font-size: var(--fr-fs-label); font-weight: var(--fr-fw-regular); line-height: 1.45; color: rgba(243, 248, 230, 0.58); margin: 0; }
        .fr-footer-social { display: flex; align-items: center; gap: var(--fr-s4); }
        .fr-footer-social a { display: inline-flex; color: rgba(243, 248, 230, 0.62); }
        .fr-footer-social a:hover { color: #FFFDF6; }
        .fr-footer-social a:focus-visible { outline: 2px solid var(--fr-pear); outline-offset: 3px; border-radius: 3px; }

        @media (max-width: 900px) {
          .fr-footer-main { grid-template-columns: 1fr 1fr; gap: var(--fr-s4); padding: var(--fr-s5) var(--fr-s5) var(--fr-s4); }
          .fr-footer-contact { grid-column: 1 / -1; }
          .fr-footer-bottom { padding: var(--fr-s3) var(--fr-s5); }
        }

        @media (max-width: 520px) {
          .fr-footer-bottom { flex-direction: column; align-items: flex-start; gap: var(--fr-s3); }
        }
      `}</style>
    </footer>
  );
}
