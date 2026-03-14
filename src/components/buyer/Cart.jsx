import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaShoppingBag, FaMinus, FaPlus } from 'react-icons/fa';
import { removeFromCart, updateQuantity, clearCart } from '../../redux/slices/cartSlice';
import { formatPrice } from '../../utils/helpers';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import Card from '../common/Card';
import './Buyer.css';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector((state) => state.cart.items);

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleQuantityChange = (id, delta, currentQty) => {
    const newQty = currentQty + delta;
    if (newQty <= 0) {
      dispatch(removeFromCart(id));
    } else {
      dispatch(updateQuantity({ id, quantity: newQty }));
    }
  };

  const handleRemove = (id, name) => {
    dispatch(removeFromCart(id));
    toast.info(`"${name}" removed from cart`);
  };

  const handleClearAll = () => {
    if (window.confirm('Remove all items from cart?')) {
      dispatch(clearCart());
      toast.info('Cart cleared');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container empty-cart">
        <FaShoppingBag size={80} color="#ccc" />
        <h2>Your cart is empty</h2>
        <p>Add some products to get started</p>
        <Button variant="primary" onClick={() => navigate('/products')}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <div className="container cart-container">
      <div className="cart-header">
        <h1>Shopping Cart <span className="cart-count">({itemCount} item{itemCount !== 1 ? 's' : ''})</span></h1>
        <button className="clear-cart-btn" onClick={handleClearAll}>
          <FaTrash /> Clear All
        </button>
      </div>

      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map(item => (
            <Card key={item.id} className="cart-item">
              <img
                src={item.images?.[0] || item.image || 'https://placehold.co/100x100?text=Item'}
                alt={item.name}
                onClick={() => navigate(`/products/${item.id}`)}
                style={{ cursor: 'pointer' }}
              />
              <div className="cart-item-info">
                <h3
                  onClick={() => navigate(`/products/${item.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  {item.name}
                </h3>
                <p className="cart-item-price">{formatPrice(item.price)}</p>
                {item.condition && <p className="cart-item-condition">{item.condition}</p>}
              </div>
              <div className="cart-item-actions">
                <div className="qty-controls">
                  <button
                    className="qty-btn"
                    onClick={() => handleQuantityChange(item.id, -1, item.quantity)}
                  >
                    <FaMinus />
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => handleQuantityChange(item.id, +1, item.quantity)}
                  >
                    <FaPlus />
                  </button>
                </div>
                <p className="cart-item-subtotal">{formatPrice(item.price * item.quantity)}</p>
                <Button variant="danger" onClick={() => handleRemove(item.id, item.name)} className="remove-btn">
                  <FaTrash />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Items ({itemCount})</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span className="free-shipping">Free</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Button variant="primary" onClick={() => navigate('/checkout')} className="checkout-btn">
            Proceed to Checkout
          </Button>
          <button className="continue-shopping-link" onClick={() => navigate('/products')}>
            ← Continue Shopping
          </button>
        </Card>
      </div>
    </div>
  );
};

export default Cart;
