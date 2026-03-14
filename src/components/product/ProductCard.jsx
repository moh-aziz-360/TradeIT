import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaShoppingCart, FaHeart, FaRegHeart } from 'react-icons/fa';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlist } from '../../redux/slices/wishlistSlice';
import { formatPrice } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import Card from '../common/Card';
import StarRating from '../common/StarRating';
import './Product.css';

const CONDITION_COLORS = {
  'New': '#28a745',
  'Like New': '#17a2b8',
  'Good': '#ffc107',
  'Fair': '#fd7e14',
};

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, isSeller } = useAuth();
  const wishlistItems = useSelector((state) => state.wishlist.items);
  const isWishlisted = wishlistItems.includes(product.id);
  const allReviews = useSelector((state) => state.reviews.reviews);
  const productReviews = allReviews.filter(r => r.productId === product.id);
  const avgRating = productReviews.length
    ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length
    : 0;
  const stock = Number(product.stock) || 0;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    dispatch(addToCart(product));
    toast.success(`"${product.name}" added to cart!`);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please login to save items');
      return;
    }
    dispatch(toggleWishlist(product.id));
  };

  return (
    <Card className="product-card" onClick={() => navigate(`/products/${product.id}`)}>
      <div className="product-image">
        <img src={product.images?.[0] || product.image || 'https://placehold.co/300x200?text=No+Image'} alt={product.name} />
        {product.condition && (
          <span
            className="condition-badge"
            style={{ background: CONDITION_COLORS[product.condition] || '#6c757d' }}
          >
            {product.condition}
          </span>
        )}
        {stock === 0 && <div className="out-of-stock-overlay">Out of Stock</div>}
        <button
          className={`wishlist-btn ${isWishlisted ? 'wishlisted' : ''}`}
          onClick={handleWishlist}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          {isWishlisted ? <FaHeart /> : <FaRegHeart />}
        </button>
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="product-price">{formatPrice(product.price)}</p>
        <p className="product-description">{product.description?.substring(0, 75)}...</p>
        <div className="product-card-meta">
          {avgRating > 0 ? (
            <span className="product-card-rating">
              <StarRating rating={avgRating} size={13} />
              <span>({productReviews.length})</span>
            </span>
          ) : (
            <span className="product-seller">⭐ {product.sellerName}</span>
          )}
        </div>
        {!isSeller && stock > 0 && (
          <Button variant="primary" onClick={handleAddToCart} className="add-to-cart-btn">
            <FaShoppingCart /> Add to Cart
          </Button>
        )}
        {!isSeller && stock === 0 && (
          <Button variant="secondary" disabled className="add-to-cart-btn">
            Out of Stock
          </Button>
        )}
      </div>
    </Card>
  );
};

export default ProductCard;
