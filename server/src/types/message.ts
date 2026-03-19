/**
 * Message types for the sales4ce real-time communication system
 */

/* eslint-disable n/no-unsupported-features/node-builtins */

/**
 * Message type discriminator
 */
export type MessageType = 'ack' | 'assigned' | 'chat' | 'echo' | 'typing';

/**
 * Base message interface
 */
export interface BaseMessage {
  id: string;
  timestamp: string; // ISO 8601 with microsecond precision
  type: MessageType;
}

/**
 * Chat message sent between clients
 */
export interface ChatMessage extends BaseMessage {
  clientId: string;
  content: string;
  senderRtlUs?: number;         // Sender's latest RTL in microseconds (from client)
  serverBroadcastTime?: string; // When server broadcast to receivers (added by server)
  serverRecvTime?: string;      // When server received from sender (added by server)
  type: 'chat';
}

/**
 * Echo message for round-trip latency measurement
 */
export interface EchoMessage extends BaseMessage {
  clientId: string;
  originalTimestamp: string;
  type: 'echo';
}

/**
 * Client ID assignment message
 */
export interface AssignedMessage extends BaseMessage {
  clientId: string;
  type: 'assigned';
}

/**
 * Acknowledgment message for E2E latency tracking
 */
export interface AckMessage extends BaseMessage {
  clientId: string;
  latencyUs: number;
  originalMessageId: string;
  originalTimestamp: string;
  type: 'ack';
}

/**
 * Typing message for real-time draft updates
 */
export interface TypingMessage extends BaseMessage {
  clientId: string;
  content: string;              // Current draft content
  senderRtlUs?: number;         // Sender's latest RTL in microseconds (from client)
  serverBroadcastTime?: string; // When server broadcast to receivers (added by server)
  serverRecvTime?: string;      // When server received from sender (added by server)
  type: 'typing';
}

/**
 * Union type for all messages
 */
export type Message = AckMessage | AssignedMessage | ChatMessage | EchoMessage | TypingMessage;

/**
 * CSV log entry for latency data
 */
export interface LogEntry {
  clientId: string;
  eventType: 'e2e' | 'echo' | 'receive' | 'rtl' | 'send';
  latencyUs: number;
  messageContent: string;
  messageId: string;
  metadata: Record<string, unknown>;
  timestamp: string;
}

/**
 * Connected client tracking
 */
export interface ConnectedClient {
  connectedAt: string;
  id: string;
  ws: WebSocket;
}
