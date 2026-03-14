import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../../hooks/useAuth';
import { updateOrderStatus } from '../../redux/slices/orderSlice';
import { formatPrice, formatDate } from '../../utils/helpers';
import { ORDER_STATUS } from '../../utils/constants';
import Card from '../common/Card';
import './Seller.css';

const SellerOrders = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const allOrders = useSelector((state) => state.orders.orders);

  const myOrders = allOrders.filter((o) =>
    o.items.some((item) => item.sellerId === user.id)
  );

  const handleStatusChange = (orderId, status) => {
    dispatch(updateOrderStatus({ id: orderId, status }));
  };

  if (myOrders.length === 0) {
    return (
      <Card className="empty-section">
        <h3>No orders yet</h3>
        <p>Orders will appear here once customers purchase your products.</p>
      </Card>
    );
  }

  return (
    <div className="seller-orders">
      <h2>Orders</h2>
      {myOrders.map((order) => {
        const myItems = order.items.filter((item) => item.sellerId === user.id);
        const myTotal = myItems.reduce((s, item) => s + item.price * item.quantity, 0);

        return (
          <Card key={order.id} className="seller-order-card">
            <div className="order-header">
              <div>
                <h3>Order #{order.id.substring(0, 8)}</h3>
                <p>{formatDate(order.createdAt)}</p>
                <p>Customer: {order.userName}</p>
              </div>
              <div className="order-status-control">
                <span className={`order-status ${order.status}`}>{order.status}</span>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  className="status-select"
                >
                  {Object.values(ORDER_STATUS).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="order-items">
              {myItems.map((item) => (
                <div key={item.id} className="order-item">
                  <span>{item.name} x {item.quantity}</span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="order-total">
              <strong>Your earnings: {formatPrice(myTotal)}</strong>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default SellerOrders;
