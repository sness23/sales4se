/**
 * Sidebar component - Discord/Slack-like sidebar
 */

import { useAuth } from '../contexts/AuthContext'
import { useServer } from '../contexts/ServerContext'
import dikdikLogo from '../assets/dikdik3.png'

interface SidebarProps {
  isConnected: boolean
  onOpenSettings: () => void
}

export function Sidebar({ isConnected, onOpenSettings }: SidebarProps) {
  const { user } = useAuth()
  const { currentServer, currentChannelId, setCurrentChannel } = useServer()

  // Get user display name from name or email
  const userName = user?.name || user?.email?.split('@')[0] || 'User'
  const userEmail = user?.email || ''

  // Get first letter for avatar
  const avatarLetter = userName.charAt(0).toUpperCase()

  return (
    <div className="sidebar">
      {/* Workspace Header with Logo */}
      <div className="workspace-header">
        <img src={dikdikLogo} alt="dikdik.me Logo" className="workspace-logo" />
        <h2>{currentServer?.name || 'comms'}</h2>
      </div>

      {/* Channels Section */}
      <div className="channels-section">
        <div className="section-header">
          <span className="section-title">TEXT CHANNELS</span>
        </div>

        {/* Dynamic channels from current server */}
        {currentServer?.channels.map((channel) => (
          <div
            key={channel.id}
            className={`channel-item ${currentChannelId === channel.id ? 'active' : ''}`}
            onClick={() => setCurrentChannel(channel.id)}
          >
            <span className="channel-hash">#</span>
            <span className="channel-text">{channel.name}</span>
          </div>
        ))}
      </div>

      {/* User Info at Bottom */}
      <div className="user-panel">
        <div className="user-info">
          <div className="user-avatar">
            {avatarLetter}
          </div>
          <div className="user-details">
            <div className="user-name">
              {userName}
            </div>
            <div className="user-status">
              <span className={`status-indicator ${isConnected ? '' : 'offline'}`} />
              {userEmail}
            </div>
          </div>
          <button
            className="settings-button"
            onClick={onOpenSettings}
            title="User Settings"
            aria-label="User Settings"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M12 1v6m0 6v6m8.66-15a10 10 0 0 1 0 17.32M3.34 4a10 10 0 0 0 0 17.32"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
