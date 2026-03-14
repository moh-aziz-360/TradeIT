import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FaHeart, FaTrash } from 'react-icons/fa';
import { clearWishlist } from '../redux/slices/wishlistSlice';
import ProductCard from '../components/product/ProductCard';
import Button from '../components/common/Button';
import './Pages.css';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const wishlistIds = useSelector((state) => state.wishlist.items);
  const allProducts = useSelector((state) => state.products.products);
  const wishlistProducts = allProducts.filter(p => wishlistIds.includes(p.id));

  if (wishlistProducts.length === 0) {
    return (
      <div className="container wishlist-empty">
        <FaHeart size={72} color="#e8194b" />
        <h2 className="wishlist-empty-title">Your wishlist is empty</h2>
        <p className="wishlist-empty-sub">Save items you love by clicking the heart icon</p>
        <Button variant="primary" to="/products">Browse Products</Button>
      </div>
    );
  }

  return (
    <div className="container wishlist-page">
      <div className="wishlist-header">
        <h1 className="wishlist-title">My Wishlist <span className="wishlist-count">({wishlistProducts.length})</span></h1>
        <button className="clear-filters-btn" onClick={() => dispatch(clearWishlist())}>
          <FaTrash /> Clear All
        </button>
      </div>
      <div className="featured-grid">
        {wishlistProducts.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
};

export default WishlistPage;
