import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { FaShoppingBag, FaTimesCircle } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { updateOrderStatus } from '../../redux/slices/orderSlice';
import { formatPrice, formatDate } from '../../utils/helpers';
import { toast } from 'react-toastify';
import Card from '../common/Card';
import Button from '../common/Button';
import './Buyer.css';

const OrderHistory = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const orders = useSelector((state) => {
    if (!user?.id) return [];
    return [...state.orders.orders]
      .filter((order) => order.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  });

  const handleCancel = (orderId) => {
    if (window.confirm('Cancel this order?')) {
      dispatch(updateOrderStatus({ id: orderId, status: 'cancelled' }));
      toast.info('Order cancelled.');
    }
  };

  if (orders.length === 0) {
    return (
      <div className="container empty-orders">
        <FaShoppingBag size={80} color="#ccc" />
        <h2>No orders yet</h2>
        <p>Start shopping to see your orders here</p>
        <Button variant="primary" to="/products">Browse Products</Button>
      </div>
    );
  }

  return (
    <div className="container orders-container">
      <h1>My Orders</h1>
      <p className="orders-count">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
      {orders.map((order) => (
        <Card key={order.id} className="order-card">
          <div className="order-header">
            <div>
              <h3>Order #{order.id.substring(0, 10).toUpperCase()}</h3>
              <p className="order-date">{formatDate(order.createdAt)}</p>
              {order.paymentMethod && (
                <p className="order-payment">
                  {order.paymentMethod === 'cod' ? '💵 Cash on Delivery'
                    : order.paymentMethod === 'mobile' ? '📱 Mobile Money'
                      : '💳 Card'}
                </p>
              )}
            </div>
            <span className={`order-status ${order.status}`}>{order.status}</span>
          </div>

          <div className="order-items">
            {order.items.map((item) => (
              <div key={item.id} className="order-item">
                <span>
                  <Link to={`/products/${item.id}`} className="order-item-link">
                    {item.name}
                  </Link>{' '}
                  × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="order-footer">
            <strong className="order-total-text">Total: {formatPrice(order.total)}</strong>
            {(order.status === 'pending' || order.status === 'paid') && (
              <Button variant="danger" onClick={() => handleCancel(order.id)} className="cancel-order-btn">
                <FaTimesCircle /> Cancel Order
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
};

export default OrderHistory;
