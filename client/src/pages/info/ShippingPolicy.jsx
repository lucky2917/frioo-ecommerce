import React from 'react';
import SEO from '../../components/SEO';
import { useStoreSettings } from '../../context/store-settings-context';
import { formatOpeningHours } from '../../utils/storeHours';
import { MIN_CART_VALUE } from '../../config/constants';

export default function ShippingPolicy() {
  const { settings, loaded } = useStoreSettings();
  const { deliveryFee, freeDeliveryThreshold } = settings;

  return (
    <div className="legal-page">
      <SEO
        title="Shipping & Delivery Policy — Fruit Delivery in Vizag"
        description="Frioo's shipping and delivery policy for Visakhapatnam. Delivery charges, timings and coverage for Frioo in Visakhapatnam. 30-60 min delivery within a 6 km radius in Vizag."
        canonical="/shipping"
        keywords="frioo delivery vizag, fruit delivery charges vizag, frioo shipping visakhapatnam, free delivery fruits vizag"
      />
      <div className="legal-container">
        <h1>Shipping & Delivery Policy</h1>
        <p className="updated">Last updated: December 22, 2025</p>

        <section>
          <h2>1. Delivery Areas</h2>
          <p>We currently deliver within a 6km radius of our Allipuram store in Visakhapatnam (Vizag). Check your delivery area at checkout.</p>
        </section>

        <section>
          <h2>2. Delivery Times</h2>
          <p>Standard delivery: 30-60 minutes during kitchen hours{loaded ? ` (${formatOpeningHours(settings)})` : ''}. Orders placed before 9:00 PM are delivered the same day.</p>
        </section>

        <section>
          <h2>3. Delivery Charges</h2>
          <ul>
            <li>Free delivery on orders of ₹{freeDeliveryThreshold} or more</li>
            <li>₹{deliveryFee} delivery fee for orders below ₹{freeDeliveryThreshold}</li>
            <li>Minimum order for delivery: ₹{MIN_CART_VALUE}</li>
          </ul>
        </section>

        <section>
          <h2>4. Order Tracking</h2>
          <p>Track your order in real-time through our website or mobile app. You'll receive SMS updates at each stage.</p>
        </section>

        <section>
          <h2>5. Pickup Option</h2>
          <p>Choose store pickup for no additional charges. Orders are ready for pickup within 15-20 minutes.</p>
        </section>

        <section>
          <h2>6. Delivery Issues</h2>
          <p>If you experience delivery issues, contact us at +91 9347043329 or frioo.trust@gmail.com</p>
        </section>
      </div>

      <style>{`
        .legal-page {
          min-height: 100vh;
          padding: calc(var(--navbar-height-desktop) + var(--fr-s6)) var(--fr-s5) var(--fr-s9);
          background: var(--fr-canvas);
        }
        .legal-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          padding: var(--fr-s8);
          border-radius: var(--fr-r-surface);
          box-shadow: var(--fr-elev-1);
        }
        .legal-container h1 {
          font-family: var(--fr-font-display);
          font-size: var(--fr-fs-headline);
          font-weight: var(--fr-fw-bold);
          line-height: var(--fr-lh-tight);
          letter-spacing: var(--fr-track-headline);
          color: var(--fr-text);
          margin: 0 0 var(--fr-s3) 0;
        }
        .legal-container .updated {
          color: var(--fr-text-3);
          font-family: var(--fr-font-sans);
          font-size: var(--fr-fs-caption);
          font-weight: var(--fr-fw-regular);
          line-height: var(--fr-lh-normal);
          margin: 0 0 var(--fr-s6) 0;
        }
        .legal-container section {
          margin-bottom: var(--fr-s6);
        }
        .legal-container h2 {
          font-family: var(--fr-font-display);
          font-size: var(--fr-fs-title);
          font-weight: var(--fr-fw-bold);
          line-height: var(--fr-lh-snug);
          letter-spacing: var(--fr-track-headline);
          color: var(--fr-text);
          margin: 0 0 var(--fr-s4) 0;
        }
        .legal-container p,
        .legal-container li {
          font-family: var(--fr-font-sans);
          font-size: var(--fr-fs-body);
          font-weight: var(--fr-fw-regular);
          line-height: var(--fr-lh-relaxed);
          color: var(--fr-text-2);
        }
        .legal-container ul {
          padding-left: var(--fr-s5);
        }
        @media (max-width: 768px) {
          .legal-page { padding: calc(var(--navbar-height-mobile) + var(--fr-s5)) var(--fr-s4) var(--fr-s7); }
          .legal-container { padding: var(--fr-s5); }
        }
      `}</style>
    </div>
  );
}
