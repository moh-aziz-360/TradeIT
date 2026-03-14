import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { FaTrash, FaPen, FaStar } from 'react-icons/fa';
import { addReview, deleteReview } from '../../redux/slices/reviewSlice';
import { generateId } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';
import StarRating from '../common/StarRating';
import { toast } from 'react-toastify';
import './Product.css';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

const ProductReviews = ({ productId }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isSeller } = useAuth();
  const allReviews = useSelector((s) => s.reviews.reviews);

  const reviews = allReviews.filter((r) => r.productId === productId);
  const myReview = reviews.find((r) => r.userId === user?.id);

  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [hovered, setHovered] = useState(0);

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const openForm = (edit = false) => {
    if (edit && myReview) {
      setRating(myReview.rating);
      setComment(myReview.comment || '');
      setEditing(true);
    } else {
      setRating(0);
      setComment('');
      setEditing(false);
    }
    setOpen(true);
  };

  const handleSubmit = () => {
    if (!user?.id) {
      toast.error('Please log in to submit a review');
      return;
    }
    if (!rating) { toast.error('Please select a star rating'); return; }
    dispatch(addReview({
      id: myReview?.id || generateId(),
      productId,
      userId: user.id,
      userName: user.name,
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    }));
    toast.success(editing ? 'Review updated!' : 'Review submitted! Thanks 🙏');
    setOpen(false);
    setEditing(false);
  };

  const handleDelete = () => {
    if (!myReview?.id) return;
    dispatch(deleteReview(myReview.id));
    setRating(0);
    setComment('');
    toast.info('Review removed');
  };

  const canReview = isAuthenticated; // any logged-in user can review

  return (
    <section className="reviews-section">
      {/* Header */}
      <div className="reviews-header">
        <h2>Customer Reviews</h2>
        {reviews.length > 0 && (
          <div className="reviews-avg">
            <StarRating rating={avgRating} size={20} />
            <span>{avgRating.toFixed(1)} out of 5</span>
            <span className="reviews-count">({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
          </div>
        )}
      </div>

      {/* Write-review trigger */}
      {canReview && !myReview && !open && (
        <div className="review-cta-banner">
          <div className="review-cta-text">
            <strong>Enjoyed this product?</strong>
            <span>Share your thoughts and help other buyers.</span>
          </div>
          <button className="write-review-btn" onClick={() => openForm(false)}>
            <FaStar /> Write a Review
          </button>
        </div>
      )}

      {/* Existing review actions */}
      {canReview && myReview && !open && (
        <div className="review-card review-card-mine">
          <div className="review-card-header">
            <div className="review-avatar">{myReview.userName[0].toUpperCase()}</div>
            <div>
              <strong>{myReview.userName}</strong>
              <span className="review-you-badge">You</span>
              <div><StarRating rating={myReview.rating} size={15} /></div>
            </div>
            <div className="review-card-actions">
              <button onClick={() => openForm(true)} title="Edit"><FaPen size={13} /></button>
              <button onClick={handleDelete} title="Delete" className="review-delete-btn"><FaTrash size={13} /></button>
            </div>
          </div>
          {myReview.comment && <p className="review-comment">{myReview.comment}</p>}
        </div>
      )}

      {/* Inline review form */}
      {canReview && open && (
        <div className="review-form">
          <h3>{editing ? 'Edit Your Review' : 'Write a Review'}</h3>

          {/* Interactive star picker */}
          <div className="review-stars-input">
            <span className="rating-prompt">Your rating:</span>
            <span style={{ display: 'inline-flex', gap: 4 }}>
              {[1, 2, 3, 4, 5].map(star => (
                <FaStar
                  key={star}
                  size={30}
                  style={{ cursor: 'pointer', transition: 'transform 0.1s' }}
                  color={(hovered || rating) >= star ? '#f59e0b' : '#d1d5db'}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                />
              ))}
            </span>
            {(hovered || rating) > 0 && (
              <span className="rating-label">{LABELS[hovered || rating]}</span>
            )}
          </div>

          <textarea
            rows={4}
            placeholder="Share your experience with this product (optional)..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="review-textarea"
            autoFocus
          />
          <div className="review-form-actions">
            <button className="review-submit-btn" onClick={handleSubmit}>
              {editing ? 'Update Review' : 'Submit Review'}
            </button>
            <button className="review-cancel-btn" onClick={() => setOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Not logged in prompt */}
      {!isAuthenticated && (
        <p className="review-purchase-note">
          <Link to="/login" style={{ color: '#7c3aed', fontWeight: 600 }}>Log in</Link> to leave a review.
        </p>
      )}

      {/* All other reviews */}
      {reviews.length === 0 && (
        <p className="no-reviews">No reviews yet — be the first!</p>
      )}

      <div className="reviews-list">
        {reviews
          .filter((r) => r.userId !== user?.id)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((r) => (
            <div key={r.id} className="review-card">
              <div className="review-card-header">
                <div className="review-avatar">{r.userName[0].toUpperCase()}</div>
                <div>
                  <strong>{r.userName}</strong>
                  <div><StarRating rating={r.rating} size={14} /></div>
                </div>
                <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              {r.comment && <p className="review-comment">{r.comment}</p>}
            </div>
          ))}
      </div>
    </section>
  );
};

export default ProductReviews;
