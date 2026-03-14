import React from 'react';
import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaInstagram, FaLinkedin, FaHeart, FaArrowRight, FaShieldAlt, FaBolt, FaUsers, FaMapMarkerAlt, FaEnvelope, FaGem } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import './Footer.css';

const Footer = () => {
  const { isAuthenticated, isSeller } = useAuth();
  const sellerEntryPath = isSeller ? '/seller/dashboard' : '/register?role=seller';
  const signInPath = isAuthenticated ? (isSeller ? '/seller/dashboard' : '/profile') : '/login';
  const signInLabel = isAuthenticated ? (isSeller ? 'Open Seller Dashboard' : 'My Account') : 'Sign In';
  const createAccountPath = isAuthenticated ? sellerEntryPath : '/register';
  const createAccountLabel = isAuthenticated ? (isSeller ? 'Seller Dashboard' : 'Become a Seller') : 'Create Account';

  return (
    <footer className="footer">
      {/* Gold shimmer accent line */}
      <div className="footer-topline" />

      <div className="footer-body">
        {/* Top section: brand + newsletter */}
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <div className="footer-logo-gem"><FaGem /></div>
              <span className="footer-logo-wordmark">Trade<span className="footer-logo-it">IT</span></span>
            </Link>
            <p className="footer-tagline">
              A community-driven marketplace where students buy, sell and trade.
              Safe, simple and 100% free to join.
            </p>
            <div className="footer-trust-pills">
              <span className="footer-pill"><FaShieldAlt /> Secure</span>
              <span className="footer-pill"><FaBolt /> Free</span>
              <span className="footer-pill"><FaUsers /> Community</span>
            </div>
            <div className="footer-socials">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub /></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><FaTwitter /></a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
            </div>
          </div>

          <div className="footer-newsletter">
            <span className="footer-nl-kicker">Stay in the loop</span>
            <h4 className="footer-nl-heading">Exclusive deals, straight to your inbox</h4>
            <p className="footer-nl-sub">Join thousands of students discovering great listings every day.</p>
            <form className="footer-nl-form" onSubmit={(e) => e.preventDefault()}>
              <div className="footer-nl-field">
                <FaEnvelope className="footer-nl-icon" />
                <input type="email" placeholder="Your email address" />
              </div>
              <button type="submit" className="footer-nl-btn">
                Subscribe <FaArrowRight />
              </button>
            </form>
          </div>
        </div>

        {/* Divider */}
        <div className="footer-rule" />

        {/* Middle: link columns */}
        <div className="footer-links-grid">
          <div className="footer-col">
            <h5 className="footer-col-heading">Marketplace</h5>
            <ul>
              <li><Link to="/products">Browse All Products</Link></li>
              <li><Link to="/products?category=Electronics">Electronics</Link></li>
              <li><Link to="/products?category=Books">Books &amp; Notes</Link></li>
              <li><Link to="/products?category=Clothing">Clothing &amp; Accessories</Link></li>
              <li><Link to="/products?category=Sports">Sports &amp; Fitness</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5 className="footer-col-heading">For Sellers</h5>
            <ul>
              <li><Link to={sellerEntryPath}>Start Selling Free</Link></li>
              <li><Link to={sellerEntryPath}>Seller Dashboard</Link></li>
              <li><Link to="/seller/tips">How It Works</Link></li>
              <li><Link to="/seller/tips">Seller Tips</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5 className="footer-col-heading">Account</h5>
            <ul>
              <li><Link to={signInPath}>{signInLabel}</Link></li>
              <li><Link to={createAccountPath}>{createAccountLabel}</Link></li>
              <li><Link to="/orders">My Orders</Link></li>
              <li><Link to="/wishlist">My Wishlist</Link></li>
              <li><Link to="/profile">Profile Settings</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5 className="footer-col-heading">Contact</h5>
            <ul>
              <li><a href="mailto:support@tradeit.app"><FaEnvelope style={{ marginRight: 6 }} />support@tradeit.app</a></li>
              <li><a href="https://maps.google.com/?q=Student+Hub+Campus" target="_blank" rel="noopener noreferrer"><FaMapMarkerAlt style={{ marginRight: 6 }} />Student Hub, Campus</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-rule footer-rule-bottom" />
        <div className="footer-bottom">
          <p className="footer-copyright">
            © {new Date().getFullYear()} <strong>TradeIT</strong>. All rights reserved.
          </p>
          <div className="footer-legal-links">
            <a href="mailto:support@tradeit.app?subject=Privacy%20Policy%20Request">Privacy Policy</a>
            <span>·</span>
            <a href="mailto:support@tradeit.app?subject=Terms%20of%20Service%20Request">Terms of Service</a>
            <span>·</span>
            <a href="mailto:support@tradeit.app?subject=Cookie%20Policy%20Request">Cookie Policy</a>
          </div>
          <p className="footer-made-with">
            Made with <FaHeart className="footer-heart" /> for students
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

