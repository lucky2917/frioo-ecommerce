import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../../components/SEO';

export default function AboutUs() {
    return (
        <div className="info-page">
            <SEO
                title="About Frioo — Vizag's Favourite Fresh Fruit & Juice Destination"
                description="Learn about Frioo, Visakhapatnam's most-loved fresh fruit and juice brand. Born in Vizag, we deliver 100% natural fruits, juices, milkshakes & salads daily. Our story, mission & values."
                canonical="/about"
                keywords="about frioo vizag, frioo visakhapatnam, fruit shop vizag story, best juice shop vizag about, fresh fruit brand vizag"
            />
            <div className="info-container">
                <div className="info-header">
                    <h1>About Frioo — Vizag's Fresh Fruit Destination</h1>
                    <p className="subtitle">Fresh fruits, vibrant flavors, healthy living in Visakhapatnam</p>
                </div>

                <div className="info-content">
                    <section className="info-section">
                        <h2>Our Story in Vizag</h2>
                        <p>
                            Frioo was born in the heart of Visakhapatnam with a simple vision: to make healthy living accessible, delicious, and convenient for every family in Vizag.
                            We believe that fresh, nutritious fruits and juices should be a part of everyone's daily routine in Vizag, not a luxury.
                        </p>
                        <p>
                            What started as a small juice bar in Allipuram, Visakhapatnam has grown into Vizag's most trusted source for fresh juices, fruit shakes,
                            salads, and premium fruits. Every product we offer is crafted with care, using only the finest locally-sourced ingredients from Andhra Pradesh.
                        </p>
                    </section>

                    <section className="info-section">
                        <h2>Our Mission in Visakhapatnam</h2>
                        <p>
                            To deliver the perfect blend of taste and nutrition to every household in Vizag through handcrafted products made fresh daily.
                            We're committed to sourcing the best fruits from Andhra Pradesh farms and creating products that fuel healthy, vibrant lives across Visakhapatnam.
                        </p>
                    </section>

                    <section className="info-section">
                        <h2>What We Offer in Vizag</h2>
                        <div className="offerings-grid">
                            <div className="offering-card">
                                <h3>Pure Fruit Juices in Vizag</h3>
                                <p>100% fresh, no additives, no preservatives. Just pure fruit goodness delivered in Visakhapatnam.</p>
                            </div>
                            <div className="offering-card">
                                <h3>Fruit Milkshakes</h3>
                                <p>Creamy, delicious blends that satisfy your cravings while keeping you healthy.</p>
                            </div>
                            <div className="offering-card">
                                <h3>Fresh Salads</h3>
                                <p>Colorful, nutrient-packed salads made from the freshest ingredients.</p>
                            </div>
                            <div className="offering-card">
                                <h3>Fresh Fruits</h3>
                                <p>Premium quality fruits, carefully selected for maximum freshness and flavor.</p>
                            </div>
                        </div>
                    </section>

                    <section className="info-section">
                        <h2>Our Values</h2>
                        <ul className="values-list">
                            <li><strong>Quality First:</strong> We never compromise on ingredient quality</li>
                            <li><strong>Freshness Guaranteed:</strong> Everything is made fresh daily</li>
                            <li><strong>Customer Focus:</strong> Your health and satisfaction drive everything we do</li>
                            <li><strong>Sustainability:</strong> We care about the planet and practice responsible sourcing</li>
                        </ul>
                    </section>

                    <div className="cta-section">
                        <h2>Ready to start your healthy journey?</h2>
                        <Link to="/shop" className="cta-button">Shop Now</Link>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .info-page {
          min-height: 100vh;
          padding: calc(var(--navbar-height-desktop) + var(--fr-s6)) 20px 60px;
          background: linear-gradient(to bottom, var(--fr-surface-2) 0%, #ffffff 100%);
        }

        .info-container {
          max-width: 900px;
          margin: 0 auto;
        }

        .info-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .info-header h1 {
          font-family: var(--fr-font-display);
          font-size: var(--fr-fs-headline);
          font-weight: var(--fr-fw-bold);
          line-height: var(--fr-lh-tight);
          letter-spacing: var(--fr-track-headline);
          color: var(--fr-text);
          margin: 0 0 12px 0;
        }

        .subtitle {
          font-size: var(--fr-fs-lead);
          color: var(--fr-brand);
          font-weight: var(--fr-fw-regular);
        }

        .info-content {
          background: white;
          border-radius: var(--fr-r-surface);
          box-shadow: var(--fr-elev-2);
          padding: 48px;
        }

        .info-section {
          margin-bottom: 48px;
        }

        .info-section:last-child {
          margin-bottom: 0;
        }

        .info-section h2 {
          font-family: var(--fr-font-display);
          font-size: var(--fr-fs-title);
          font-weight: var(--fr-fw-bold);
          line-height: var(--fr-lh-snug);
          letter-spacing: var(--fr-track-headline);
          color: var(--fr-text);
          margin: 0 0 20px 0;
        }

        .info-section p {
          font-size: var(--fr-fs-body);
          line-height: var(--fr-lh-relaxed);
          color: var(--fr-text-2);
          margin: 0 0 16px 0;
        }

        .offerings-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-top: 24px;
        }

        .offering-card {
          background: var(--fr-surface-2);
          padding: 24px;
          border-radius: var(--fr-r-card);
          border: 2px solid var(--fr-line);
        }

        .offering-card h3 {
          font-size: var(--fr-fs-lead);
          font-family: var(--fr-font-display);
          font-weight: var(--fr-fw-bold);
          line-height: var(--fr-lh-snug);
          letter-spacing: var(--fr-track-headline);
          color: var(--fr-text);
          margin: 0 0 12px 0;
        }

        .offering-card p {
          font-size: var(--fr-fs-body);
          color: var(--fr-text-2);
          margin: 0;
        }

        .values-list {
          list-style: none;
          padding: 0;
          margin: 24px 0 0 0;
        }

        .values-list li {
          font-size: var(--fr-fs-body);
          line-height: var(--fr-lh-relaxed);
          color: var(--fr-text-2);
          margin-bottom: 16px;
          padding-left: 32px;
          position: relative;
        }

        .values-list li::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: var(--fr-brand);
          font-weight: var(--fr-fw-bold);
          font-size: var(--fr-fs-title);
        }

        .cta-section {
          margin-top: 48px;
          padding-top: 48px;
          border-top: 2px solid var(--fr-line);
          text-align: center;
        }

        .cta-section h2 {
          font-family: var(--fr-font-display);
          font-size: var(--fr-fs-title);
          font-weight: var(--fr-fw-bold);
          line-height: var(--fr-lh-snug);
          letter-spacing: var(--fr-track-headline);
          color: var(--fr-text);
          margin: 0 0 24px 0;
        }

        .cta-button {
          display: inline-block;
          background: var(--fr-brand);
          color: white;
          padding: 16px 40px;
          border-radius: var(--fr-r-card);
          font-weight: var(--fr-fw-medium);
          font-size: var(--fr-fs-control);
          line-height: var(--fr-lh-control);
          text-decoration: none;
          transition: all 0.3s;
        }

        .cta-button:hover {
          background: var(--fr-brand);
          transform: translateY(-2px);
          box-shadow: var(--fr-elev-2);
        }

        @media (max-width: 768px) {
          .info-page {
            padding: calc(var(--navbar-height-mobile) + var(--fr-s5)) 16px 40px;
          }

          .info-content {
            padding: 32px 24px;
          }

          .offerings-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </div>
    );
}
