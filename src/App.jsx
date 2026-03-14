import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SellerDashboardPage from './pages/SellerDashboardPage';
import SellerTipsPage from './pages/SellerTipsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import WishlistPage from './pages/WishlistPage';
import SellerProfilePage from './pages/SellerProfilePage';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Profile from './components/auth/Profile';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import PostServicePage from './pages/PostServicePage';
import MyServicesPage from './pages/MyServicesPage';
import { useAuth } from './hooks/useAuth';
import { isConfigured } from './services/firebase';
import { fetchMarketplaceSnapshot, saveMarketplaceSnapshot } from './services/marketplaceBackend';
import { setServices } from './redux/slices/serviceSlice';
import { setRequests } from './redux/slices/serviceRequestSlice';
import { setNotificationState } from './redux/slices/notificationSlice';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const SellerRoute = ({ children }) => {
  const { isAuthenticated, isSeller } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!isSeller) return <Navigate to="/" />;
  return children;
};

const App = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [remoteReady, setRemoteReady] = useState(false);
  const services = useSelector((s) => s.services.services);
  const requests = useSelector((s) => s.serviceRequests.requests);
  const notificationItems = useSelector((s) => s.notifications.items);
  const notificationPreferences = useSelector((s) => s.notifications.preferences);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!isConfigured) {
        setRemoteReady(true);
        return;
      }

      const remote = await fetchMarketplaceSnapshot(user?.id || null);
      if (!active) return;

      if (remote) {
        dispatch(setServices(remote.services));
        dispatch(setRequests(remote.requests));
        dispatch(setNotificationState({
          items: remote.notifications,
          preferences: remote.notificationPreferences,
        }));
      }

      setRemoteReady(true);
    };

    load();
    return () => {
      active = false;
    };
  }, [dispatch, user?.id]);

  useEffect(() => {
    if (!remoteReady || !isConfigured || !user?.id) return;

    const timer = setTimeout(() => {
      saveMarketplaceSnapshot({
        services,
        requests,
        notifications: notificationItems,
        notificationPreferences,
      }, user.id);
    }, 500);

    return () => clearTimeout(timer);
  }, [remoteReady, services, requests, notificationItems, notificationPreferences, user?.id]);

  return (
    <div className="app-shell">
      <Navbar />
      <ScrollToTop />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/cart" element={<PrivateRoute><CartPage /></PrivateRoute>} />
          <Route path="/checkout" element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><OrderHistoryPage /></PrivateRoute>} />
          <Route path="/wishlist" element={<PrivateRoute><WishlistPage /></PrivateRoute>} />
          <Route path="/seller/tips" element={<SellerTipsPage />} />
          <Route path="/seller/dashboard" element={<SellerRoute><SellerDashboardPage /></SellerRoute>} />
          <Route path="/seller/:id" element={<SellerProfilePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:id" element={<ServiceDetailPage />} />
          <Route path="/post-service" element={<PrivateRoute><PostServicePage /></PrivateRoute>} />
          <Route path="/my-services" element={<PrivateRoute><MyServicesPage /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3000} />
    </div>
  );
};

export default App;
