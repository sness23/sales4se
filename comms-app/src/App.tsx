/**
 * Comms App - Discord/Slack-like chat application with authentication
 */

import { useEffect, useState } from 'react';
import { LatencySparkline } from './components/LatencySparkline';
import Login from './components/Login';
import { MessageInput } from './components/MessageInput';
import { MessageList } from './components/MessageList';
import { ServerStrip } from './components/ServerStrip';
import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { useAuth } from './contexts/AuthContext';
import { ServerProvider, useServer } from './contexts/ServerContext';
import { useWebSocket } from './hooks/useWebSocket';
import dikdikLogo from './assets/dikdik3.png';
import './App.css';

function ChatApp() {
  const { user } = useAuth();
  const { clearMessages, clientId, isConnected, messages, sendMessage, sendTypingUpdate } = useWebSocket(user);
  const { currentChannel } = useServer();

  // Sidebar visibility state with localStorage persistence
  const [sidebarVisible, setSidebarVisible] = useState<boolean>(() => {
    const saved = localStorage.getItem('comms-app-sidebar-visible');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Header visibility state with localStorage persistence
  const [headerVisible, setHeaderVisible] = useState<boolean>(() => {
    const saved = localStorage.getItem('comms-app-header-visible');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Brightness control with localStorage persistence
  const [brightness, setBrightness] = useState<number>(() => {
    const saved = localStorage.getItem('comms-app-brightness');
    return saved !== null ? JSON.parse(saved) : 100;
  });

  // Settings modal state
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape: Close settings or focus message input
      if (e.key === 'Escape') {
        e.preventDefault();
        if (settingsOpen) {
          setSettingsOpen(false);
        } else {
          const input = document.getElementById('message-input') as HTMLInputElement;
          input?.focus();
        }
        return;
      }
      // Shift+Ctrl+S: Toggle sidebar
      if (e.shiftKey && e.ctrlKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setSidebarVisible(prev => !prev);
      }
      // Shift+Ctrl+Y: Toggle header
      if (e.shiftKey && e.ctrlKey && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        setHeaderVisible(prev => !prev);
      }
      // Ctrl+Shift+] or Ctrl+Shift+=: Increase brightness
      if (e.shiftKey && e.ctrlKey && (e.key === ']' || e.key === '+')) {
        e.preventDefault();
        setBrightness(prev => Math.min(200, prev + 10));
      }
      // Ctrl+Shift+[ or Ctrl+Shift+-: Decrease brightness
      if (e.shiftKey && e.ctrlKey && (e.key === '[' || e.key === '_')) {
        e.preventDefault();
        setBrightness(prev => Math.max(50, prev - 10));
      }
      // Ctrl+Shift+0: Reset brightness
      if (e.shiftKey && e.ctrlKey && e.key === ')') {
        e.preventDefault();
        setBrightness(100);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsOpen]);

  // Persist sidebar visibility to localStorage
  useEffect(() => {
    localStorage.setItem('comms-app-sidebar-visible', JSON.stringify(sidebarVisible));
  }, [sidebarVisible]);

  // Persist header visibility to localStorage
  useEffect(() => {
    localStorage.setItem('comms-app-header-visible', JSON.stringify(headerVisible));
  }, [headerVisible]);

  // Persist brightness to localStorage
  useEffect(() => {
    localStorage.setItem('comms-app-brightness', JSON.stringify(brightness));
  }, [brightness]);

  return (
    <div className="app" style={{ filter: `brightness(${brightness}%)` }}>
      {/* Server Strip */}
      <ServerStrip />

      {/* Sidebar */}
      {sidebarVisible && <Sidebar isConnected={isConnected} onOpenSettings={() => setSettingsOpen(true)} />}

      {/* Settings Modal */}
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* Main Content */}
      <div className="main-content">
        {/* Channel Header */}
        {headerVisible && (
          <div className="channel-header">
            <div className="channel-header-top">
              <button
                className="sidebar-toggle-btn"
                onClick={() => setSidebarVisible(!sidebarVisible)}
                title={sidebarVisible ? 'Hide sidebar (Ctrl+Shift+S)' : 'Show sidebar (Ctrl+Shift+S)'}
                aria-label={sidebarVisible ? 'Hide sidebar' : 'Show sidebar'}
              >
                {sidebarVisible ? '◀' : '☰'}
              </button>
              <div className="channel-info">
                <span className="channel-icon">#</span>
                <h2 className="channel-name">{currentChannel?.name || 'general'}</h2>
              </div>
              <div className="connection-status">
                <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`} />
                <span className="status-text">
                  {isConnected ? 'Connected' : 'Connecting...'}
                </span>
              </div>
            </div>
            <LatencySparkline messages={messages} onClear={clearMessages} />
          </div>
        )}

        {/* Messages */}
        <MessageList messages={messages} currentClientId={clientId} />

        {/* Message Input */}
        <MessageInput
          onSendMessage={sendMessage}
          onTypingUpdate={sendTypingUpdate}
          isConnected={isConnected}
        />
      </div>
    </div>
  );
}

export default function App() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <img src={dikdikLogo} alt="comms Logo" className="login-logo" />
            <h1>comms</h1>
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <ServerProvider userId={user?.id?.toString() || 'anonymous'}>
      <ChatApp />
    </ServerProvider>
  );
}
