import React, { useEffect, useState, useMemo } from 'react';
import { useCommitFeedback } from '../hooks/useCommitFeedback';
import { getStockState } from '../utils/productFacts';
import { useParams, Link } from 'react-router-dom';
import SEO from '../components/SEO';
import FetchError from '../components/FetchError';
import VideoModal from '../components/shop/VideoModal';
import ProductCard from '../components/shop/ProductCard';
import { MAX_DELIVERY_RANGE_KM, MAX_TAKEAWAY_RANGE_KM, MIN_CART_VALUE } from '../config/constants';
import { notify } from '../lib/feedbackStore';
import { logger } from '../utils/logger';

import { useCart } from '../context/cart-context';
import { useStoreSettings } from '../context/store-settings-context';
import { useProduct } from '../hooks/useProduct';

const WEIGHT_OPTIONS = [
  { label: '250g', multiplier: 0.25 },
  { label: '500g', multiplier: 0.50 },
  { label: '1kg', multiplier: 1.0 }
];

const MAX_QTY = 20;

const rotateByOffset = (items, offset) => {
  if (items.length === 0) return items;
  const shift = offset % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
};

const gram = (v) => (typeof v === 'number' ? `${v}g` : v);
const isMeaningful = (v) => {
  if (v === null || v === undefined || v === '') return false;
  const num = typeof v === 'number' ? v : parseFloat(v);
  return Number.isNaN(num) ? String(v).trim().length > 0 : num > 0;
};

const FACT_ICONS = {
  range: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 6h11v9H1z" /><path d="M12 9h4.5L21 12.5V15h-9z" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" />
    </svg>
  ),
  pickup: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 8h12l-1 12H7z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  ),
  minimum: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 5h9" /><path d="M7 9h9" /><path d="M11 5c3 0 4.5 1.4 4.5 3.6S14 12.4 11 12.4H7l7 6.6" />
    </svg>
  )
};

const DELIVERY_FACTS = [
  { key: 'range', label: `Delivery within ${MAX_DELIVERY_RANGE_KM} km`, detail: 'From our Allipuram kitchen' },
  { key: 'pickup', label: `Pickup up to ${MAX_TAKEAWAY_RANGE_KM} km`, detail: 'Collect from the counter' },
  { key: 'minimum', label: `Orders from ₹${MIN_CART_VALUE}`, detail: 'Minimum basket for delivery' }
];

