import React, { useState } from 'react';
import SellerDashboard from '../components/seller/SellerDashboard';
import SellerProducts from '../components/seller/SellerProducts';
import SellerOrders from '../components/seller/SellerOrders';
import './Pages.css';

const SellerDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="container seller-page">
      <div className="seller-tabs">
        <button
          className={`seller-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`seller-tab ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          My Products
        </button>
        <button
          className={`seller-tab ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders
        </button>
      </div>

      <div className="seller-tab-content">
        {activeTab === 'dashboard' && <SellerDashboard />}
        {activeTab === 'products' && <SellerProducts />}
        {activeTab === 'orders' && <SellerOrders />}
      </div>
    </div>
  );
};

export default SellerDashboardPage;
