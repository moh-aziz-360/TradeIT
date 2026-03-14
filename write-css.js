const fs = require('fs');
const path = require('path');

// File 1: Pages.css
const pagesContent = `/* ════════ HOME PAGE ════════ */

/* Hero */
.hero {
  background: linear-gradient(135deg, #0f0a1e 0%, #1e1048 40%, #2d1b69 70%, #1a0a3d 100%);
  overflow: hidden;
  min-height: 600px;
  display: flex;
  align-items: center;
  position: relative;
}

.hero::before {
  content: '';
  position: absolute;
  top: -300px;
  right: -200px;
  width: 700px;
  height: 700px;
  background: radial-gradient(circle, rgba(124,58,237,0.25) 0%, transparent 65%);
  pointer-events: none;
}

.hero::after {
  content: '';
  position: absolute;
  bottom: -200px;
  left: -100px;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 65%);
  pointer-events: none;
}

.hero-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 64px;
  align-items: center;
  padding: 90px 24px;
  position: relative;
  z-index: 1;
}

.hero-text {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(124,58,237,0.2);
  border: 1px solid rgba(167,139,250,0.35);
  color: #c4b5fd;
  padding: 7px 20px;
  border-radius: 99px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.3px;
  width: fit-content;
}

.hero-text h1 {
  font-size: 58px;
  font-weight: 900;
  line-height: 1.07;
  letter-spacing: -2px;
  color: white;
}

.hero-highlight {
  background: linear-gradient(135deg, #a78bfa 0%, #60a5fa 60%, #34d399 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-text p {
  font-size: 17px;
  color: rgba(255,255,255,0.68);
  line-height: 1.75;
  max-width: 440px;
  font-weight: 400;
}

.hero-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.hero-buttons .btn-primary {
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  padding: 14px 32px;
  font-size: 16px;
  border-radius: 14px;
  box-shadow: 0 8px 32px rgba(124,58,237,0.55);
}

.hero-buttons .btn-secondary {
  background: rgba(255,255,255,0.1);
  border: 1.5px solid rgba(255,255,255,0.25);
  color: white;
  padding: 14px 32px;
  font-size: 16px;
  border-radius: 14px;
  backdrop-filter: blur(4px);
}

.hero-buttons .btn-secondary:hover {
  background: rgba(255,255,255,0.18);
  transform: translateY(-2px);
  border-color: rgba(255,255,255,0.4);
  box-shadow: 0 4px 16px rgba(255,255,255,0.1);
}

.hero-trust {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.hero-trust-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: rgba(255,255,255,0.55);
  font-weight: 500;
}

.hero-image-col {
  display: flex;
  justify-content: center;
  align-items: center;
}

.hero-img-wrapper {
  position: relative;
  width: 100%;
  max-width: 480px;
}

.hero-main-img {
  width: 100%;
  border-radius: 28px;
  box-shadow: 0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06);
  display: block;
}

.hero-float-card {
  position: absolute;
  background: rgba(255,255,255,0.1);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255,255,255,0.18);
  border-radius: 18px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  color: white;
  font-size: 24px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.35);
  animation: float 3.5s ease-in-out infinite;
}

.hero-float-card strong { font-size: 15px; display: block; color: white; line-height: 1.2; }
.hero-float-card p { font-size: 11px; color: rgba(255,255,255,0.65); margin: 0; }

.hero-float-card-1 { bottom: 32px; left: -28px; animation-delay: 0s; }
.hero-float-card-2 { top: 28px; right: -28px; animation-delay: 1.8s; }

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-12px); }
}

/* Stats */
.stats-section {
  background: white;
  padding: 64px 24px;
  box-shadow: 0 4px 24px rgba(124,58,237,0.06);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  text-align: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-item svg { margin-bottom: 12px; }

.stat-item h3 {
  font-size: 36px;
  font-weight: 900;
  letter-spacing: -1px;
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-item p {
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.1px;
}

/* Featured */
.featured-section {
  padding: 80px 24px;
  background: #fafafa;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 36px;
}

.section-header h2 {
  font-size: 34px;
  font-weight: 800;
  color: #1e1b4b;
  letter-spacing: -0.8px;
}

.section-header a {
  color: #7c3aed;
  font-weight: 700;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: gap 0.2s;
}

.section-header a:hover { gap: 8px; }

.featured-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 24px;
}

/* Categories */
.categories-section {
  padding: 80px 24px;
  background: linear-gradient(135deg, #f5f3ff 0%, #eff6ff 100%);
}

.categories-section h2 {
  font-size: 34px;
  font-weight: 800;
  color: #1e1b4b;
  margin-bottom: 40px;
  text-align: center;
  letter-spacing: -0.8px;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.category-card {
  background: white;
  border-radius: 18px;
  padding: 28px 16px;
  text-align: center;
  font-weight: 700;
  color: #374151;
  transition: all 0.3s;
  box-shadow: 0 2px 12px rgba(124,58,237,0.08);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  border: 2px solid transparent;
}

.category-card:hover {
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  transform: translateY(-6px);
  box-shadow: 0 16px 40px rgba(124,58,237,0.4);
  border-color: transparent;
}

.cat-icon { font-size: 36px; }
.cat-name { font-size: 13px; font-weight: 700; letter-spacing: 0.2px; }

/* CTA */
.cta-section {
  background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 50%, #2563eb 100%);
  color: white;
  padding: 90px 24px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.cta-section::before {
  content: '';
  position: absolute;
  top: -200px;
  right: -200px;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 65%);
}

.cta-content { position: relative; z-index: 1; }

.cta-content h2 {
  font-size: 42px;
  font-weight: 900;
  margin-bottom: 16px;
  letter-spacing: -1px;
}

.cta-content p {
  font-size: 18px;
  margin-bottom: 36px;
  opacity: 0.85;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.cta-content .btn-primary {
  background: linear-gradient(135deg, #f97316, #ea580c);
  font-size: 17px;
  padding: 16px 40px;
  border-radius: 14px;
  box-shadow: 0 8px 32px rgba(249,115,22,0.5);
}

/* How It Works */
.how-it-works {
  padding: 80px 24px;
  background: white;
}

.how-it-works h2 {
  font-size: 34px;
  color: #1e1b4b;
  text-align: center;
  margin-bottom: 56px;
  font-weight: 800;
  letter-spacing: -0.8px;
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px;
}

.step-item {
  text-align: center;
  padding: 36px 24px;
  border-radius: 20px;
  background: #fafafa;
  border: 2px solid #f3f4f6;
  transition: all 0.3s;
  position: relative;
}

.step-item:hover {
  transform: translateY(-6px);
  box-shadow: 0 16px 48px rgba(124,58,237,0.15);
  border-color: #c4b5fd;
  background: white;
}

.step-icon { font-size: 52px; margin-bottom: 18px; }

.step-item h3 {
  font-size: 18px;
  font-weight: 800;
  color: #1e1b4b;
  margin-bottom: 10px;
  letter-spacing: -0.3px;
}

.step-item p {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.7;
}

/* Products Page */
.products-page { padding: 48px 24px; }

.products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.products-header h1 {
  font-size: 34px;
  color: #1e1b4b;
  font-weight: 800;
  letter-spacing: -0.8px;
}

.filters-bar {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
  background: white;
  padding: 20px 24px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04), 0 8px 32px rgba(124,58,237,0.07);
  border: 1px solid rgba(124,58,237,0.07);
  margin-bottom: 28px;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 220px;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 15px;
}

.search-box input {
  width: 100%;
  padding: 11px 14px 11px 42px;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  font-family: inherit;
  transition: all 0.2s;
  background: #fafafa;
  color: #1e1b4b;
}

.search-box input:focus {
  outline: none;
  border-color: #7c3aed;
  background: white;
  box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-group label {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  white-space: nowrap;
}

.filter-group select,
.filter-group .price-input {
  padding: 10px 14px;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  font-family: inherit;
  background: #fafafa;
  color: #1e1b4b;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-group select:focus,
.filter-group .price-input:focus {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
  background: white;
}

.price-input { width: 130px; }

.clear-filters-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: 1.5px solid #fca5a5;
  color: #dc2626;
  padding: 10px 16px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s;
  font-family: inherit;
}

.clear-filters-btn:hover { background: #fef2f2; }

.products-result-count {
  color: #6b7280;
  font-size: 14px;
  margin-bottom: 18px;
  font-weight: 500;
}

/* Seller Dashboard Page */
.seller-page { padding: 48px 24px; }

.seller-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 32px;
  background: #f5f3ff;
  padding: 6px;
  border-radius: 14px;
  width: fit-content;
}

.seller-tab {
  padding: 10px 24px;
  background: none;
  border: none;
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.2s;
  font-family: inherit;
  letter-spacing: 0.1px;
}

.seller-tab:hover { color: #7c3aed; background: white; }

.seller-tab.active {
  color: white;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  box-shadow: 0 4px 14px rgba(124,58,237,0.4);
}

.seller-tab-content { min-height: 400px; }

/* Seller Public Profile */
.seller-profile-page { padding: 40px 24px 72px; }

.seller-profile-header {
  display: flex;
  align-items: center;
  gap: 32px;
  margin-bottom: 48px;
  flex-wrap: wrap;
  background: white;
  padding: 32px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04), 0 8px 32px rgba(124,58,237,0.08);
  border: 1px solid rgba(124,58,237,0.07);
}

.seller-profile-avatar {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 38px;
  font-weight: 900;
  flex-shrink: 0;
  box-shadow: 0 8px 28px rgba(124,58,237,0.45);
}

.seller-profile-info { flex: 1; }

.seller-profile-info h1 {
  font-size: 28px;
  font-weight: 800;
  color: #1e1b4b;
  margin-bottom: 8px;
  letter-spacing: -0.5px;
}

.seller-profile-badge {
  display: inline-block;
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 14px;
  border-radius: 99px;
  margin-bottom: 18px;
  letter-spacing: 0.3px;
}

.seller-profile-stats { display: flex; gap: 28px; flex-wrap: wrap; }

.seller-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #6b7280;
}

.seller-stat strong { color: #1e1b4b; font-weight: 700; }
.seller-stat span   { color: #9ca3af; }

.seller-profile-section-title {
  font-size: 24px;
  font-weight: 800;
  color: #1e1b4b;
  margin-bottom: 24px;
  letter-spacing: -0.5px;
}

.seller-profile-count {
  font-size: 16px;
  font-weight: 500;
  color: #6b7280;
  margin-left: 10px;
}

/* Responsive */
@media (max-width: 1024px) {
  .hero-inner { gap: 48px; padding: 80px 24px; }
  .hero-text h1 { font-size: 48px; }
  .steps-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 768px) {
  .hero { min-height: auto; }
  .hero-inner { grid-template-columns: 1fr; gap: 40px; padding: 64px 20px 48px; text-align: center; }
  .hero-text { align-items: center; }
  .hero-text h1 { font-size: 40px; letter-spacing: -1px; }
  .hero-text p { max-width: 100%; }
  .hero-buttons { justify-content: center; }
  .hero-trust { justify-content: center; }
  .hero-image-col { display: none; }
  .hero-badge { margin: 0 auto; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 24px; }
  .steps-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .featured-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
  .categories-grid { grid-template-columns: repeat(3, 1fr); }
  .cta-content h2 { font-size: 32px; }
  .products-page { padding: 28px 16px; }
  .products-header { flex-direction: column; align-items: flex-start; gap: 12px; }
  .filters-bar { flex-direction: column; align-items: stretch; gap: 12px; padding: 16px; }
  .search-box { min-width: 100%; }
  .filter-group { width: 100%; }
  .filter-group select, .filter-group .price-input { width: 100%; }
  .price-input { width: 100% !important; }
  .seller-page { padding: 28px 16px; }
  .seller-tabs { width: 100%; overflow-x: auto; }
  .seller-profile-header { padding: 24px; flex-direction: column; align-items: flex-start; }
  .seller-profile-stats { gap: 20px; }
}

@media (max-width: 480px) {
  .hero-text h1 { font-size: 32px; }
  .hero-buttons { flex-direction: column; width: 100%; }
  .hero-buttons .btn-primary, .hero-buttons .btn-secondary { width: 100%; justify-content: center; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
  .steps-grid { grid-template-columns: 1fr; }
  .categories-grid { grid-template-columns: repeat(2, 1fr); }
  .section-header { flex-direction: column; align-items: flex-start; gap: 8px; }
  .cta-content h2 { font-size: 26px; }
  .seller-profile-page { padding: 20px 14px 48px; }
}`;