export default function ProductDetails() {
  const { addToCart } = useCart();
  const { accepting = true, isCategoryUnavailable } = useStoreSettings();
  const { id } = useParams();
  const { product, products, loading, error, refetch } = useProduct(id);

  const [selectedImage, setSelectedImage] = useState(0);
  const [showPrepVideo, setShowPrepVideo] = useState(false);

  const [qty, setQty] = useState(1);
  const { committed, commit } = useCommitFeedback();
  const [selectedWeight, setSelectedWeight] = useState(null);
  const [selectedExclusions, setSelectedExclusions] = useState([]);
  const [removedIngredients, setRemovedIngredients] = useState([]);

  const [initializedProductId, setInitializedProductId] = useState(null);
  if (product && product.id !== initializedProductId) {
    setInitializedProductId(product.id);
    setQty(1);
    setSelectedImage(0);
    setSelectedExclusions([]);
    setRemovedIngredients([]);
    setSelectedWeight(product.category === 'Fresh Fruit' && product.unit === 'kg' ? WEIGHT_OPTIONS[2] : null);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const others = products.filter(p => p.id !== product.id);
    const sameCategory = others.filter(p => p.category === product.category);
    const otherCategories = others
      .filter(p => p.category !== product.category)
      .sort((a, b) => a.id - b.id);
    const variedOthers = rotateByOffset(otherCategories, product.id);
    return [...sameCategory, ...variedOthers].slice(0, 4);
  }, [products, product]);

  const currentPrice = useMemo(() => {
    if (!product) return 0;
    let base = product.price_cents / 100;
    if (selectedWeight) base *= selectedWeight.multiplier;
    return base;
  }, [product, selectedWeight]);

  const toggleExclusion = (item) => {
    setSelectedExclusions(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  const toggleIngredient = (item) => {
    setRemovedIngredients(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  if (loading) return (
    <div className="pd-page">
      <div className="pd-shell">
        <div className="pd-grid">
          <div className="pd-skel-media" />
          <div className="pd-skel-lines">
            <div className="pd-skel-line pd-skel-40" />
            <div className="pd-skel-line pd-skel-70" />
            <div className="pd-skel-line pd-skel-30" />
            <div className="pd-skel-line" />
            <div className="pd-skel-line" />
            <div className="pd-skel-btn" />
          </div>
        </div>
      </div>
      <style>{pdSkeletonStyles}</style>
    </div>
  );

  if (error) return (
    <div className="pd-page">
      <div className="pd-message">
        <FetchError message="We couldn't load this product. Please check your connection and try again." onRetry={refetch} />
        <Link to="/shop" className="pd-back">Return to shop</Link>
      </div>
      <style>{pdMessageStyles}</style>
    </div>
  );

  if (!product) return (
    <div className="pd-page">
      <div className="pd-message">
        <h2 className="pd-notfound">Product not found</h2>
        <p className="pd-notfound-sub">It may have sold out or been taken off the list.</p>
        <Link to="/shop" className="pd-back">Return to shop</Link>
      </div>
      <style>{pdMessageStyles}</style>
    </div>
  );

  const images = product.images?.length > 0 ? product.images : [];
  const hasDiscount = product.discount > 0;
  const oldPrice = hasDiscount ? Math.round(currentPrice / (1 - product.discount / 100)) : null;
  const unitSuffix = product.unit === 'kg' ? '/ kg' : product.unit === 'item' ? 'each' : product.unit ? `/ ${product.unit}` : '';
  const stockState = getStockState(product);
  const soldOut = stockState?.available === false;
  const sectionOff = isCategoryUnavailable ? isCategoryUnavailable(product.category) : false;
  const blocked = soldOut || sectionOff || !accepting;
  const blockedLabel = sectionOff ? 'Section unavailable' : !accepting ? 'Store closed' : 'Out of stock';

  const nutrition = product.nutrition || {};
  const nutritionItems = [
    { label: 'Calories', display: nutrition.calories, raw: nutrition.calories },
    { label: 'Protein', display: gram(nutrition.protein), raw: nutrition.protein },
    { label: 'Carbs', display: gram(nutrition.carbs), raw: nutrition.carbs },
    { label: 'Fat', display: gram(nutrition.fat), raw: nutrition.fat },
  ].filter(n => isMeaningful(n.raw));

  const hasOptions = Boolean(selectedWeight) || product.nutrition?.exclusions?.length > 0 || product.nutrition?.ingredients?.length > 0;

  const handleAddToCart = () => {
    if (blocked) return;

    let finalPrice = product.price_cents / 100;
    let variantLabel = 'Standard';

    if (selectedWeight) {
      finalPrice = finalPrice * selectedWeight.multiplier;
      variantLabel = selectedWeight.label;
    }

    const customization = {
      exclusions: selectedExclusions,
      removedIngredients: removedIngredients
    };

    for (let i = 0; i < qty; i++) {
      addToCart(product, variantLabel, finalPrice, customization);
    }

    commit();
  };

  const shareProduct = async () => {
    const url = `https://frioo.in/product/${product.id}`;
    const text = product.description
      ? `${product.description.slice(0, 120)}`
      : `Fresh ${product.category} from Frioo, Visakhapatnam.`;

    if (navigator.share) {
      try {
        await navigator.share({ title: product.title, text, url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
        logger.warn('Native share unavailable, falling back to clipboard', err);
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      notify.success('Link copied');
    } catch {
      notify.info(`Copy this link to share: ${url}`);
    }
  };

  const stepImage = (direction) => {
    if (images.length < 2) return;
    setSelectedImage(prev => (prev + direction + images.length) % images.length);
  };

  return (
    <div className="pd-page">
      <SEO
        title={`${product.title} — Fresh ${product.category} in Vizag`}
        description={`Order ${product.title} from Frioo in Visakhapatnam. ${product.description?.substring(0, 120)}. Fresh, 100% natural. Delivery in Vizag.`}
        canonical={`/product/${product.id}`}
        keywords={`${product.title} vizag, ${product.category} vizag, buy ${product.title} online vizag, fresh ${product.category} visakhapatnam`}
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Product",
              "name": product.title,
              "description": product.description,
              "image": product.images?.[0],
              "url": `https://frioo.in/product/${product.id}`,
              "sku": `FRIOO-${product.id}`,
              "brand": { "@type": "Brand", "name": "Frioo" },
              "category": product.category,
              "offers": {
                "@type": "Offer",
                "price": (product.price_cents / 100).toFixed(2),
                "priceCurrency": "INR",
                "availability": soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
                "url": `https://frioo.in/product/${product.id}`,
                "seller": { "@type": "Organization", "name": "Frioo" },
                "priceValidUntil": new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
              }
            },
            {
              "@type": "BreadcrumbList",
              "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://frioo.in/" },
                { "@type": "ListItem", "position": 2, "name": "Shop", "item": "https://frioo.in/shop" },
                { "@type": "ListItem", "position": 3, "name": product.title, "item": `https://frioo.in/product/${product.id}` }
              ]
            }
          ]
        }}
      />

      <main className="pd-shell">
        <nav className="pd-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to="/shop">Shop</Link><span aria-hidden="true">/</span>
          <span className="pd-crumb-current" aria-current="page">{product.title}</span>
        </nav>

        <div className="pd-grid">
          <div className="pd-gallery">
            <div className="pd-gallery-sticky">
              <div className="pd-frame">
                {images[selectedImage]
                  ? <img src={images[selectedImage]} alt={product.title} className="pd-frame-img" fetchPriority="high" decoding="async" />
                  : <span className="pd-noimg">No photo yet</span>}

                {hasDiscount && <span className="pd-badge">Save {product.discount}%</span>}
                {soldOut && <span className="pd-badge pd-badge-out">Out of stock</span>}

                {images.length > 1 && (
                  <>
                    <button type="button" className="pd-nav pd-nav-prev" onClick={() => stepImage(-1)} aria-label="Previous image">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
                    </button>
                    <button type="button" className="pd-nav pd-nav-next" onClick={() => stepImage(1)} aria-label="Next image">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6" /></svg>
                    </button>
                    <span className="pd-counter">{selectedImage + 1} / {images.length}</span>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="pd-thumbs">
                  {images.map((img, idx) => (
                    <button key={idx} className={`pd-thumb${selectedImage === idx ? ' pd-thumb-on' : ''}`} onClick={() => setSelectedImage(idx)} aria-label={`View image ${idx + 1}`} aria-pressed={selectedImage === idx}>
                      <img loading="lazy" decoding="async" src={img} alt="" />
                    </button>
                  ))}
                </div>
              )}

              {product.video_url && (
                <button className="pd-watch" onClick={() => setShowPrepVideo(true)}>
                  <span className="pd-watch-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                  </span>
                  <span className="pd-watch-text">
                    <strong>Watch how it&apos;s made</strong>
                    <span>Exactly what you&apos;ll receive</span>
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="pd-details">
            <div className="pd-headrow">
              <p className="pd-cat">{product.category}</p>
              <button type="button" className="pd-share" onClick={shareProduct} aria-label={`Share ${product.title}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                <span>Share</span>
              </button>
            </div>
            <h1 className="pd-title">{product.title}</h1>

            <div className="pd-price-block">
              <div className="pd-price-row">
                <span className="pd-price">&#8377;{currentPrice.toFixed(0)}</span>
                {oldPrice && <span className="pd-old">&#8377;{oldPrice}</span>}
                <span className="pd-unit">{selectedWeight ? `/ ${selectedWeight.label}` : unitSuffix}</span>
              </div>
              {stockState && (
                <div className={`pd-stock pd-stock--${stockState.code}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {stockState.available ? <path d="M20 6 9 17l-5-5" /> : <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>}
                  </svg>
                  {stockState.label}
                </div>
              )}
            </div>

            {product.description && <p className="pd-desc">{product.description}</p>}

            {hasOptions && (
              <div className="pd-options">
                {selectedWeight && (
                  <div className="pd-opt-group">
                    <span className="pd-opt-label">Pack size</span>
                    <div className="pd-opt-pills">
                      {WEIGHT_OPTIONS.map(opt => (
                        <button key={opt.label} className={`pd-pill${selectedWeight.label === opt.label ? ' pd-pill-on' : ''}`} onClick={() => setSelectedWeight(opt)} aria-pressed={selectedWeight.label === opt.label}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                )}

                {product.nutrition?.exclusions?.length > 0 && (
                  <div className="pd-opt-group">
                    <span className="pd-opt-label">Want to remove any?</span>
                    <div className="pd-opt-pills">
                      {product.nutrition.exclusions.map(item => (
                        <button key={item} className={`pd-pill${selectedExclusions.includes(item) ? ' pd-pill-on' : ''}`} onClick={() => toggleExclusion(item)} aria-pressed={selectedExclusions.includes(item)}>{selectedExclusions.includes(item) ? 'No ' : ''}{item}</button>
                      ))}
                    </div>
                  </div>
                )}

                {product.nutrition?.ingredients?.length > 0 && (
                  <div className="pd-opt-group">
                    <span className="pd-opt-label">Customize ingredients</span>
                    <div className="pd-opt-pills">
                      {product.nutrition.ingredients.map(item => (
                        <button key={item} className={`pd-pill${removedIngredients.includes(item) ? ' pd-pill-on' : ''}`} onClick={() => toggleIngredient(item)} aria-pressed={removedIngredients.includes(item)}>No {item}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="pd-actions">
              <div className="pd-qty">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={blocked || qty <= 1} aria-label="Decrease quantity">&minus;</button>
                <span aria-live="polite">{qty}</span>
                <button onClick={() => setQty(q => Math.min(MAX_QTY, q + 1))} disabled={blocked || qty >= MAX_QTY} aria-label="Increase quantity">+</button>
              </div>
              <button className={`pd-add${committed ? ' pd-add-done' : ''}`} onClick={handleAddToCart} aria-disabled={blocked}>
                {blocked ? blockedLabel : committed ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    Added
                  </>
                ) : <>Add to cart &middot; &#8377;{(currentPrice * qty).toFixed(0)}</>}
              </button>
              <span className="fr-sr-only" aria-live="polite">{committed ? `${qty} ${product.title} added to cart.` : ''}</span>
            </div>

            <ul className="pd-facts">
              {DELIVERY_FACTS.map(({ key, label, detail }) => (
                <li className="pd-fact" key={key}>
                  <span className="pd-fact-label">
                    <span className="pd-fact-icon">{FACT_ICONS[key]}</span>
                    {label}
                  </span>
                  <span className="pd-fact-detail">{detail}</span>
                </li>
              ))}
            </ul>

            {(product.perfect_for || nutritionItems.length > 0) && (
              <div className="pd-support">
                {product.perfect_for && (
                  <div className="pd-support-block">
                    <h2 className="pd-support-title">Good for</h2>
                    <p className="pd-support-text">{product.perfect_for}</p>
                  </div>
                )}

                {nutritionItems.length > 0 && (
                  <div className="pd-support-block">
                    <h2 className="pd-support-title">Nutrition</h2>
                    <div className="pd-nutri">
                      {nutritionItems.map(n => (
                        <div key={n.label} className="pd-nutri-item">
                          <strong>{n.display}</strong>
                          <span>{n.label}</span>
                        </div>
                      ))}
                    </div>
                    <p className="pd-nutri-note">Per 100g / 100ml.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="pd-related" aria-label="Related products">
            <h2 className="pd-related-title">These also go well</h2>
            <div className="pd-related-grid">
              {relatedProducts.map(p => <ProductCard key={p.id} product={p} onAdd={addToCart} />)}
            </div>
          </section>
        )}
      </main>

      {showPrepVideo && product.video_url && <VideoModal videoUrl={product.video_url} onClose={() => setShowPrepVideo(false)} />}

      <style>{`
        .pd-page { min-height: 100vh; padding-top: var(--navbar-height-mobile); background-color: var(--fr-pear-soft); background-image: radial-gradient(120% 80% at 12% 0%, #FFFFFF 0%, rgba(255, 255, 255, 0) 58%), linear-gradient(168deg, var(--fr-pear-soft) 0%, var(--fr-pear) 46%, var(--fr-pear-deep) 100%); background-attachment: fixed; }
        @media (min-width: 901px) { .pd-page { padding-top: var(--navbar-height-desktop); } }
        .pd-shell { max-width: var(--fr-container); margin: 0 auto; padding: var(--fr-s4) var(--fr-s7) var(--fr-s8); }

        .pd-crumbs { display: flex; align-items: center; gap: 6px; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-regular); line-height: 1.4; color: var(--fr-text-3); margin-bottom: var(--fr-s4); flex-wrap: wrap; }
        .pd-crumbs a { color: var(--fr-text-2); text-decoration: none; }
        .pd-crumbs a:hover { color: var(--fr-text); text-decoration: underline; text-underline-offset: 3px; }
        .pd-crumbs a:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; border-radius: 3px; }
        .pd-crumb-current { color: var(--fr-text); }

        .pd-grid { display: grid; grid-template-columns: minmax(0, 384px) minmax(0, 1fr); gap: clamp(var(--fr-s5), 3vw, var(--fr-s7)); align-items: start; }

        .pd-gallery-sticky { position: sticky; top: calc(var(--navbar-height-desktop) + var(--fr-s4)); display: flex; flex-direction: column; gap: var(--fr-s2); }
        .pd-frame { position: relative; aspect-ratio: 1 / 1; max-height: calc(100svh - var(--navbar-height-desktop) - 168px); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-card); overflow: hidden; }
        .pd-noimg { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); color: var(--fr-text-3); }
        .pd-frame-img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .pd-badge { position: absolute; top: var(--fr-s3); left: var(--fr-s3); background: var(--fr-warm); color: var(--fr-on-brand); font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: 0.06em; text-transform: uppercase; padding: 6px 9px; border-radius: var(--fr-r-pill); }
        .pd-badge-out { top: auto; bottom: var(--fr-s3); background: var(--fr-text); }
        .pd-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center; background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-pill); color: var(--fr-text); cursor: pointer; box-shadow: var(--fr-elev-1); }
        .pd-nav-prev { left: var(--fr-s3); }
        .pd-nav-next { right: var(--fr-s3); }
        .pd-nav:hover { border-color: var(--fr-brand); }
        .pd-nav:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }
        .pd-counter { position: absolute; bottom: var(--fr-s3); right: var(--fr-s3); padding: 3px 9px; border-radius: var(--fr-r-pill); background: rgba(21, 21, 15, 0.72); color: #FFFFFF; font-family: var(--fr-font-numeric); font-size: 0.6875rem; font-variant-numeric: tabular-nums; }
        .pd-thumbs { display: flex; gap: 6px; flex-wrap: wrap; }
        .pd-thumb { width: 54px; height: 54px; padding: 0; border: 1px solid var(--fr-line); border-radius: var(--fr-r-control); overflow: hidden; background: var(--fr-surface-2); cursor: pointer; }
        .pd-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .pd-thumb-on { border-color: var(--fr-text); }
        .pd-thumb:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }
        .pd-watch { display: flex; align-items: center; gap: var(--fr-s3); padding: 10px var(--fr-s4); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-control); cursor: pointer; text-align: left; transition: border-color var(--fr-dur-quick) var(--fr-ease-standard); }
        .pd-watch:hover { border-color: var(--fr-text); }
        .pd-watch:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }
        .pd-watch-icon { width: 30px; height: 30px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; background: var(--fr-pear); color: var(--fr-text); border-radius: var(--fr-r-pill); }
        .pd-watch-text { display: flex; flex-direction: column; }
        .pd-watch-text strong { font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); line-height: 1.35; color: var(--fr-text); }
        .pd-watch-text span { font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-regular); line-height: 1.35; color: var(--fr-text-3); }

        .pd-details { display: flex; flex-direction: column; max-width: 640px; }
        .pd-headrow { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--fr-s4); }
        .pd-share { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 var(--fr-s3); background: none; border: 1px solid var(--fr-line); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-medium); line-height: 1; color: var(--fr-text-2); cursor: pointer; flex-shrink: 0; transition: border-color var(--fr-dur-quick) var(--fr-ease-standard), color var(--fr-dur-quick) var(--fr-ease-standard); }
        .pd-share:hover { border-color: var(--fr-text); color: var(--fr-text); }
        .pd-share:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 3px; }
        .pd-cat { font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-deep); margin: 0 0 var(--fr-s3); }
        .pd-title { font-family: var(--fr-font-hero); font-style: italic; font-size: clamp(1.625rem, 2.6vw, 2rem); font-weight: 400; line-height: 1.14; letter-spacing: -0.01em; color: var(--fr-text); margin: 0 0 var(--fr-s3); }

        .pd-price-block { display: flex; flex-direction: column; gap: 2px; padding-bottom: var(--fr-s3); border-bottom: 1px solid var(--fr-line); margin-bottom: var(--fr-s3); }
        .pd-price-row { display: flex; align-items: baseline; gap: var(--fr-s3); flex-wrap: wrap; }
        .pd-price { font-family: var(--fr-font-numeric); font-size: 1.75rem; font-weight: 700; line-height: 1.1; letter-spacing: -0.03em; color: var(--fr-text); font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'lnum' 1; }
        .pd-old { font-family: var(--fr-font-numeric); font-size: var(--fr-fs-caption); font-weight: 500; line-height: 1.4; color: var(--fr-text-3); text-decoration: line-through; text-decoration-thickness: 1px; font-variant-numeric: tabular-nums; }
        .pd-unit { font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-regular); line-height: 1.4; color: var(--fr-text-3); }
        .pd-stock { display: inline-flex; align-items: center; gap: 6px; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-medium); line-height: 1.4; margin-top: 6px; }
        .pd-stock--in { color: var(--fr-success); }
        .pd-stock--out { color: var(--fr-text-3); }
        .pd-desc { font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-regular); line-height: 1.55; color: var(--fr-text-2); margin: 0 0 var(--fr-s3); max-width: 56ch; }

        .pd-options { display: flex; flex-direction: column; gap: var(--fr-s3); margin-bottom: var(--fr-s3); }
        .pd-opt-group { display: flex; flex-direction: column; gap: 8px; }
        .pd-opt-label { font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-text-3); }
        .pd-opt-pills { display: flex; flex-wrap: wrap; gap: 6px; }
        .pd-pill { min-height: 36px; padding: 0 var(--fr-s4); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); line-height: 1; color: var(--fr-text-2); cursor: pointer; transition: border-color var(--fr-dur-quick) var(--fr-ease-standard), background var(--fr-dur-quick) var(--fr-ease-standard), color var(--fr-dur-quick) var(--fr-ease-standard); }
        .pd-pill:hover { border-color: var(--fr-text); color: var(--fr-text); }
        .pd-pill-on { background: var(--fr-brand); border-color: var(--fr-brand); color: var(--fr-on-brand); }
        .pd-pill-on:hover { color: var(--fr-on-brand); }
        .pd-pill:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }

        .pd-actions { display: flex; gap: var(--fr-s2); margin-bottom: var(--fr-s3); }
        .pd-qty { display: flex; align-items: center; border: 1px solid var(--fr-line-strong); border-radius: var(--fr-r-control); overflow: hidden; flex-shrink: 0; background: var(--fr-surface); }
        .pd-qty button { width: 40px; height: 46px; background: none; border: none; font-family: var(--fr-font-sans); font-size: var(--fr-fs-lead); line-height: 1; color: var(--fr-text); cursor: pointer; }
        .pd-qty button:hover:not(:disabled) { background: var(--fr-surface-2); }
        .pd-qty button:disabled { opacity: 0.4; cursor: default; }
        .pd-qty button:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: -2px; }
        .pd-qty span { min-width: 38px; text-align: center; font-family: var(--fr-font-numeric); font-size: var(--fr-fs-caption); font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
        .pd-add { flex: 1; min-height: 46px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; background: var(--fr-brand); color: var(--fr-on-brand); border: none; border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: 1; cursor: pointer; font-variant-numeric: tabular-nums; transition: background var(--fr-dur-quick) var(--fr-ease-standard); }
        .pd-add:hover { background: var(--fr-brand-press); }
        .pd-add-done { background: var(--fr-success); }
        .pd-add:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }
        .pd-add[aria-disabled="true"] { opacity: 0.55; cursor: not-allowed; }

        .pd-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); list-style: none; margin: 0 0 var(--fr-s3); padding: var(--fr-s3) 0; border-top: 1px solid var(--fr-line); border-bottom: 1px solid var(--fr-line); }
        .pd-fact { display: flex; flex-direction: column; gap: 3px; padding: 0 var(--fr-s4); border-left: 1px solid var(--fr-line); min-width: 0; }
        .pd-fact:first-child { border-left: none; padding-left: 0; }
        .pd-fact:last-child { padding-right: 0; }
        .pd-fact-label { display: inline-flex; align-items: center; gap: var(--fr-s2); font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); line-height: 1.4; color: var(--fr-text); }
        .pd-fact-icon { display: inline-flex; flex-shrink: 0; color: var(--fr-gold-deep); }
        .pd-fact-detail { font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-regular); line-height: 1.4; color: var(--fr-text-3); }

        .pd-support { display: flex; flex-direction: column; gap: var(--fr-s3); }
        .pd-support-title { font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-deep); margin: 0 0 var(--fr-s2); }
        .pd-support-text { font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-regular); line-height: 1.55; color: var(--fr-text-2); margin: 0; }
        .pd-nutri { display: flex; flex-wrap: wrap; gap: var(--fr-s3) clamp(16px, 2.6vw, 34px); }
        .pd-nutri-item { display: flex; flex-direction: column; gap: 3px; }
        .pd-nutri-item strong { order: 1; font-family: var(--fr-font-numeric); font-size: 1.25rem; font-weight: 700; line-height: 1.05; letter-spacing: -0.03em; color: var(--fr-text); font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'lnum' 1; }
        .pd-nutri-item span { order: 2; font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-text-3); }
        .pd-nutri-note { font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-regular); line-height: 1.4; color: var(--fr-text-3); margin: var(--fr-s3) 0 0; }

        .pd-related { border-top: 1px solid var(--fr-line); margin-top: var(--fr-s6); padding-top: var(--fr-s5); }
        .pd-related-title { font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-deep); margin: 0 0 var(--fr-s5); }
        .pd-related-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: var(--fr-s4); }

        @media (pointer: coarse) {
          .pd-pill, .pd-share { min-height: 44px; }
          .pd-nav { width: 44px; height: 44px; }
        }

        @media (max-width: 900px) {
          .pd-shell { padding: var(--fr-s3) var(--fr-s4) calc(var(--fr-s7) + 76px); }
          .pd-grid { grid-template-columns: 1fr; gap: var(--fr-s4); }
          .pd-gallery-sticky { position: static; }
          .pd-frame { aspect-ratio: 16 / 10; max-height: 42svh; }
          .pd-thumb { width: 44px; height: 44px; }
          .pd-crumbs { margin-bottom: var(--fr-s3); }
          .pd-title { margin-bottom: var(--fr-s2); }
          .pd-desc { margin-bottom: var(--fr-s3); }
          .pd-nutri-item strong { font-size: 1.125rem; }
          .pd-watch { padding: 8px var(--fr-s3); }
          .pd-watch-icon { width: 26px; height: 26px; }
          .pd-watch-text span { display: none; }
          .pd-facts { grid-template-columns: 1fr; gap: 6px; padding: var(--fr-s2) 0; }
          .pd-fact { flex-direction: row; align-items: baseline; justify-content: space-between; gap: var(--fr-s4); padding: 0; border-left: none; }
          .pd-fact-detail { text-align: right; }
          .pd-related-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--fr-s3); }
          .pd-actions { position: fixed; bottom: 0; left: 0; right: 0; z-index: var(--fr-z-cta); background: var(--fr-surface); border-top: 1px solid var(--fr-line); padding: 10px var(--fr-s4); padding-bottom: calc(10px + env(safe-area-inset-bottom)); margin: 0; box-shadow: var(--fr-elev-2); }
        }

        @media (prefers-reduced-motion: reduce) {
          .pd-watch, .pd-pill, .pd-add, .pd-share { transition: none; }
        }
      `}</style>
    </div>
  );
}

const pdSkeletonStyles = `
  .pd-page { min-height: 100vh; padding-top: var(--navbar-height-mobile); background-color: var(--fr-pear-soft); background-image: linear-gradient(168deg, var(--fr-pear-soft) 0%, var(--fr-pear) 46%, var(--fr-pear-deep) 100%); background-attachment: fixed; }
  @media (min-width: 901px) { .pd-page { padding-top: var(--navbar-height-desktop); } }
  .pd-shell { max-width: var(--fr-container); margin: 0 auto; padding: var(--fr-s4) var(--fr-s7) var(--fr-s8); }
  .pd-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: var(--fr-s6); }
  @media (max-width: 900px) { .pd-grid { grid-template-columns: 1fr; gap: var(--fr-s6); } }
  .pd-skel-media { aspect-ratio: 1 / 1; background: var(--fr-surface-2); border-radius: var(--fr-r-surface); }
  .pd-skel-lines { display: flex; flex-direction: column; gap: var(--fr-s4); padding-top: var(--fr-s3); }
  .pd-skel-line { height: 16px; border-radius: var(--fr-r-control); background: var(--fr-surface-2); }
  .pd-skel-40 { width: 40%; } .pd-skel-70 { width: 70%; height: 34px; } .pd-skel-30 { width: 30%; }
  .pd-skel-btn { height: 52px; border-radius: var(--fr-r-control); background: var(--fr-surface-2); margin-top: var(--fr-s3); }
  @media (prefers-reduced-motion: no-preference) { .pd-skel-media, .pd-skel-line, .pd-skel-btn { animation: pd-shimmer 1.4s var(--fr-ease-standard) infinite; } }
  @keyframes pd-shimmer { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
`;

const pdMessageStyles = `
  .pd-page { min-height: 100vh; padding-top: var(--navbar-height-mobile); background-color: var(--fr-pear-soft); background-image: linear-gradient(168deg, var(--fr-pear-soft) 0%, var(--fr-pear) 46%, var(--fr-pear-deep) 100%); background-attachment: fixed; }
  @media (min-width: 901px) { .pd-page { padding-top: var(--navbar-height-desktop); } }
  .pd-message { max-width: 520px; margin: 0 auto; padding: var(--fr-s10) var(--fr-s5); text-align: center; display: flex; flex-direction: column; align-items: center; gap: var(--fr-s4); }
  .pd-notfound { font-family: var(--fr-font-display); font-size: var(--fr-fs-title); font-weight: var(--fr-fw-bold); letter-spacing: var(--fr-track-headline); line-height: var(--fr-lh-snug); color: var(--fr-text); margin: 0; }
  .pd-notfound-sub { font-family: var(--fr-font-sans); font-size: var(--fr-fs-body); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-normal); color: var(--fr-text-2); margin: 0; }
  .pd-back { color: var(--fr-brand); font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); line-height: var(--fr-lh-control); text-decoration: none; }
`;
