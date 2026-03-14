import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaStore, FaGoogle, FaGithub, FaSpinner, FaEnvelope, FaLock, FaShieldAlt, FaUsers, FaBolt } from 'react-icons/fa';
import { login, setError } from '../../redux/slices/authSlice';
import { loginUser } from '../../services/authService';
import {
  signInWithGoogle, signInWithGithub,
  findOrCreateOAuthUser, oauthUserExists, generateToken,
} from '../../services/oauthService';
import { getStorageJSON } from '../../utils/helpers';
import OAuthRoleModal from './OAuthRoleModal';
import { toast } from 'react-toastify';
import { useAuth } from '../../hooks/useAuth';
import './AuthModern.css';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [pendingOAuthUser, setPendingOAuthUser] = useState(null); // for role-pick modal

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    try {
      const { user, token } = loginUser({ email: data.email, password: data.password });
      dispatch(login({ user, token, rememberMe: data.rememberMe }));
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(user.role === 'seller' ? '/seller/dashboard' : '/');
    } catch (err) {
      toast.error(err.message);
      dispatch(setError(err.message));
    } finally {
      setLoading(false);
    }
  };

  // ── OAuth: handle the popup result ──
  const handleOAuthResult = async (firebaseUser, provider) => {
    const { uid, email, displayName: name, photoURL } = firebaseUser;
    if (!email) { toast.error('No email returned from provider'); return; }

    // Existing local user → log in directly
    if (oauthUserExists(email)) {
      const user = findOrCreateOAuthUser({ uid, email, name, photoURL, provider });
      const token = generateToken(user.id);
      dispatch(login({ user, token, rememberMe: true }));
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(user.role === 'seller' ? '/seller/dashboard' : '/');
    } else {
      // New user → ask for role first
      setPendingOAuthUser({ uid, email, name, photoURL, provider });
    }
  };

  const handleOAuthRoleConfirm = (role) => {
    setOauthLoading(true);
    try {
      const { uid, email, name, photoURL, provider } = pendingOAuthUser;
      const user = findOrCreateOAuthUser({ uid, email, name, photoURL, provider, role });
      const token = generateToken(user.id);
      dispatch(login({ user, token, rememberMe: true }));
      toast.success(`Welcome to TradeIT, ${user.name}! 🎉`);
      navigate(user.role === 'seller' ? '/seller/dashboard' : '/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setOauthLoading(false);
      setPendingOAuthUser(null);
    }
  };

  const handleGoogleLogin = async () => {
    setOauthLoading(true);
    try {
      const firebaseUser = await signInWithGoogle();
      await handleOAuthResult(firebaseUser, 'google');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') toast.error(err.message);
    } finally {
      setOauthLoading(false);
    }
  };

  const handleGithubLogin = async () => {
    setOauthLoading(true);
    try {
      const firebaseUser = await signInWithGithub();
      await handleOAuthResult(firebaseUser, 'github');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') toast.error(err.message);
    } finally {
      setOauthLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    const users = getStorageJSON(localStorage, 'users', []);
    const user = users.find((u) => u.email.toLowerCase() === forgotEmail.toLowerCase().trim());
    if (user) {
      toast.info(`📧 Password reset sent to ${forgotEmail} (simulated)`);
    } else {
      toast.error('No account found with that email');
    }
    setShowForgot(false);
    setForgotEmail('');
  };

  return (
    <div className="auth-page login-page">
      {/* Left panel */}
      <div className="auth-left">
        <div className="auth-left-inner login-left-inner">
          <div className="auth-branding login-branding">
            <div className="auth-brand-logo login-brand-logo">
              <FaStore />
            </div>
            <p className="login-kicker">Private Student Exchange</p>
            <h1>Trade<span style={{ color: '#00b4d8' }}>IT</span></h1>
            <p className="login-lead">A premium peer-to-peer marketplace where trusted members buy, sell, and close deals with confidence.</p>
            <div className="auth-features login-highlights">
              <div className="auth-feature login-highlight"><FaUsers /> Curated campus community</div>
              <div className="auth-feature login-highlight"><FaShieldAlt /> Verified buyer protection</div>
              <div className="auth-feature login-highlight"><FaBolt /> Priority-speed local trades</div>
            </div>
          </div>
          <div className="auth-testimonial login-spotlight">
            <p>"TradeIT feels premium. I sourced my semester essentials in one evening from verified sellers."</p>
            <div className="testimonial-author login-spotlight-meta">
              <div className="testimonial-avatar">AK</div>
              <span>Abdul Aziz — TradeIT member</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-right login-right">
        <div className="auth-form-container login-form-shell">
          <div className="auth-header login-header">
            <p className="login-form-kicker">Member Access</p>
            <div className="auth-header-logo"><FaStore /></div>
            <h2>Welcome back</h2>
            <p>Sign in to continue your premium marketplace experience</p>
          </div>

          <div className="social-buttons">
            <button type="button" className="social-btn" onClick={handleGoogleLogin} disabled={oauthLoading}>
              {oauthLoading ? <FaSpinner className="spin" /> : <FaGoogle className="social-icon-google" />} Google
            </button>
            <button type="button" className="social-btn" onClick={handleGithubLogin} disabled={oauthLoading}>
              {oauthLoading ? <FaSpinner className="spin" /> : <FaGithub className="social-icon-github" />} GitHub
            </button>
          </div>

          <div className="auth-divider"><span>or continue with email</span></div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
            <div className="form-group">
              <label>Email address</label>
              <div className="input-icon-wrapper">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
                  })}
                  className={errors.email ? 'error' : ''}
                />
              </div>
              {errors.email && <span className="error-message">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <div className="label-row">
                <label>Password</label>
                <button type="button" className="forgot-link" onClick={() => setShowForgot(true)}>
                  Forgot password?
                </button>
              </div>
              <div className="input-icon-wrapper">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  {...register('password', { required: 'Password is required' })}
                  className={errors.password ? 'error' : ''}
                />
                <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <span className="error-message">{errors.password.message}</span>}
            </div>

            <div className="remember-row">
              <label className="checkbox-label">
                <input type="checkbox" {...register('rememberMe')} />
                <span>Remember me for 30 days</span>
              </label>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <><FaSpinner className="spin" /> Signing in…</> : 'Sign In →'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>
        </div>
      </div>

      {/* OAuth Role Picker — shown when a brand-new OAuth user needs to pick buyer/seller */}
      {pendingOAuthUser && (
        <OAuthRoleModal
          providerUser={pendingOAuthUser}
          onConfirm={handleOAuthRoleConfirm}
          onCancel={() => setPendingOAuthUser(null)}
          loading={oauthLoading}
        />
      )}

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="auth-modal-overlay" onClick={() => setShowForgot(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">📧</div>
            <h3>Reset your password</h3>
            <p>Enter your email and we'll send you reset instructions.</p>
            <form onSubmit={handleForgotPassword}>
              <input
                type="email"
                placeholder="your@email.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                required
                className="forgot-input"
              />
              <div className="forgot-actions">
                <button type="submit" className="auth-submit-btn">Send Reset Link</button>
                <button type="button" className="cancel-btn" onClick={() => setShowForgot(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;

