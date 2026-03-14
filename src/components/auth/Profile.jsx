import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  FaUser, FaEnvelope, FaCalendarAlt, FaTag, FaEdit, FaSave, FaTimes,
  FaLock, FaTrash, FaEye, FaEyeSlash, FaCamera,
  FaShoppingBag, FaHeart, FaShoppingCart, FaShieldAlt, FaExclamationTriangle,
} from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, logout } from '../../redux/slices/authSlice';
import { changePassword, deleteAccount } from '../../services/authService';
import { getStorageJSON } from '../../utils/helpers';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import './Profile.css';

const compressProfileImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 300;
        const scale = Math.min(MAX / img.width, MAX / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const TABS = [
  { key: 'info', label: 'Profile Info', icon: <FaUser /> },
  { key: 'security', label: 'Security', icon: <FaShieldAlt /> },
  { key: 'danger', label: 'Account', icon: <FaExclamationTriangle /> },
];

const Profile = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /* Activity stats */
  const cartCount = useSelector((s) => s.cart.items.length);
  const wishlistCount = useSelector((s) => s.wishlist.items.length);
  const orders = useSelector((s) => s.orders.orders);
  const orderCount = orders.filter((o) => o.userId === user?.id).length;

  const [activeTab, setActiveTab] = useState('info');
  const [editing, setEditing] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showDeletePw, setShowDeletePw] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef();

  const { register: regInfo, handleSubmit: handleInfo, formState: { errors: infoErrors }, reset: resetInfo } =
    useForm({ defaultValues: { name: user?.name, email: user?.email } });

  const { register: regPw, handleSubmit: handlePw, formState: { errors: pwErrors }, reset: resetPw, watch } =
    useForm();
  const newPw = watch('newPassword', '');

  const { register: regDel, handleSubmit: handleDel, formState: { errors: delErrors } } = useForm();

  const handlePhotoUpload = async (e) => {
    if (!user?.id) { toast.error('Please log in again to update your profile photo'); return; }
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please select an image file'); return; }
    setUploadingPhoto(true);
    try {
      const compressed = await compressProfileImage(file);
      const users = getStorageJSON(localStorage, 'users', []);
      const idx = users.findIndex((u) => u.id === user.id);
      if (idx !== -1) { users[idx].photoURL = compressed; localStorage.setItem('users', JSON.stringify(users)); }
      dispatch(updateProfile({ photoURL: compressed }));
      toast.success('Profile photo updated!');
    } catch { toast.error('Failed to upload photo. Try a smaller image.'); }
    finally { setUploadingPhoto(false); e.target.value = ''; }
  };

  const handleRemovePhoto = () => {
    if (!user?.id) return;
    const users = getStorageJSON(localStorage, 'users', []);
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) { users[idx].photoURL = null; localStorage.setItem('users', JSON.stringify(users)); }
    dispatch(updateProfile({ photoURL: null }));
    toast.info('Profile photo removed');
  };

  const onInfoSubmit = (data) => {
    if (!user?.id) { toast.error('Please log in again'); return; }
    const users = getStorageJSON(localStorage, 'users', []);
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], name: data.name.trim(), email: data.email.toLowerCase().trim() };
      localStorage.setItem('users', JSON.stringify(users));
    }
    dispatch(updateProfile({ name: data.name.trim(), email: data.email.toLowerCase().trim() }));
    toast.success('Profile updated!');
    setEditing(false);
  };

  const onPasswordSubmit = (data) => {
    if (!user?.id) { toast.error('Please log in again'); return; }
    try {
      changePassword({ userId: user.id, currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully!');
      resetPw();
    } catch (err) { toast.error(err.message); }
  };

  const onDeleteSubmit = (data) => {
    if (!user?.id) { toast.error('Please log in again'); return; }
    if (!window.confirm('This will permanently delete your account. Are you sure?')) return;
    try {
      deleteAccount({ userId: user.id, password: data.password });
      dispatch(logout());
      toast.success('Account deleted.');
      navigate('/');
    } catch (err) { toast.error(err.message); }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : '—';

  const INFO_ROWS = [
    { icon: <FaUser />, label: 'Full Name', value: user?.name },
    { icon: <FaEnvelope />, label: 'Email Address', value: user?.email },
    { icon: <FaTag />, label: 'Account Role', value: user?.role },
    { icon: <FaCalendarAlt />, label: 'Member Since', value: memberSince },
  ];

  return (
    <div className="profile-page">

      {/* ── Cover banner ─────────────────────────────────────── */}
      <div className="profile-cover">
        <div className="profile-cover-mesh" aria-hidden="true" />
      </div>

      {/* ── Identity section ──────────────────────────────────── */}
      <div className="profile-identity container">
        <div className="profile-identity-inner">

          {/* Avatar */}
          <div className="profile-avatar-outer">
            {user?.photoURL ? (
              <img src={user.photoURL} alt={user.name} className="profile-avatar-photo" />
            ) : (
              <div className="profile-avatar-large" aria-label={user?.name}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
            {!user?.provider && (
              <>
                <button
                  className="avatar-upload-btn"
                  onClick={() => photoInputRef.current?.click()}
                  title="Change profile photo"
                  disabled={uploadingPhoto}
                >
                  {uploadingPhoto ? '…' : <FaCamera />}
                </button>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handlePhotoUpload}
                />
              </>
            )}
          </div>

          {/* Name / badges */}
          <div className="profile-id-block">
            <h1 className="profile-name">{user?.name}</h1>
            <div className="profile-badges">
              <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
              {user?.provider === 'google' && (
                <span className="oauth-provider-badge">🔵 Google Account</span>
              )}
              {user?.provider === 'github' && (
                <span className="oauth-provider-badge">⚫ GitHub Account</span>
              )}
            </div>
            <p className="profile-join-date">
              <FaCalendarAlt /> Member since {memberSince}
            </p>
            {!user?.provider && user?.photoURL && (
              <button className="profile-remove-photo" onClick={handleRemovePhoto}>
                Remove photo
              </button>
            )}
          </div>
        </div>

        {/* ── Activity stats strip ──────────────────────────── */}
        <div className="profile-stats-strip">
          <div className="profile-stat">
            <FaShoppingBag className="profile-stat-icon" />
            <span className="profile-stat-value">{orderCount}</span>
            <span className="profile-stat-label">Orders</span>
          </div>
          <div className="profile-stat">
            <FaHeart className="profile-stat-icon" />
            <span className="profile-stat-value">{wishlistCount}</span>
            <span className="profile-stat-label">Wishlist</span>
          </div>
          <div className="profile-stat">
            <FaShoppingCart className="profile-stat-icon" />
            <span className="profile-stat-value">{cartCount}</span>
            <span className="profile-stat-label">In Cart</span>
          </div>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────── */}
      <div className="profile-body container">

        {/* Tabs */}
        <div className="profile-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={activeTab === t.key}
              className={`profile-tab-btn${activeTab === t.key ? ' active' : ''}`}
              onClick={() => { setActiveTab(t.key); setEditing(false); }}
            >
              <span className="profile-tab-icon">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Tab: Profile Info ────────────────────────────── */}
        {activeTab === 'info' && (
          <div className="profile-tab-panel" role="tabpanel">
            {editing ? (
              <div className="profile-info-card">
                <form onSubmit={handleInfo(onInfoSubmit)} className="profile-edit-form">
                  <div className="form-group">
                    <label htmlFor="p-name">Full Name</label>
                    <input
                      id="p-name"
                      type="text"
                      {...regInfo('name', {
                        required: 'Name is required',
                        minLength: { value: 2, message: 'Too short' },
                      })}
                      className={infoErrors.name ? 'error' : ''}
                      placeholder="Your full name"
                    />
                    {infoErrors.name && (
                      <span className="error-message">{infoErrors.name.message}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="p-email">Email Address</label>
                    <input
                      id="p-email"
                      type="email"
                      {...regInfo('email', {
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                      })}
                      className={infoErrors.email ? 'error' : ''}
                      placeholder="your@email.com"
                    />
                    {infoErrors.email && (
                      <span className="error-message">{infoErrors.email.message}</span>
                    )}
                  </div>
                  <div className="profile-edit-actions">
                    <Button type="submit" variant="primary">
                      <FaSave /> Save Changes
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => { setEditing(false); resetInfo(); }}
                    >
                      <FaTimes /> Cancel
                    </Button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="profile-info-card">
                {INFO_ROWS.map(({ icon, label, value }) => (
                  <div key={label} className="profile-info-row">
                    <div className="profile-info-icon">{icon}</div>
                    <div>
                      <div className="profile-info-label">{label}</div>
                      <div className="profile-info-value" style={{ textTransform: label === 'Account Role' ? 'capitalize' : 'none' }}>
                        {value || '—'}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="profile-edit-actions">
                  <Button variant="secondary" onClick={() => setEditing(true)}>
                    <FaEdit /> Edit Profile
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Tab: Security ────────────────────────────────── */}
        {activeTab === 'security' && (
          <div className="profile-tab-panel security-section" role="tabpanel">
            {user?.provider ? (
              <div className="oauth-security-notice">
                <span style={{ fontSize: 52 }}>
                  {user.provider === 'google' ? '🔵' : '⚫'}
                </span>
                <h3>Password managed by {user.provider === 'google' ? 'Google' : 'GitHub'}</h3>
                <p>
                  You signed in with {user.provider === 'google' ? 'Google' : 'GitHub'} OAuth.
                  Your password is managed externally — visit{' '}
                  {user.provider === 'google' ? 'myaccount.google.com' : 'github.com/settings/security'} to change it.
                </p>
              </div>
            ) : (
              <div className="security-form-card">
                <div className="security-form-header">
                  <div className="security-form-header-icon"><FaLock /></div>
                  <div>
                    <h3>Change Password</h3>
                    <p>Choose a strong password with at least 6 characters.</p>
                  </div>
                </div>
                <div className="security-form-body">
                  <form onSubmit={handlePw(onPasswordSubmit)}>
                    <div className="form-group">
                      <label htmlFor="cur-pw">Current Password</label>
                      <div className="password-input-wrapper">
                        <input
                          id="cur-pw"
                          type={showCurrentPw ? 'text' : 'password'}
                          {...regPw('currentPassword', { required: 'Current password is required' })}
                          className={pwErrors.currentPassword ? 'error' : ''}
                          placeholder="••••••••"
                        />
                        <button type="button" className="toggle-password" onClick={() => setShowCurrentPw(!showCurrentPw)} tabIndex={-1}>
                          {showCurrentPw ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      {pwErrors.currentPassword && (
                        <span className="error-message">{pwErrors.currentPassword.message}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label htmlFor="new-pw">New Password</label>
                      <div className="password-input-wrapper">
                        <input
                          id="new-pw"
                          type={showNewPw ? 'text' : 'password'}
                          {...regPw('newPassword', {
                            required: 'New password is required',
                            minLength: { value: 6, message: 'At least 6 characters' },
                          })}
                          className={pwErrors.newPassword ? 'error' : ''}
                          placeholder="Min. 6 characters"
                        />
                        <button type="button" className="toggle-password" onClick={() => setShowNewPw(!showNewPw)} tabIndex={-1}>
                          {showNewPw ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      {pwErrors.newPassword && (
                        <span className="error-message">{pwErrors.newPassword.message}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label htmlFor="confirm-pw">Confirm New Password</label>
                      <div className="password-input-wrapper">
                        <input
                          id="confirm-pw"
                          type="password"
                          {...regPw('confirmNewPassword', {
                            required: 'Please confirm new password',
                            validate: (v) => v === newPw || 'Passwords do not match',
                          })}
                          className={pwErrors.confirmNewPassword ? 'error' : ''}
                          placeholder="Repeat new password"
                        />
                      </div>
                      {pwErrors.confirmNewPassword && (
                        <span className="error-message">{pwErrors.confirmNewPassword.message}</span>
                      )}
                    </div>
                    <Button type="submit" variant="primary">
                      <FaLock /> Update Password
                    </Button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Tab: Danger zone ─────────────────────────────── */}
        {activeTab === 'danger' && (
          <div className="profile-tab-panel danger-section" role="tabpanel">
            <div className="danger-box">
              <div className="danger-box-header">
                <div className="danger-box-icon"><FaTrash /></div>
                <div>
                  <h3>Delete Account</h3>
                  <p>This action is <strong>permanent</strong> and cannot be undone.</p>
                </div>
              </div>
              <div className="danger-box-body">
                {user?.provider ? (
                  <Button
                    variant="danger"
                    onClick={() => {
                      if (window.confirm('Permanently delete your account?')) {
                        if (!user?.id) return;
                        const users = getStorageJSON(localStorage, 'users', []);
                        localStorage.setItem('users', JSON.stringify(users.filter((u) => u.id !== user.id)));
                        dispatch(logout());
                        navigate('/');
                        toast.success('Account deleted.');
                      }
                    }}
                  >
                    <FaTrash /> Delete My Account
                  </Button>
                ) : (
                  <form onSubmit={handleDel(onDeleteSubmit)}>
                    <div className="form-group">
                      <label htmlFor="del-pw">Enter your password to confirm</label>
                      <div className="password-input-wrapper">
                        <input
                          id="del-pw"
                          type={showDeletePw ? 'text' : 'password'}
                          placeholder="Your current password"
                          {...regDel('password', { required: 'Password is required to delete account' })}
                          className={delErrors.password ? 'error' : ''}
                        />
                        <button type="button" className="toggle-password" onClick={() => setShowDeletePw(!showDeletePw)} tabIndex={-1}>
                          {showDeletePw ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      {delErrors.password && (
                        <span className="error-message">{delErrors.password.message}</span>
                      )}
                    </div>
                    <Button type="submit" variant="danger">
                      <FaTrash /> Delete My Account
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Profile;