const productContent = `.product-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  padding: 8px 0 24px;
}

.product-card {
  cursor: pointer;
  overflow: hidden;
  background: white;
  border-radius: 20px;
  border: 1px solid rgba(124,58,237,0.07);
  box-shadow: 0 2px 8px rgba(0,0,0,0.04), 0 8px 24px rgba(124,58,237,0.07);
  transition: all 0.3s;
}

.product-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 40px rgba(124,58,237,0.18);
  border-color: rgba(124,58,237,0.2);
}

.product-image {
  width: 100%;
  height: 210px;
  overflow: hidden;
  border-radius: 20px 20px 0 0;
  position: relative;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.product-card:hover .product-image img { transform: scale(1.06); }

.product-info { padding: 18px 20px 20px; }

.product-info h3 {
  font-size: 16px;
  margin-bottom: 6px;
  color: #1e1b4b;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.2px;
}

.product-category {
  color: #7c3aed;
  font-size: 12px;
  margin-bottom: 8px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.product-price {
  font-size: 20px;
  font-weight: 800;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 8px 0;
  letter-spacing: -0.5px;
}

.product-description {
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 14px;
  line-height: 1.55;
}

.add-to-cart-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  padding: 11px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: all 0.25s;
  box-shadow: 0 4px 14px rgba(124,58,237,0.35);
  font-family: inherit;
}

.add-to-cart-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 22px rgba(124,58,237,0.5);
}

.condition-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  color: white;
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
  backdrop-filter: blur(4px);
}

.out-of-stock-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.5);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 16px;
  letter-spacing: 1px;
  text-transform: uppercase;
  backdrop-filter: blur(2px);
}

.product-seller {
  font-size: 12px;
  color: #9ca3af;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.product-card-meta { margin-bottom: 10px; min-height: 20px; }

.product-card-rating {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #6b7280;
  font-weight: 600;
}

.image-preview-container {
  margin-bottom: 16px;
  border-radius: 12px;
  overflow: hidden;
  border: 2px dashed #c4b5fd;
  background: #f5f3ff;
  text-align: center;
}

.image-preview { max-height: 200px; width: 100%; object-fit: cover; }

.label-hint { font-size: 12px; color: #9ca3af; font-weight: 400; }

.no-products {
  text-align: center;
  padding: 72px 24px;
  color: #6b7280;
}

.no-products h3 {
  font-size: 22px;
  font-weight: 700;
  margin: 16px 0 10px;
  color: #374151;
}

.no-products p { font-size: 14px; }

/* Wishlist button */
.wishlist-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: white;
  border: none;
  border-radius: 50%;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 12px rgba(0,0,0,0.15);
  color: #d1d5db;
  font-size: 16px;
  transition: all 0.25s;
  z-index: 2;
}

.wishlist-btn:hover { color: #f43f5e; transform: scale(1.15); }
.wishlist-btn.wishlisted { color: #f43f5e; }

/* Detail page */
.detail-page { padding: 36px 24px 72px; }

.detail-not-found { text-align: center; padding: 100px 24px; }

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #9ca3af;
  margin-bottom: 20px;
  flex-wrap: wrap;
  font-weight: 500;
}

.breadcrumb a { color: #7c3aed; text-decoration: none; font-weight: 600; }
.breadcrumb a:hover { text-decoration: underline; }

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  margin-top: 8px;
}

.product-detail-image {
  width: 100%;
  height: 440px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 12px 48px rgba(124,58,237,0.15);
  position: relative;
}

.product-detail-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-condition-badge {
  position: absolute;
  top: 18px;
  left: 18px;
  color: white;
  padding: 6px 16px;
  border-radius: 99px;
  font-size: 13px;
  font-weight: 700;
  backdrop-filter: blur(4px);
}

.detail-category {
  color: #7c3aed;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

.product-detail-info h1 {
  font-size: 34px;
  margin-bottom: 12px;
  color: #1e1b4b;
  font-weight: 900;
  letter-spacing: -1px;
  line-height: 1.15;
}

.product-price-large {
  font-size: 36px;
  font-weight: 900;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 16px 0;
  letter-spacing: -1px;
}

.product-description-full {
  color: #6b7280;
  line-height: 1.75;
  margin: 20px 0;
  font-size: 15px;
}

.product-meta {
  background: #f5f3ff;
  padding: 20px 24px;
  border-radius: 16px;
  margin: 20px 0;
  border: 1px solid rgba(124,58,237,0.1);
}

.product-meta p { margin: 8px 0; font-size: 14px; color: #374151; }

.detail-meta-grid { display: flex; flex-direction: column; gap: 12px; margin-bottom: 28px; }

.detail-meta-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.in-stock { color: #059669; font-weight: 700; }
.out-of-stock-text { color: #dc2626; font-weight: 700; }

.detail-buy-section {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.qty-selector {
  display: flex;
  align-items: center;
  border: 2px solid #e5e7eb;
  border-radius: 14px;
  overflow: hidden;
  transition: border-color 0.2s;
}

.qty-selector:hover { border-color: #c4b5fd; }

.qty-selector .qty-btn {
  background: #f5f3ff;
  border: none;
  padding: 13px 20px;
  font-size: 20px;
  cursor: pointer;
  color: #7c3aed;
  font-weight: 800;
  transition: background 0.2s;
}

.qty-selector .qty-btn:hover { background: #ede9fe; }
.qty-selector .qty-value { min-width: 44px; text-align: center; font-weight: 800; font-size: 16px; }

.add-to-cart-btn-large {
  flex: 1;
  padding: 15px 28px;
  font-size: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  border-radius: 14px;
  font-weight: 800;
  border: none;
  cursor: pointer;
  transition: all 0.25s;
  font-family: inherit;
  box-shadow: 0 6px 24px rgba(124,58,237,0.45);
  letter-spacing: 0.1px;
}

.add-to-cart-btn-large:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 36px rgba(124,58,237,0.55);
}

.back-btn {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #7c3aed;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  font-family: inherit;
  transition: gap 0.2s;
}

.back-btn:hover { gap: 12px; }

.product-form { max-width: 100%; }
.form-actions { display: flex; gap: 12px; margin-top: 24px; }
.form-actions button { flex: 1; }

/* Related */
.related-section { margin-top: 24px; }

.related-section h2 {
  font-size: 26px;
  font-weight: 800;
  color: #1e1b4b;
  margin-bottom: 24px;
  letter-spacing: -0.5px;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 24px;
}

/* Reviews */
.reviews-section {
  margin-top: 56px;
  padding-top: 40px;
  border-top: 2px solid #f3f4f6;
}

.reviews-header {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}

.reviews-header h2 {
  font-size: 24px;
  font-weight: 800;
  color: #1e1b4b;
  letter-spacing: -0.3px;
}

.reviews-avg {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: #374151;
  font-weight: 700;
}

.reviews-count { color: #9ca3af; font-weight: 500; }

.review-form {
  background: #f5f3ff;
  border: 1.5px solid rgba(124,58,237,0.15);
  border-radius: 18px;
  padding: 28px;
  margin-bottom: 32px;
}

.review-form h3 { font-size: 16px; font-weight: 700; color: #1e1b4b; margin-bottom: 16px; }

.review-stars-input { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
.rating-label { font-size: 14px; font-weight: 700; color: #f59e0b; }

.review-textarea {
  width: 100%;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  padding: 13px 16px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  transition: all 0.2s;
  background: white;
  box-sizing: border-box;
  color: #1e1b4b;
}

.review-textarea:focus { outline: none; border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.12); }

.review-form-actions { display: flex; gap: 10px; margin-top: 14px; }

.review-submit-btn {
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 11px 24px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.2s;
  box-shadow: 0 4px 14px rgba(124,58,237,0.35);
}

.review-submit-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(124,58,237,0.5); }

.review-cancel-btn {
  background: none;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  padding: 11px 20px;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s;
}

.review-cancel-btn:hover { background: #f9fafb; }

.reviews-list { display: flex; flex-direction: column; gap: 16px; }

.review-card {
  background: white;
  border: 1.5px solid #f3f4f6;
  border-radius: 16px;
  padding: 20px 24px;
  transition: border-color 0.2s;
}

.review-card:hover { border-color: rgba(124,58,237,0.15); }
.review-card-mine { border-color: #c4b5fd; background: #faf5ff; }

.review-card-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.review-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 15px;
  flex-shrink: 0;
}

.review-card-header > div:nth-child(2) { flex: 1; }

.review-card-header strong { font-size: 14px; color: #1e1b4b; display: block; margin-bottom: 3px; font-weight: 700; }

.review-you-badge {
  display: inline-block;
  background: #ede9fe;
  color: #6d28d9;
  font-size: 11px;
  font-weight: 700;
  padding: 1px 8px;
  border-radius: 99px;
  margin-left: 6px;
  vertical-align: middle;
}

.review-date { font-size: 12px; color: #9ca3af; margin-left: auto; white-space: nowrap; }
.review-card-actions { display: flex; gap: 8px; margin-left: auto; }

.review-card-actions button {
  background: none;
  border: 1.5px solid #e5e7eb;
  border-radius: 10px;
  padding: 6px 10px;
  cursor: pointer;
  color: #9ca3af;
  transition: all 0.2s;
}

.review-card-actions button:hover { background: #f9fafb; color: #374151; }
.review-delete-btn:hover { color: #dc2626 !important; border-color: #fecaca !important; background: #fef2f2 !important; }

.review-comment { font-size: 14px; color: #4b5563; line-height: 1.7; margin: 0; }
.review-purchase-note,
.no-reviews { font-size: 14px; color: #9ca3af; padding: 20px 0; font-style: italic; }

@media (max-width: 768px) {
  .product-detail { grid-template-columns: 1fr; gap: 28px; }
  .product-list { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
  .product-form .form-row { grid-template-columns: 1fr; }
  .reviews-header { flex-direction: column; align-items: flex-start; gap: 10px; }
  .review-card-header { flex-wrap: wrap; }
  .review-form { padding: 20px; }
  .detail-buy-section { flex-direction: column; align-items: stretch; }
  .add-to-cart-btn-large { width: 100%; }
}

@media (max-width: 480px) {
  .product-list { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .product-info { padding: 14px 14px 16px; }
  .product-info h3 { font-size: 14px; }
  .product-price { font-size: 17px; }
  .detail-page { padding: 18px 14px 48px; }
  .product-detail { gap: 20px; }
  .product-detail-info h1 { font-size: 24px; }
  .product-price-large { font-size: 28px; }
  .related-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .breadcrumb { font-size: 12px; }
  .no-products { padding: 48px 16px; }
}`;

// Write both files
try {
  fs.writeFileSync('./src/pages/Pages.css', pagesContent, 'utf8');
  const pagesStats = fs.statSync('./src/pages/Pages.css');
  console.log('✓ Pages.css written successfully (' + pagesStats.size + ' bytes)');
} catch (err) {
  console.error('✗ Error writing Pages.css:', err.message);
  process.exit(1);
}

try {
  fs.writeFileSync('./src/components/product/Product.css', productContent, 'utf8');
  const productStats = fs.statSync('./src/components/product/Product.css');
  console.log('✓ Product.css written successfully (' + productStats.size + ' bytes)');
} catch (err) {
  console.error('✗ Error writing Product.css:', err.message);
  process.exit(1);
}

console.log('\n✅ Both CSS files have been successfully written!');
