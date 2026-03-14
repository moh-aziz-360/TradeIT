import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaBars, FaTimes, FaClipboardList, FaHeart, FaTachometerAlt, FaMoon, FaSun, FaTools } from 'react-icons/fa';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { firebaseLogout } from '../../services/oauthService';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../theme/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user, isSeller } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const cartItems = useSelector((state) => state.cart.items);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = useSelector((state) => state.wishlist.items.length);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await firebaseLogout(); // no-op if not an OAuth session
    dispatch(logout());
    navigate('/');
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-content">

        {/* LEFT — brand */}
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <img src="/favicon.png" alt="TradeIT" className="brand-icon-img" />
          <span className="brand-name">TradeIT</span>
        </Link>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Collapsible wrapper — display:contents on desktop, dropdown on mobile */}
        <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>

          {/* CENTER — nav links */}
          <div className="navbar-center">
            <Link to="/" onClick={closeMenu}>Home</Link>
            <Link to="/products" onClick={closeMenu}>Products</Link>
            <Link to="/services" onClick={closeMenu}>Services</Link>
            {isAuthenticated && isSeller && (
              <Link to="/seller/dashboard" onClick={closeMenu} className="nav-link">
                <FaTachometerAlt /> Dashboard
              </Link>
            )}
            {isAuthenticated && !isSeller && (
              <Link to="/orders" className="nav-link" onClick={closeMenu}>
                <FaClipboardList /> My Orders
              </Link>
            )}
            {isAuthenticated && (
              <Link to="/my-services" className="nav-link" onClick={closeMenu}>
                <FaTools /> My Services
              </Link>
            )}
          </div>

          {/* RIGHT — user actions */}
          <div className="navbar-right">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <span className="theme-toggle-icon">
                {theme === 'dark' ? <FaSun /> : <FaMoon />}
              </span>
              <span className="theme-toggle-label">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            {isAuthenticated ? (
              <>
                {!isSeller && (
                  <>
                    <Link to="/wishlist" className="cart-link" onClick={closeMenu} title="Wishlist">
                      <FaHeart />
                      {wishlistCount > 0 && <span className="cart-badge">{wishlistCount}</span>}
                    </Link>
                    <Link to="/cart" className="cart-link" onClick={closeMenu}>
                      <FaShoppingCart />
                      {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </Link>
                  </>
                )}
                <Link to="/profile" className="nav-link" onClick={closeMenu}>
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt={user.name} className="avatar-photo" />
                  ) : (
                    <span className="avatar-initials">{user?.name?.charAt(0).toUpperCase()}</span>
                  )}
                  {user?.name}
                </Link>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenu}>Login</Link>
                <Link to="/register" className="btn btn-primary register-btn" onClick={closeMenu}>Register</Link>
              </>
            )}
          </div>

        </div>

      </div>
    </nav>
  );
};

export default Navbar;
