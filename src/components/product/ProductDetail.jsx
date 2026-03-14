import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaShoppingCart, FaArrowLeft, FaStore, FaBoxOpen, FaTag, FaWhatsapp, FaPhone, FaChevronLeft, FaChevronRight, FaCreditCard } from 'react-icons/fa';
import { addToCart } from '../../redux/slices/cartSlice';
import { formatPrice } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import Card from '../common/Card';
import StarRating from '../common/StarRating';
import ProductCard from './ProductCard';
import ProductReviews from './ProductReviews';
import PaymentModal from '../common/PaymentModal';
import './Product.css';

const CONDITION_COLORS = {
  'New': '#16a34a',
  'Like New': '#0891b2',
  'Good': '#ca8a04',
  'Fair': '#ea580c',
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, isSeller } = useAuth();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const products = useSelector((state) => state.products.products);
  const allReviews = useSelector((state) => state.reviews.reviews);
  const product = products.find(p => p.id === id);

  if (!product) {
    return (
      <div className="container detail-not-found">
        <span style={{ fontSize: 64 }}>😕</span>
        <h2>Product not found</h2>
        <Button variant="primary" onClick={() => navigate('/products')}>Browse Products</Button>
      </div>
    );
  }

  // Support both single image (legacy) and images array
  const imgList = (product.images && product.images.length > 0)
    ? product.images
    : (product.image ? [product.image] : []);

  const productReviews = allReviews.filter(r => r.productId === id);
  const avgRating = productReviews.length
    ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
    : 0;

  const related = products
    .filter(p => p.id !== id && p.category === product.category)
    .slice(0, 4);
  const stock = Number(product.stock) || 0;

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    for (let i = 0; i < qty; i++) dispatch(addToCart(product));
    toast.success(`${qty}× "${product.name}" added to cart!`);
  };

  const handlePayNow = () => {
    if (!isAuthenticated) {
      toast.error('Please login to make a payment');
      navigate('/login');
      return;
    }
    setShowPayment(true);
  };

  // Build WhatsApp link
  const sellerWhatsapp = product.sellerWhatsapp || product.whatsapp || '';
  const sellerPhone = product.sellerPhone || product.phone || '';
  const whatsappNumber = (sellerWhatsapp || sellerPhone).replace(/[\s\-\(\)]/g, '');
  const whatsappMsg = encodeURIComponent(
    `Hi! I'm interested in your listing "${product.name}" ($${product.price}) on TradeIT. Is it still available?`
  );
  const whatsappLink = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace('+', '')}?text=${whatsappMsg}`
    : null;
  const phoneLink = sellerPhone ? `tel:${sellerPhone.replace(/[\s]/g, '')}` : null;

  return (
    <div className="container detail-page">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link to="/products">Products</Link>
        <span>›</span>
        <Link to={`/products?category=${product.category}`}>{product.category}</Link>
        <span>›</span>
        <span>{product.name}</span>
      </nav>

      <Button variant="secondary" onClick={() => navigate(-1)} className="back-btn">
        <FaArrowLeft /> Back
      </Button>

      <Card className="product-detail">
        {/* ── IMAGE GALLERY ── */}
        <div className="product-detail-image-wrap">
          <div className="product-detail-image">
            <img
              src={imgList[activeImg] || 'https://placehold.co/500x400?text=No+Image'}
              alt={product.name}
            />
            {product.condition && (
              <span
                className="detail-condition-badge"
                style={{ background: CONDITION_COLORS[product.condition] || '#6c757d' }}
              >
                {product.condition}
              </span>
            )}
            {imgList.length > 1 && (
              <>
                <button
                  className="img-nav-btn img-nav-prev"
                  onClick={() => setActiveImg(i => (i - 1 + imgList.length) % imgList.length)}
                >
                  <FaChevronLeft />
                </button>
                <button
                  className="img-nav-btn img-nav-next"
                  onClick={() => setActiveImg(i => (i + 1) % imgList.length)}
                >
                  <FaChevronRight />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          {imgList.length > 1 && (
            <div className="img-thumbnails">
              {imgList.map((src, i) => (
                <button
                  key={i}
                  className={`img-thumb ${i === activeImg ? 'img-thumb-active' : ''}`}
                  onClick={() => setActiveImg(i)}
                >
                  <img src={src} alt={`View ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── INFO ── */}
        <div className="product-detail-info">
          <p className="detail-category"><FaTag size={12} /> {product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-price-large">{formatPrice(product.price)}</p>

          {productReviews.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <StarRating rating={avgRating} size={18} />
              <span style={{ fontSize: 14, color: '#6b7280' }}>
                {avgRating.toFixed(1)} ({productReviews.length} review{productReviews.length !== 1 ? 's' : ''})
              </span>
            </div>
          )}

          <p className="product-description-full">{product.description}</p>

          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <FaStore size={14} />
              <span>
                <strong>Seller: </strong>
                <Link to={`/seller/${product.sellerId}`} style={{ color: '#7c3aed' }}>
                  {product.sellerName}
                </Link>
              </span>
            </div>
            <div className="detail-meta-item">
              <FaBoxOpen size={14} />
              <span>
                <strong>Stock:</strong>{' '}
                {stock > 0
                  ? <span className="in-stock">{stock} available</span>
                  : <span className="out-of-stock-text">Out of stock</span>}
              </span>
            </div>
          </div>

          {/* ── SELLER CONTACT ── */}
          {(whatsappLink || phoneLink) && !isSeller && (
            <div className="seller-contact-box">
              <p className="seller-contact-label">💬 Contact Seller to Negotiate</p>
              <div className="seller-contact-btns">
                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="seller-whatsapp-btn"
                  >
                    <FaWhatsapp /> WhatsApp Seller
                  </a>
                )}
                {phoneLink && (
                  <a href={phoneLink} className="seller-phone-btn">
                    <FaPhone /> Call Seller
                  </a>
                )}
              </div>
            </div>
          )}

          {/* ── BUY BUTTONS ── */}
          {!isSeller && stock > 0 && (
            <div className="detail-buy-section">
              <div className="qty-selector">
                <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className="qty-value">{qty}</span>
                <button className="qty-btn" onClick={() => setQty(q => Math.min(stock, q + 1))}>+</button>
              </div>
              <div className="buy-action-btns">
                <Button variant="primary" onClick={handleAddToCart} className="add-to-cart-btn-large">
                  <FaShoppingCart /> Add {qty > 1 ? `${qty}×` : ''} to Cart — {formatPrice(product.price * qty)}
                </Button>
                <Button variant="accent" onClick={handlePayNow} className="pay-now-btn">
                  <FaCreditCard /> Pay Now
                </Button>
              </div>
            </div>
          )}

          {!isSeller && stock === 0 && (
            <Button variant="secondary" disabled className="add-to-cart-btn-large">
              Out of Stock
            </Button>
          )}
        </div>
      </Card>

      {/* Payment modal */}
      {showPayment && (
        <PaymentModal
          product={product}
          qty={qty}
          onClose={() => setShowPayment(false)}
        />
      )}

      {related.length > 0 && (
        <section className="related-section">
          <h2>More in {product.category}</h2>
          <div className="related-grid">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <ProductReviews productId={id} />
    </div>
  );
};

export default ProductDetail;
