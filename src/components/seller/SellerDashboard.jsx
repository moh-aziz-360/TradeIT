import React from 'react';
import { useSelector } from 'react-redux';
import { FaBoxOpen, FaShoppingBag, FaDollarSign, FaChartLine, FaExclamationTriangle } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { formatPrice, formatDate } from '../../utils/helpers';
import Card from '../common/Card';
import './Seller.css';

const SellerDashboard = () => {
  const { user } = useAuth();
  const allProducts = useSelector((state) => state.products.products);
  const allOrders = useSelector((state) => state.orders.orders);

  if (!user?.id) return null;

  const myProducts = allProducts.filter((p) => p.sellerId === user.id);
  const myOrders = allOrders.filter((o) =>
    o.items.some((item) => item.sellerId === user.id)
  );

  const totalRevenue = myOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, order) => {
      const myItems = order.items.filter((item) => item.sellerId === user.id);
      return sum + myItems.reduce((s, item) => s + item.price * item.quantity, 0);
    }, 0);

  const pendingOrders = myOrders.filter((o) => o.status === 'pending').length;
  const lowStockProducts = myProducts.filter((p) => {
    const stock = Number(p.stock) || 0;
    return stock > 0 && stock <= 3;
  });
  const outOfStock = myProducts.filter((p) => (Number(p.stock) || 0) === 0);

  const recentOrders = [...myOrders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="seller-dashboard">
      <h2>Welcome back, {user?.name}! 👋</h2>
      <p className="dashboard-subtitle">Here's your TradeIT store overview</p>

      {/* Stats */}
      <div className="stats-cards">
        <Card className="stat-card">
          <FaBoxOpen size={36} color="#007bff" />
          <div className="stat-info">
            <h3>{myProducts.length}</h3>
            <p>Products Listed</p>
          </div>
        </Card>
        <Card className="stat-card">
          <FaShoppingBag size={36} color="#28a745" />
          <div className="stat-info">
            <h3>{myOrders.length}</h3>
            <p>Total Orders</p>
          </div>
        </Card>
        <Card className="stat-card">
          <FaChartLine size={36} color="#ffc107" />
          <div className="stat-info">
            <h3>{pendingOrders}</h3>
            <p>Pending Orders</p>
          </div>
        </Card>
        <Card className="stat-card">
          <FaDollarSign size={36} color="#28a745" />
          <div className="stat-info">
            <h3>{formatPrice(totalRevenue)}</h3>
            <p>Total Revenue</p>
          </div>
        </Card>
      </div>

      {/* Alerts */}
      {(lowStockProducts.length > 0 || outOfStock.length > 0) && (
        <Card className="alerts-card">
          <h3><FaExclamationTriangle color="#ffc107" /> Inventory Alerts</h3>
          {outOfStock.map((p) => (
            <div key={p.id} className="alert-item alert-danger">
              <strong>{p.name}</strong> — Out of stock
            </div>
          ))}
          {lowStockProducts.map((p) => (
            <div key={p.id} className="alert-item alert-warning">
              <strong>{p.name}</strong> — Only {p.stock} left
            </div>
          ))}
        </Card>
      )}

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <Card className="recent-orders-card">
          <h3>Recent Orders</h3>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => {
                const myItems = order.items.filter((i) => i.sellerId === user.id);
                return (
                  <tr key={order.id}>
                    <td>#{order.id.substring(0, 8).toUpperCase()}</td>
                    <td>{order.userName}</td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{myItems.map((i) => i.name).join(', ')}</td>
                    <td><span className={`order-status ${order.status}`}>{order.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      {myProducts.length === 0 && (
        <Card className="empty-dashboard">
          <h3>No products yet</h3>
          <p>Go to "My Products" tab to add your first product and start selling!</p>
        </Card>
      )}
    </div>
  );
};

export default SellerDashboard;
