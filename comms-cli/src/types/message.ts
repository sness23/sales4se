/**
 * Message type definitions for comms-cli
 */

export interface ChatMessage {
  id: string;
  type: 'chat';
  clientId: string;
  content: string;
  timestamp: string;
  senderRtlUs?: number;         // Sender's latest RTL in microseconds
  serverRecvTime?: string;      // When server received from sender (added by server)
  serverBroadcastTime?: string; // When server broadcast to receivers (added by server)
}

export interface EchoMessage {
  id: string;
  type: 'echo';
  clientId: string;
  timestamp: string;
  originalTimestamp: string;
}

export interface AssignedMessage {
  type: 'assigned';
  clientId: string;
}

export type Message = ChatMessage | AssignedMessage | EchoMessage;
