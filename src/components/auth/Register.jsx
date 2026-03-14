import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaStore, FaGoogle, FaGithub, FaSpinner, FaUser, FaShoppingBag, FaEnvelope, FaLock, FaIdCard, FaGem, FaLockOpen, FaLayerGroup } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { registerUser, getPasswordStrength, upgradeUserToSeller } from '../../services/authService';
import {
  signInWithGoogle, signInWithGithub,
  findOrCreateOAuthUser, oauthUserExists, generateToken,
} from '../../services/oauthService';
import { login, updateProfile } from '../../redux/slices/authSlice';
import OAuthRoleModal from './OAuthRoleModal';
import { useAuth } from '../../hooks/useAuth';
import './AuthModern.css';

const Register = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, isSeller } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(() => {
    const role = new URLSearchParams(location.search).get('role');
    return role === 'seller' || role === 'buyer' ? role : '';
  });
  const [pendingOAuthUser, setPendingOAuthUser] = useState(null);

  const password = watch('password', '');
  const strength = getPasswordStrength(password);
  const requestedRole = new URLSearchParams(location.search).get('role');
  const isSellerUpgradeFlow = isAuthenticated && requestedRole === 'seller' && !isSeller;

  useEffect(() => {
    const role = new URLSearchParams(location.search).get('role');
    setSelectedRole(role === 'seller' || role === 'buyer' ? role : '');
  }, [location.search]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (requestedRole === 'seller' && !isSeller) return;
    navigate(isSeller ? '/seller/dashboard' : '/', { replace: true });
  }, [isAuthenticated, isSeller, navigate, requestedRole]);

  const onSubmit = async (data) => {
    if (!selectedRole) { toast.error('Please choose a role'); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    try {
      registerUser({ name: data.name, email: data.email, password: data.password, role: selectedRole });
      toast.success('Account created! Please sign in. 🎉');
      navigate('/login');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── OAuth handlers ──
  const handleOAuthResult = async (firebaseUser, provider) => {
    const { uid, email, displayName: name, photoURL } = firebaseUser;
    if (!email) { toast.error('No email returned from provider'); return; }

    if (oauthUserExists(email)) {
      // Already registered — just sign them in
      const user = findOrCreateOAuthUser({ uid, email, name, photoURL, provider });
      const token = generateToken(user.id);
      dispatch(login({ user, token, rememberMe: true }));
      toast.success(`Welcome back, ${user.name}! 👋`);
      navigate(user.role === 'seller' ? '/seller/dashboard' : '/');
    } else {
      setPendingOAuthUser({ uid, email, name, photoURL, provider, role: selectedRole || '' });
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

  const handleGoogleSignup = async () => {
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

  const handleGithubSignup = async () => {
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

  const handleActivateSellerAccount = async () => {
    if (!user?.id) return;

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 350));

    try {
      const updatedUser = upgradeUserToSeller(user.id);
      dispatch(updateProfile(updatedUser));
      toast.success('Seller account activated successfully.');
      navigate('/seller/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isSellerUpgradeFlow) {
    return (
      <div className="auth-page register-page signup-page">
        <div className="auth-left">
          <div className="auth-left-inner signup-left-inner">
            <div className="auth-branding signup-branding">
              <div className="auth-brand-logo signup-brand-logo"><FaStore /></div>
              <p className="signup-kicker">Seller Upgrade</p>
              <h1>Trade<span style={{ color: '#f0c98a' }}>IT</span></h1>
              <p className="signup-lead">Elevate your account to a full seller storefront and reach thousands of verified buyers instantly.</p>
              <div className="auth-features signup-highlights">
                <div className="auth-feature signup-highlight"><FaLockOpen /> Keep your buyer access</div>
                <div className="auth-feature signup-highlight"><FaGem /> Exclusive seller dashboard</div>
                <div className="auth-feature signup-highlight"><FaLayerGroup /> Instant product listings</div>
              </div>
            </div>
            <div className="auth-stats signup-stats">
              <div className="auth-stat"><strong>1 Min</strong><span>Setup</span></div>
              <div className="auth-stat-divider" />
              <div className="auth-stat"><strong>0 Fee</strong><span>Activation</span></div>
              <div className="auth-stat-divider" />
              <div className="auth-stat"><strong>Instant</strong><span>Access</span></div>
            </div>
          </div>
        </div>

        <div className="auth-right signup-right">
          <div className="auth-form-container signup-form-shell seller-upgrade-panel">
            <div className="auth-header signup-header">
              <p className="signup-form-kicker">Account Upgrade</p>
              <div className="auth-header-logo"><FaStore /></div>
              <h2>Activate seller account</h2>
              <p>Your current account will be upgraded to seller access.</p>
            </div>

            <div className="seller-upgrade-summary">
              <div className="seller-upgrade-row">
                <span>Name</span>
                <strong>{user?.name || 'Account owner'}</strong>
              </div>
              <div className="seller-upgrade-row">
                <span>Email</span>
                <strong>{user?.email}</strong>
              </div>
              <div className="seller-upgrade-row">
                <span>New access</span>
                <strong>Seller dashboard</strong>
              </div>
            </div>

            <div className="seller-upgrade-note">
              <p>Activating seller mode will let you list products, manage orders, and run your storefront with this same account.</p>
            </div>

            <div className="seller-upgrade-actions">
              <button type="button" className="auth-submit-btn" disabled={loading} onClick={handleActivateSellerAccount}>
                {loading ? <><FaSpinner className="spin" /> Activating seller account…</> : 'Activate Seller Account →'}
              </button>
              <Link to="/" className="seller-upgrade-cancel">Back to home</Link>
            </div>
          </div>
        </div>

        {pendingOAuthUser && (
          <OAuthRoleModal
            providerUser={pendingOAuthUser}
            onConfirm={handleOAuthRoleConfirm}
            onCancel={() => setPendingOAuthUser(null)}
            loading={oauthLoading}
            defaultRole={selectedRole}
          />
        )}
      </div>
    );
  }

  return (
    <div className="auth-page register-page signup-page">
      {/* Left panel — brand text over full-bleed image */}
      <div className="auth-left">
        <div className="auth-left-inner signup-left-inner">
          <div className="auth-branding signup-branding">
            <div className="auth-brand-logo signup-brand-logo"><FaStore /></div>
            <p className="signup-kicker">Exclusive Membership</p>
            <h1>Trade<span className="signup-it-accent">IT</span></h1>
            <p className="signup-lead">A curated marketplace where verified students buy, sell, and trade with confidence every day.</p>
            <div className="auth-features signup-highlights">
              <div className="auth-feature signup-highlight"><FaGem /> Curated premium listings</div>
              <div className="auth-feature signup-highlight"><FaLockOpen /> Verified member network</div>
              <div className="auth-feature signup-highlight"><FaLayerGroup /> Buy &amp; sell in one account</div>
            </div>
          </div>
          <div className="signup-testimonial-strip">
            <p>&ldquo;I sold my old laptop and found a new one &mdash; all in a weekend. TradeIT is different.&rdquo;</p>
            <div className="signup-testimonial-meta">
              <div className="signup-testimonial-avatar">MK</div>
              <span>Mia K. &mdash; Economics, Year 3</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — floating glass card */}
      <div className="auth-right signup-right">
        <div className="auth-form-container signup-form-shell">
          {/* Premium gradient card header */}
          <div className="signup-card-header">
            <div className="signup-card-header-inner">
              <div className="signup-card-badge"><FaStore /></div>
              <div className="signup-card-title">
                <p className="signup-form-kicker">New Membership</p>
                <h2>Join TradeIT</h2>
              </div>
            </div>
            <p className="signup-card-subhead">Start your premium marketplace journey today</p>
          </div>

          <div className="social-buttons">
            <button type="button" className="social-btn" onClick={handleGoogleSignup} disabled={oauthLoading}>
              {oauthLoading ? <FaSpinner className="spin" /> : <FaGoogle className="social-icon-google" />} Google
            </button>
            <button type="button" className="social-btn" onClick={handleGithubSignup} disabled={oauthLoading}>
              {oauthLoading ? <FaSpinner className="spin" /> : <FaGithub className="social-icon-github" />} GitHub
            </button>
          </div>

          <div className="auth-divider"><span>or sign up with email</span></div>

          {/* Role selector */}
          <div className="role-selector signup-role-selector">
            <p className="role-selector-label signup-role-label">Choose your role:</p>
            <div className="role-cards signup-role-cards">
              <button
                type="button"
                className={`role-card signup-role-card ${selectedRole === 'buyer' ? 'selected' : ''}`}
                onClick={() => setSelectedRole('buyer')}
              >
                <div className="role-card-icon buyer-icon"><FaShoppingBag /></div>
                <strong>Buyer</strong>
                <span>Discover &amp; purchase</span>
              </button>
              <button
                type="button"
                className={`role-card signup-role-card ${selectedRole === 'seller' ? 'selected' : ''}`}
                onClick={() => setSelectedRole('seller')}
              >
                <div className="role-card-icon seller-icon"><FaStore /></div>
                <strong>Seller</strong>
                <span>List &amp; earn</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-icon-wrapper">
                <FaIdCard className="input-icon" />
                <input
                  type="text"
                  placeholder="John Doe"
                  autoComplete="name"
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' },
                  })}
                  className={errors.name ? 'error' : ''}
                />
              </div>
              {errors.name && <span className="error-message">{errors.name.message}</span>}
            </div>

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
              <label>Password</label>
              <div className="input-icon-wrapper">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'At least 6 characters' },
                  })}
                  className={errors.password ? 'error' : ''}
                />
                <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.password && <span className="error-message">{errors.password.message}</span>}
              {password.length > 0 && (
                <div className="password-strength">
                  <div className="strength-bar">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="strength-segment"
                        style={{ background: i <= strength.score ? strength.color : '#e9ecef' }} />
                    ))}
                  </div>
                  <span className="strength-label" style={{ color: strength.color }}>{strength.label}</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <div className="input-icon-wrapper">
                <FaLock className="input-icon" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (v) => v === password || 'Passwords do not match',
                  })}
                  className={errors.confirmPassword ? 'error' : ''}
                />
                <button type="button" className="toggle-password" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1}>
                  {showConfirm ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword.message}</span>}
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input type="checkbox" {...register('terms', { required: 'You must accept the terms' })} />
                <span>
                  I agree to the <a href="mailto:support@tradeit.app?subject=Terms%20of%20Service%20Request">Terms of Service</a> and{' '}
                  <a href="mailto:support@tradeit.app?subject=Privacy%20Policy%20Request">Privacy Policy</a>
                </span>
              </label>
              {errors.terms && <span className="error-message">{errors.terms.message}</span>}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? <><FaSpinner className="spin" /> Creating account…</> : 'Create Account →'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>

      {/* OAuth Role Picker — new OAuth user needs to choose buyer/seller */}
      {pendingOAuthUser && (
        <OAuthRoleModal
          providerUser={pendingOAuthUser}
          onConfirm={handleOAuthRoleConfirm}
          onCancel={() => setPendingOAuthUser(null)}
          loading={oauthLoading}
          defaultRole={selectedRole}
        />
      )}
    </div>
  );
};

export default Register;

