import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaStore,
  FaShoppingCart,
  FaUsers,
  FaStar,
  FaArrowRight,
  FaBolt,
  FaShieldAlt,
  FaTruck,
  FaHeadset,
} from 'react-icons/fa';
import ProductCard from '../components/product/ProductCard';
import Button from '../components/common/Button';
import './HomeBright.css';

const CATEGORY_ICONS = {
  Electronics: { icon: '💻', tone: 'blue' },
  Books: { icon: '📚', tone: 'mint' },
  Clothing: { icon: '👕', tone: 'rose' },
  Furniture: { icon: '🪑', tone: 'amber' },
  Sports: { icon: '🏀', tone: 'teal' },
  Other: { icon: '📦', tone: 'slate' },
};

const HERO_IMGS = Array.from({ length: 16 }, (_, i) => `/hero-${i + 1}.png`);

const Home = () => {
  const products = useSelector((state) => state.products.products);
  const featured = products.slice(0, 4);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const heroSlides = useMemo(() => {
    const productImages = products
      .flatMap((product) => {
        if (Array.isArray(product.images) && product.images.length > 0) {
          return [product.images[0]];
        }
        if (product.image) {
          return [product.image];
        }
        return [];
      })
      .filter(Boolean);

    const allCandidates = [...productImages, ...HERO_IMGS];
    const unique = [...new Set(allCandidates)];
    return unique.slice(0, 8);
  }, [products]);

  useEffect(() => {
    if (heroSlides.length <= 1 || isPaused) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlide((currentSlide) => (currentSlide + 1) % heroSlides.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [heroSlides.length, isPaused]);

  useEffect(() => {
    if (activeSlide >= heroSlides.length) {
      setActiveSlide(0);
    }
  }, [activeSlide, heroSlides.length]);

  const highlights = [
    { icon: <FaBolt />, title: 'Fast Listings', desc: 'Create and publish product pages in minutes.' },
    { icon: <FaShieldAlt />, title: 'Trusted Community', desc: 'Buy and sell with verified student accounts.' },
    { icon: <FaTruck />, title: 'Flexible Delivery', desc: 'Choose local pickup or doorstep delivery.' },
    { icon: <FaHeadset />, title: 'Always Supported', desc: 'Simple help flow for buyers and sellers.' },
  ];

  return (
    <div className="home-bright">
      <section className="home-promo-bar">
        <div className="container home-promo-inner">
          <p>Fresh campus deals are live now</p>
          <Link to="/products">Shop Today</Link>
        </div>
      </section>

      <section className="home-hero-bright">
        <div className="container home-hero-layout">
          <div className="home-hero-copy">
            <span className="home-kicker">Smart Student Marketplace</span>
            <h1>Colorful deals, trusted sellers, and everything you need in one place.</h1>
            <p>
              Discover electronics, textbooks, fashion, sports gear, and more from your local
              student community. List fast, buy confidently, and trade better.
            </p>
            <div className="home-hero-actions">
              <Button variant="primary" to="/products">Explore Products <FaArrowRight /></Button>
              <Button variant="secondary" to="/register?role=seller">Open a Seller Account</Button>
            </div>
            <div className="home-mini-tags">
              <span>Free Registration</span>
              <span>No Listing Fee</span>
              <span>Fast Checkout</span>
            </div>
          </div>

          <div className="home-hero-gallery">
            <div
              className="home-main-image home-hero-slider"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div
                className="home-hero-track"
                style={{ transform: `translateX(-${activeSlide * 100}%)` }}
              >
                {heroSlides.map((src, index) => (
                  <div className="home-hero-slide" key={`${src}-${index}`}>
                    <img src={src} alt={`Featured product ${index + 1}`} loading="lazy" />
                  </div>
                ))}
              </div>
              <div className="home-slide-overlay" />
              <span className="home-main-chip">Featured now: Product {activeSlide + 1}</span>
              <div className="home-slide-dots" aria-label="Hero image selector">
                {heroSlides.map((_, index) => (
                  <button
                    key={`dot-${index}`}
                    type="button"
                    className={`home-slide-dot ${index === activeSlide ? 'active' : ''}`}
                    onClick={() => setActiveSlide(index)}
                    aria-label={`View hero image ${index + 1}`}
                  />
                ))}
              </div>
            </div>
            <div className="home-small-images">
              {heroSlides.slice(1, 5).map((src, i) => (
                <div className="home-small-card" key={src}>
                  <img src={src} alt={`Popular listing ${i + 1}`} loading="lazy" />
                </div>
              ))}
            </div>
            <div className="home-floating-metric">
              <strong>1,000+</strong>
              <span>Successful transactions this month</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-stats-bright">
        <div className="container home-stats-grid">
          <div className="home-stat-card">
            <FaStore />
            <strong>{products.length || 100}+</strong>
            <p>Products listed</p>
          </div>
          <div className="home-stat-card">
            <FaUsers />
            <strong>500+</strong>
            <p>Active students</p>
          </div>
          <div className="home-stat-card">
            <FaShoppingCart />
            <strong>1K+</strong>
            <p>Orders completed</p>
          </div>
          <div className="home-stat-card">
            <FaStar />
            <strong>4.9</strong>
            <p>Average rating</p>
          </div>
        </div>
      </section>

      <section className="home-highlights">
        <div className="container">
          <div className="home-section-head">
            <h2>Everything you need to buy and sell smarter</h2>
            <p>Built like a modern ecommerce storefront, tailored for your campus community.</p>
          </div>
          <div className="home-highlight-grid">
            {highlights.map((item) => (
              <article className="home-highlight-card" key={item.title}>
                <span className="home-highlight-icon">{item.icon}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="home-featured-bright">
          <div className="container">
            <div className="home-featured-head">
              <div>
                <span className="home-head-tag">Trending Picks</span>
                <h2>Featured Products</h2>
              </div>
              <Link to="/products" className="home-view-all-link">
                View All <FaArrowRight />
              </Link>
            </div>

            <div className="home-featured-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="home-categories-bright">
        <div className="container">
          <div className="home-section-head">
            <h2>Shop by category</h2>
            <p>From study essentials to lifestyle picks, discover products by interest.</p>
          </div>
          <div className="home-category-grid">
            {Object.entries(CATEGORY_ICONS).map(([category, cfg]) => (
              <Link
                to={`/products?category=${category}`}
                key={category}
                className={`home-category-card tone-${cfg.tone}`}
              >
                <span className="home-category-icon">{cfg.icon}</span>
                <span className="home-category-name">{category}</span>
                <span className="home-category-cta">Explore <FaArrowRight /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="home-cta-bright">
        <div className="container">
          <div className="home-cta-card">
            <div>
              <h2>Launch your seller storefront today</h2>
              <p>
                Upload products, manage orders, and grow your reach with tools designed for campus ecommerce.
              </p>
            </div>
            <div className="home-cta-actions">
              <Button variant="primary" to="/register?role=seller">Become a Seller</Button>
              <Button variant="ghost" to="/products">Continue Shopping</Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
