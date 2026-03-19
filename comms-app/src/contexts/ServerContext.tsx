/**
 * Server context for managing multi-server state
 */

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { Channel, ServerWithChannels } from '../types/server';

interface ServerContextType {
  servers: ServerWithChannels[];
  currentServerId: string | null;
  currentChannelId: string | null;
  currentServer: ServerWithChannels | null;
  currentChannel: Channel | null;
  setCurrentServer: (serverId: string) => void;
  setCurrentChannel: (channelId: string) => void;
  addServer: (name: string) => void;
}

const ServerContext = createContext<ServerContextType | null>(null);

// Hardcoded initial servers for Phase 1
const createInitialServers = (userId: string): ServerWithChannels[] => [
  {
    id: 'server-general',
    name: 'General',
    icon: '🏢',
    ownerId: 'system',
    createdAt: new Date().toISOString(),
    settings: {
      isPublic: true,
      defaultChannel: 'channel-general-general',
      allowGuestAccess: false,
    },
    channels: [
      {
        id: 'channel-general-general',
        serverId: 'server-general',
        name: 'general',
        type: 'text',
        position: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'channel-general-random',
        serverId: 'server-general',
        name: 'random',
        type: 'text',
        position: 1,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'channel-general-announcements',
        serverId: 'server-general',
        name: 'announcements',
        type: 'announcement',
        position: 2,
        createdAt: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'server-personal',
    name: 'My Space',
    icon: '👤',
    ownerId: userId,
    createdAt: new Date().toISOString(),
    settings: {
      isPublic: false,
      defaultChannel: 'channel-personal-notes',
      allowGuestAccess: false,
    },
    channels: [
      {
        id: 'channel-personal-notes',
        serverId: 'server-personal',
        name: 'notes',
        type: 'text',
        position: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'channel-personal-tasks',
        serverId: 'server-personal',
        name: 'tasks',
        type: 'text',
        position: 1,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'channel-personal-standup',
        serverId: 'server-personal',
        name: 'standup',
        type: 'text',
        position: 2,
        createdAt: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'server-metrics',
    name: 'Metrics',
    icon: '📊',
    ownerId: 'system',
    createdAt: new Date().toISOString(),
    settings: {
      isPublic: true,
      defaultChannel: 'channel-metrics-latency',
      allowGuestAccess: true,
    },
    channels: [
      {
        id: 'channel-metrics-latency',
        serverId: 'server-metrics',
        name: 'latency',
        type: 'text',
        position: 0,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'channel-metrics-alerts',
        serverId: 'server-metrics',
        name: 'alerts',
        type: 'text',
        position: 1,
        createdAt: new Date().toISOString(),
      },
    ],
  },
];

interface ServerProviderProps {
  children: ReactNode;
  userId: string;
}

export function ServerProvider({ children, userId }: ServerProviderProps) {
  const [servers, setServers] = useState<ServerWithChannels[]>(() =>
    createInitialServers(userId)
  );

  const [currentServerId, setCurrentServerId] = useState<string | null>('server-general');
  const [currentChannelId, setCurrentChannelId] = useState<string | null>('channel-general-general');

  const currentServer = servers.find(s => s.id === currentServerId) || null;
  const currentChannel = currentServer?.channels.find(c => c.id === currentChannelId) || null;

  const setCurrentServer = useCallback((serverId: string) => {
    const server = servers.find(s => s.id === serverId);
    if (server) {
      setCurrentServerId(serverId);
      // Auto-select default channel
      setCurrentChannelId(server.settings.defaultChannel);
    }
  }, [servers]);

  const setCurrentChannel = useCallback((channelId: string) => {
    setCurrentChannelId(channelId);
  }, []);

  const addServer = useCallback((name: string) => {
    const serverId = `server-${Date.now()}`;
    const defaultChannelId = `channel-${serverId}-general`;

    const newServer: ServerWithChannels = {
      id: serverId,
      name,
      icon: '🆕',
      ownerId: userId,
      createdAt: new Date().toISOString(),
      settings: {
        isPublic: false,
        defaultChannel: defaultChannelId,
        allowGuestAccess: false,
      },
      channels: [
        {
          id: defaultChannelId,
          serverId,
          name: 'general',
          type: 'text',
          position: 0,
          createdAt: new Date().toISOString(),
        },
      ],
    };

    setServers(prev => [...prev, newServer]);
    setCurrentServerId(serverId);
    setCurrentChannelId(defaultChannelId);
  }, [userId]);

  return (
    <ServerContext.Provider
      value={{
        servers,
        currentServerId,
        currentChannelId,
        currentServer,
        currentChannel,
        setCurrentServer,
        setCurrentChannel,
        addServer,
      }}
    >
      {children}
    </ServerContext.Provider>
  );
}

export function useServer() {
  const context = useContext(ServerContext);
  if (!context) {
    throw new Error('useServer must be used within a ServerProvider');
  }
  return context;
}
