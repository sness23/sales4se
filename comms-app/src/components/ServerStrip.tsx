/**
 * ServerStrip component - Discord-style server selector on far left
 */

import { useState } from 'react';
import { useServer } from '../contexts/ServerContext';

export function ServerStrip() {
  const { servers, currentServerId, setCurrentServer, addServer } = useServer();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newServerName, setNewServerName] = useState('');

  const handleCreateServer = () => {
    if (newServerName.trim()) {
      addServer(newServerName.trim());
      setNewServerName('');
      setShowCreateModal(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateServer();
    } else if (e.key === 'Escape') {
      setShowCreateModal(false);
      setNewServerName('');
    }
  };

  return (
    <div className="server-strip">
      {/* Server list */}
      <div className="server-list">
        {servers.map((server) => (
          <div
            key={server.id}
            className={`server-icon-wrapper ${currentServerId === server.id ? 'active' : ''}`}
            onClick={() => setCurrentServer(server.id)}
            title={server.name}
          >
            <div className="server-pill" />
            <div className="server-icon">
              {server.icon || server.name.charAt(0).toUpperCase()}
            </div>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="server-divider" />

      {/* Add server button */}
      <div
        className="server-icon-wrapper add-server"
        onClick={() => setShowCreateModal(true)}
        title="Add a Server"
      >
        <div className="server-icon add">
          +
        </div>
      </div>

      {/* Create server modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content server-create-modal" onClick={e => e.stopPropagation()}>
            <h3>Create a Server</h3>
            <input
              type="text"
              placeholder="Server name"
              value={newServerName}
              onChange={e => setNewServerName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              className="server-name-input"
            />
            <div className="modal-actions">
              <button
                className="modal-btn cancel"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewServerName('');
                }}
              >
                Cancel
              </button>
              <button
                className="modal-btn create"
                onClick={handleCreateServer}
                disabled={!newServerName.trim()}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
