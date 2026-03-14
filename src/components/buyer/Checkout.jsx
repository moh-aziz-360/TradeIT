import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FaCreditCard, FaMoneyBillWave, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import { createOrder } from '../../redux/slices/orderSlice';
import { clearCart } from '../../redux/slices/cartSlice';
import { decreaseStock } from '../../redux/slices/productSlice';
import { generateId, formatPrice } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import Card from '../common/Card';
import './Buyer.css';

const STEPS = ['Shipping', 'Payment', 'Confirm'];

const Checkout = () => {
  const { register, handleSubmit, getValues, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const cartItems = useSelector((state) => state.cart.items);
  const [step, setStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingData, setShippingData] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    if (cartItems.length === 0 && step < 3) {
      navigate('/cart');
    }
  }, [cartItems.length, step, navigate]);

  const handleShippingSubmit = (data) => {
    setShippingData(data);
    setStep(1);
  };

  const handlePaymentNext = () => {
    setStep(2);
  };

  const handlePlaceOrder = () => {
    if (!user?.id) {
      toast.error('Please log in to place your order');
      navigate('/login');
      return;
    }

    const order = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      items: cartItems,
      total,
      shippingAddress: shippingData,
      paymentMethod,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    dispatch(createOrder(order));
    dispatch(decreaseStock(cartItems.map(item => ({ id: item.id, quantity: item.quantity }))));
    dispatch(clearCart());
    setPlacedOrder(order);
    setStep(3);
    toast.success('Order placed successfully! 🎉');
  };

  // Order success screen
  if (step === 3 && placedOrder) {
    return (
      <div className="container checkout-success">
        <FaCheckCircle size={72} color="#28a745" />
        <h1>Order Placed!</h1>
        <p>Thank you, <strong>{user?.name}</strong>. Your order has been received.</p>
        <Card className="success-order-summary">
          <p><strong>Order ID:</strong> #{placedOrder.id.substring(0, 10).toUpperCase()}</p>
          <p><strong>Payment:</strong> {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card (Simulated)'}</p>
          <p><strong>Total:</strong> {formatPrice(placedOrder.total)}</p>
          <p><strong>Status:</strong> <span className="order-status pending">Pending</span></p>
        </Card>
        <div className="success-actions">
          <Button variant="primary" onClick={() => navigate('/orders')}>View My Orders</Button>
          <Button variant="secondary" onClick={() => navigate('/products')}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0 && step < 3) {
    return null;
  }

  return (
    <div className="container checkout-container">
      {/* Step indicator */}
      <div className="checkout-steps">
        {STEPS.map((label, i) => (
          <div key={label} className={`checkout-step ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <div className="step-circle">{i < step ? '✓' : i + 1}</div>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <div className="checkout-content">
        {/* LEFT: step forms */}
        <div>
          {step === 0 && (
            <Card className="checkout-form">
              <h2>Shipping Information</h2>
              <form onSubmit={handleSubmit(handleShippingSubmit)}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    defaultValue={user?.name}
                    {...register('fullName', { required: 'Full name is required' })}
                    className={errors.fullName ? 'error' : ''}
                  />
                  {errors.fullName && <span className="error-message">{errors.fullName.message}</span>}
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    {...register('phone', { required: 'Phone number is required' })}
                    className={errors.phone ? 'error' : ''}
                  />
                  {errors.phone && <span className="error-message">{errors.phone.message}</span>}
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    rows="3"
                    {...register('address', { required: 'Address is required' })}
                    className={errors.address ? 'error' : ''}
                  />
                  {errors.address && <span className="error-message">{errors.address.message}</span>}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      {...register('city', { required: 'City is required' })}
                      className={errors.city ? 'error' : ''}
                    />
                    {errors.city && <span className="error-message">{errors.city.message}</span>}
                  </div>
                  <div className="form-group">
                    <label>Zip Code</label>
                    <input
                      type="text"
                      {...register('zipCode', { required: 'Zip code is required' })}
                      className={errors.zipCode ? 'error' : ''}
                    />
                    {errors.zipCode && <span className="error-message">{errors.zipCode.message}</span>}
                  </div>
                </div>
                <Button type="submit" variant="primary" className="place-order-btn">
                  Continue to Payment
                </Button>
              </form>
            </Card>
          )}

          {step === 1 && (
            <Card className="checkout-form">
              <h2>Payment Method</h2>
              <div className="payment-options">
                <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <FaMoneyBillWave size={28} color="#28a745" />
                  <div>
                    <strong>Cash on Delivery</strong>
                    <p>Pay when you receive your order</p>
                  </div>
                </label>
                <label className={`payment-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                  />
                  <FaCreditCard size={28} color="#007bff" />
                  <div>
                    <strong>Credit / Debit Card</strong>
                    <p>Simulated — no real charge</p>
                  </div>
                </label>
              </div>

              {paymentMethod === 'card' && (
                <div className="card-form">
                  <div className="form-group">
                    <label>Card Number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" maxLength={19} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry</label>
                      <input type="text" placeholder="MM/YY" maxLength={5} />
                    </div>
                    <div className="form-group">
                      <label>CVV</label>
                      <input type="text" placeholder="123" maxLength={3} />
                    </div>
                  </div>
                </div>
              )}

              <div className="step-nav">
                <Button variant="secondary" onClick={() => setStep(0)}>
                  <FaArrowLeft /> Back
                </Button>
                <Button variant="primary" onClick={handlePaymentNext} className="place-order-btn">
                  Review Order
                </Button>
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card className="checkout-form">
              <h2>Review & Confirm</h2>
              <div className="review-section">
                <h3>Shipping To</h3>
                <p>{shippingData?.fullName}</p>
                <p>{shippingData?.address}, {shippingData?.city} {shippingData?.zipCode}</p>
                <p>📞 {shippingData?.phone}</p>
              </div>
              <div className="review-section">
                <h3>Payment</h3>
                <p>{paymentMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Card (Simulated)'}</p>
              </div>
              <div className="step-nav">
                <Button variant="secondary" onClick={() => setStep(1)}>
                  <FaArrowLeft /> Back
                </Button>
                <Button variant="primary" onClick={handlePlaceOrder} className="place-order-btn">
                  Place Order — {formatPrice(total)}
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* RIGHT: order summary */}
        <div className="checkout-summary">
          <Card>
            <h2>Order Summary</h2>
            <div className="order-items">
              {cartItems.map(item => (
                <div key={item.id} className="order-item">
                  <span>{item.name} × {item.quantity}</span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="summary-row">
              <span>Subtotal</span>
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
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
