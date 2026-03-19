/**
 * Message types for the comms client
 * Matches server-side message types
 */

export type MessageType = 'chat' | 'echo' | 'assigned' | 'ack' | 'typing';

export interface BaseMessage {
  id: string;
  type: MessageType;
  timestamp: string;
}

export interface ChatMessage extends BaseMessage {
  type: 'chat';
  clientId: string;
  userName?: string;            // User's display name (from auth)
  content: string;
  senderRtlUs?: number;         // Sender's latest RTL in microseconds (from client)
  serverRecvTime?: string;      // When server received from sender (added by server)
  serverBroadcastTime?: string; // When server broadcast to receivers (added by server)
}

export interface EchoMessage extends BaseMessage {
  type: 'echo';
  clientId: string;
  originalTimestamp: string;
}

export interface AssignedMessage extends BaseMessage {
  type: 'assigned';
  clientId: string;
}

export interface AckMessage extends BaseMessage {
  type: 'ack';
  clientId: string;
  originalMessageId: string;
  originalTimestamp: string;
  latencyUs: number;
}

export interface TypingMessage extends BaseMessage {
  type: 'typing';
  clientId: string;
  userName?: string;
  content: string;
  senderRtlUs?: number;
  serverRecvTime?: string;
  serverBroadcastTime?: string;
}

export type Message = ChatMessage | EchoMessage | AssignedMessage | AckMessage | TypingMessage;

/**
 * Display message with calculated latencies
 */
export interface DisplayMessage {
  id: string;
  clientId: string;
  userName?: string;             // User's display name
  content: string;
  timestamp: string;
  e2eLatencyUs?: number;         // Client-timestamp based E2E (may have clock skew)
  rtlLatencyUs?: number;         // Receiver's RTL measurement
  rtlBasedE2EUs?: number;        // RTL-based E2E estimate (accurate, no clock skew)
  serverProcessingUs?: number;   // Server processing time (accurate)
  networkLatencyUs?: number;     // Network latency estimate (may have clock skew)
  isSelf: boolean;
  isDraft?: boolean;             // True if this is a typing draft (not sent yet)
}
