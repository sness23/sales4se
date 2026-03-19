/**
 * Message types for comms-user-cli
 * Matches server/comms-app protocol
 */
export type MessageType = 'chat' | 'echo' | 'assigned' | 'typing';
export interface BaseMessage {
    id: string;
    type: MessageType;
    timestamp: string;
}
export interface ChatMessage extends BaseMessage {
    type: 'chat';
    clientId: string;
    userName?: string;
    content: string;
    senderRtlUs?: number;
    serverRecvTime?: string;
    serverBroadcastTime?: string;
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
export interface TypingMessage extends BaseMessage {
    type: 'typing';
    clientId: string;
    userName?: string;
    content: string;
    senderRtlUs?: number;
    serverRecvTime?: string;
    serverBroadcastTime?: string;
}
export type Message = ChatMessage | EchoMessage | AssignedMessage | TypingMessage;
/**
 * Display message for TUI
 */
export interface DisplayMessage {
    id: string;
    clientId: string;
    userName?: string;
    content: string;
    timestamp: string;
    isSelf: boolean;
    isDraft?: boolean;
}
//# sourceMappingURL=types.d.ts.map