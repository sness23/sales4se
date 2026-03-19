/**
 * Server and channel types for multi-server architecture
 */

export interface Server {
  id: string;
  name: string;
  icon?: string;           // Emoji or URL
  ownerId: string;
  createdAt: string;
  settings: ServerSettings;
}

export interface ServerSettings {
  isPublic: boolean;
  defaultChannel: string;
  allowGuestAccess: boolean;
}

export interface Channel {
  id: string;
  serverId: string;
  name: string;
  type: 'text' | 'voice' | 'announcement';
  position: number;
  createdAt: string;
}

export interface ServerMember {
  id: string;
  serverId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  joinedAt: string;
  nickname?: string;
}

/**
 * Server with its channels (for UI display)
 */
export interface ServerWithChannels extends Server {
  channels: Channel[];
}
