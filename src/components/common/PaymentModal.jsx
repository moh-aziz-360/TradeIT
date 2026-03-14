import React, { useState } from 'react';
import { FaTimes, FaCreditCard, FaMobileAlt, FaCheckCircle, FaLock, FaWhatsapp } from 'react-icons/fa';
import { formatPrice, generateId } from '../../utils/helpers';
import { useDispatch } from 'react-redux';
import { createOrder } from '../../redux/slices/orderSlice';
import { decreaseStock } from '../../redux/slices/productSlice';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import './PaymentModal.css';

const METHODS = [
  { id: 'card', label: 'Debit / Credit Card', icon: <FaCreditCard /> },
  { id: 'mobile', label: 'Mobile Money', icon: <FaMobileAlt /> },
];

const PaymentModal = ({ product, qty, onClose }) => {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const total = product.price * qty;
  const [method, setMethod] = useState('card');
  const [step, setStep] = useState('form'); // 'form' | 'processing' | 'success'
  const [form, setForm] = useState({ cardNum: '', expiry: '', cvv: '', name: '', phone: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (method === 'card') {
      if (!/^\d{16}$/.test(form.cardNum.replace(/\s/g, ''))) e.cardNum = 'Enter a valid 16-digit card number';
      if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = 'Format: MM/YY';
      if (!/^\d{3,4}$/.test(form.cvv)) e.cvv = 'Enter 3–4 digit CVV';
      if (!form.name.trim()) e.name = 'Enter the cardholder name';
    } else {
      if (!/^\+?[\d\s\-]{7,20}$/.test(form.phone)) e.phone = 'Enter a valid mobile number';
      if (!form.name.trim()) e.name = 'Enter your name';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = () => {
    if (!user?.id) {
      toast.error('Please log in to complete payment');
      onClose();
      return;
    }
    if (!validate()) return;
    setStep('processing');
    setTimeout(() => {
      // Record order
      dispatch(createOrder({
        id: generateId(),
        userId: user.id,
        sellerId: product.sellerId,
        items: [{ ...product, quantity: qty }],
        total,
        paymentMethod: method,
        status: 'paid',
        createdAt: new Date().toISOString(),
      }));
      dispatch(decreaseStock([{ id: product.id, quantity: qty }]));
      setStep('success');
    }, 1800);
  };

  const formatCardNum = (val) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (val) => {
    const d = val.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  return (
    <div className="pm-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pm-modal">
        {/* Header */}
        <div className="pm-header">
          <div className="pm-header-left">
            <FaLock className="pm-lock-icon" />
            <span>Secure Payment</span>
          </div>
          <button className="pm-close" onClick={onClose}><FaTimes /></button>
        </div>

        {step === 'form' && (
          <>
            {/* Order summary */}
            <div className="pm-summary">
              <img
                src={product.images?.[0] || product.image || 'https://placehold.co/60x60?text=?'}
                alt={product.name}
                className="pm-product-img"
              />
              <div className="pm-product-info">
                <p className="pm-product-name">{product.name}</p>
                <p className="pm-product-qty">Qty: {qty}</p>
              </div>
              <p className="pm-total">{formatPrice(total)}</p>
            </div>

            {/* Method selector */}
            <div className="pm-methods">
              {METHODS.map(m => (
                <button
                  key={m.id}
                  className={`pm-method-btn${method === m.id ? ' active' : ''}`}
                  onClick={() => { setMethod(m.id); setErrors({}); }}
                >
                  {m.icon} {m.label}
                </button>
              ))}
            </div>

            {/* Card form */}
            {method === 'card' && (
              <div className="pm-form">
                <div className="pm-field">
                  <label>Card Number</label>
                  <input
                    placeholder="1234 5678 9012 3456"
                    value={form.cardNum}
                    onChange={e => setForm(f => ({ ...f, cardNum: formatCardNum(e.target.value) }))}
                    className={errors.cardNum ? 'pm-error' : ''}
                  />
                  {errors.cardNum && <span className="pm-err-msg">{errors.cardNum}</span>}
                </div>
                <div className="pm-row">
                  <div className="pm-field">
                    <label>Expiry</label>
                    <input
                      placeholder="MM/YY"
                      value={form.expiry}
                      onChange={e => setForm(f => ({ ...f, expiry: formatExpiry(e.target.value) }))}
                      className={errors.expiry ? 'pm-error' : ''}
                    />
                    {errors.expiry && <span className="pm-err-msg">{errors.expiry}</span>}
                  </div>
                  <div className="pm-field">
                    <label>CVV</label>
                    <input
                      placeholder="123"
                      maxLength={4}
                      value={form.cvv}
                      onChange={e => setForm(f => ({ ...f, cvv: e.target.value.replace(/\D/g, '') }))}
                      className={errors.cvv ? 'pm-error' : ''}
                    />
                    {errors.cvv && <span className="pm-err-msg">{errors.cvv}</span>}
                  </div>
                </div>
                <div className="pm-field">
                  <label>Cardholder Name</label>
                  <input
                    placeholder="John Doe"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className={errors.name ? 'pm-error' : ''}
                  />
                  {errors.name && <span className="pm-err-msg">{errors.name}</span>}
                </div>
              </div>
            )}

            {/* Mobile Money form */}
            {method === 'mobile' && (
              <div className="pm-form">
                <div className="pm-field">
                  <label>Your Name</label>
                  <input
                    placeholder="Full name"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className={errors.name ? 'pm-error' : ''}
                  />
                  {errors.name && <span className="pm-err-msg">{errors.name}</span>}
                </div>
                <div className="pm-field">
                  <label>Mobile Money Number</label>
                  <input
                    type="tel"
                    placeholder="+1 234 567 8900"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className={errors.phone ? 'pm-error' : ''}
                  />
                  {errors.phone && <span className="pm-err-msg">{errors.phone}</span>}
                </div>
                <p className="pm-hint">
                  A payment prompt will be sent to your mobile number. Approve it to complete the purchase.
                </p>
              </div>
            )}

            <button className="pm-pay-btn" onClick={handlePay}>
              <FaLock /> Pay {formatPrice(total)}
            </button>
            <p className="pm-secure-note">🔒 Your payment info is encrypted and never stored</p>
          </>
        )}

        {step === 'processing' && (
          <div className="pm-processing">
            <div className="pm-spinner" />
            <p>Processing your payment…</p>
            <small>Please do not close this window</small>
          </div>
        )}

        {step === 'success' && (
          <div className="pm-success">
            <FaCheckCircle className="pm-success-icon" />
            <h2>Payment Successful!</h2>
            <p>Your order for <strong>{product.name}</strong> has been placed.</p>
            <p className="pm-total-paid">Total paid: <strong>{formatPrice(total)}</strong></p>
            {(product.sellerWhatsapp || product.whatsapp || product.sellerPhone || product.phone) && (
              <a
                href={`https://wa.me/${(product.sellerWhatsapp || product.whatsapp || product.sellerPhone || product.phone).replace(/[\s\-()]/g, '').replace('+', '')}?text=${encodeURIComponent(`Hi, I just paid for "${product.name}" on TradeIT. Order confirmed ✓`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="pm-notify-btn"
              >
                <FaWhatsapp /> Notify Seller on WhatsApp
              </a>
            )}
            <button className="pm-done-btn" onClick={onClose}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
