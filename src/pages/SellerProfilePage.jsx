import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaStore, FaArrowLeft, FaBoxOpen, FaStar, FaCalendar } from 'react-icons/fa';
import ProductCard from '../components/product/ProductCard';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import StarRating from '../components/common/StarRating';
import './Pages.css';

const SellerProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const allProducts = useSelector((s) => s.products.products);
  const allReviews = useSelector((s) => s.reviews.reviews);

  const sellerProducts = allProducts.filter((p) => p.sellerId === id);

  // Get seller info from any product
  const sellerInfo = sellerProducts[0];

  if (!sellerInfo) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <FaStore size={72} color="#ccc" />
        <h2 style={{ marginTop: 20, color: '#555' }}>Seller not found</h2>
        <Button variant="primary" to="/products">Browse Products</Button>
      </div>
    );
  }

  // Aggregate reviews across all seller products
  const sellerProductIds = sellerProducts.map((p) => p.id);
  const sellerReviews = allReviews.filter((r) => sellerProductIds.includes(r.productId));
  const avgRating = sellerReviews.length
    ? sellerReviews.reduce((s, r) => s + r.rating, 0) / sellerReviews.length
    : 0;

  return (
    <div className="container seller-profile-page">
      <Button variant="secondary" onClick={() => navigate(-1)} className="back-btn">
        <FaArrowLeft /> Back
      </Button>

      {/* Seller header card */}
      <Card className="seller-profile-header">
        <div className="seller-profile-avatar">
          {sellerInfo.sellerName?.charAt(0).toUpperCase()}
        </div>
        <div className="seller-profile-info">
          <h1>{sellerInfo.sellerName}</h1>
          <span className="seller-profile-badge">🏪 Verified Seller</span>
          <div className="seller-profile-stats">
            <div className="seller-stat">
              <FaBoxOpen color="#0066ff" />
              <strong>{sellerProducts.length}</strong>
              <span>Products</span>
            </div>
            <div className="seller-stat">
              <FaStar color="#f59e0b" />
              <strong>{sellerReviews.length}</strong>
              <span>Reviews</span>
            </div>
            {avgRating > 0 && (
              <div className="seller-stat">
                <StarRating rating={avgRating} size={16} />
                <strong>{avgRating.toFixed(1)}</strong>
                <span>Avg Rating</span>
              </div>
            )}
            <div className="seller-stat">
              <FaCalendar color="#64748b" />
              <strong>{new Date(sellerInfo.createdAt).getFullYear()}</strong>
              <span>Joined</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Products */}
      <h2 className="seller-profile-section-title">
        Products by {sellerInfo.sellerName}
        <span className="seller-profile-count">({sellerProducts.length})</span>
      </h2>

      <div className="featured-grid">
        {sellerProducts.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
};

export default SellerProfilePage;
