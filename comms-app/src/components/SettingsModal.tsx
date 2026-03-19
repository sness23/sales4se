/**
 * Settings Modal - Discord-style settings panel
 */

import { useAuth } from '../contexts/AuthContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { user, signOut } = useAuth();

  if (!isOpen) return null;

  const userName = user?.name || user?.email?.split('@')[0] || 'User';
  const userEmail = user?.email || '';

  const handleSignOut = async () => {
    await signOut();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-sidebar">
          <div className="settings-nav">
            <div className="settings-nav-item active">
              <span>My Account</span>
            </div>
          </div>
          <div className="settings-nav-separator" />
          <button className="settings-nav-item logout-nav" onClick={handleSignOut}>
            <span>Log Out</span>
          </button>
        </div>

        <div className="settings-content">
          <div className="settings-header">
            <h2>My Account</h2>
            <button className="close-button" onClick={onClose} aria-label="Close">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div className="settings-section">
            <div className="user-profile-card">
              <div className="profile-banner" />
              <div className="profile-info">
                <div className="profile-avatar-large">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="profile-details">
                  <h3 className="profile-username">{userName}</h3>
                  <p className="profile-email">{userEmail}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="settings-section">
            <h3 className="section-title">Account Information</h3>
            <div className="info-row">
              <div className="info-label">Display Name</div>
              <div className="info-value">{userName}</div>
            </div>
            <div className="info-row">
              <div className="info-label">Email</div>
              <div className="info-value">{userEmail}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
