import React, { useState } from 'react';
import { FaShoppingBag, FaUser, FaSpinner } from 'react-icons/fa';

/**
 * Shown when a new user signs in via Google/GitHub for the first time.
 * They need to pick buyer or seller before we create their local account.
 */
const OAuthRoleModal = ({ providerUser, onConfirm, onCancel, loading, defaultRole = '' }) => {
  const [selectedRole, setSelectedRole] = useState(defaultRole);

  return (
    <div className="auth-modal-overlay" onClick={onCancel}>
      <div className="auth-modal oauth-role-modal" onClick={(e) => e.stopPropagation()}>
        <div className="oauth-role-avatar">
          {providerUser.photoURL
            ? <img src={providerUser.photoURL} alt={providerUser.name} />
            : <span>{(providerUser.name || 'U')[0].toUpperCase()}</span>}
        </div>

        <h3>Welcome, {providerUser.name?.split(' ')[0] || 'there'}!</h3>
        <p>One last step — how will you use TradeIT?</p>

        <div className="role-cards oauth-role-cards">
          <button
            type="button"
            className={`role-card ${selectedRole === 'buyer' ? 'selected' : ''}`}
            onClick={() => setSelectedRole('buyer')}
          >
            <div className="role-card-icon buyer-icon"><FaShoppingBag /></div>
            <strong>Buy</strong>
            <span>Browse & purchase</span>
          </button>
          <button
            type="button"
            className={`role-card ${selectedRole === 'seller' ? 'selected' : ''}`}
            onClick={() => setSelectedRole('seller')}
          >
            <div className="role-card-icon seller-icon"><FaUser /></div>
            <strong>Sell</strong>
            <span>List & sell products</span>
          </button>
        </div>

        <button
          className="auth-submit-btn"
          disabled={!selectedRole || loading}
          onClick={() => onConfirm(selectedRole)}
          style={{ marginTop: '16px' }}
        >
          {loading ? <><FaSpinner className="spin" /> Setting up…</> : 'Continue →'}
        </button>

        <button className="cancel-btn" style={{ marginTop: '10px', width: '100%' }} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
};

export default OAuthRoleModal;
