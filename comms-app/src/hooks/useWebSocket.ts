/**
 * WebSocket hook for real-time communication
 * Simplified and optimized based on comms learnings
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { User } from '../contexts/AuthContext';
import type { ChatMessage, DisplayMessage, EchoMessage, Message, TypingMessage } from '../types/message';
import { calculateLatencyUs, getTimestamp } from '../utils/timestamp';

export interface UseWebSocketReturn {
  clearMessages: () => void
  clientId: null | string
  isConnected: boolean
  messages: DisplayMessage[]
  sendMessage: (content: string) => void
  sendTypingUpdate: (content: string) => void
}

const WS_URL = 'ws://localhost:10000';
const RTL_INTERVAL_MS = 5000;

export function useWebSocket(user: null | User): UseWebSocketReturn {
  const [clientId, setClientId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Get user display name from name or email
  const userName = user?.name || user?.email?.split('@')[0] || 'User';

  const wsRef = useRef<WebSocket | null>(null);
  const rtlIntervalRef = useRef<number | null>(null);
  const pendingEchosRef = useRef<Map<string, string>>(new Map());
  const sendEchoRef = useRef<(() => void) | null>(null);
  const clientIdRef = useRef<string | null>(null);
  const latestRtlUsRef = useRef<number | null>(null); // Track latest RTL in microseconds
  const draftsRef = useRef<Map<string, DisplayMessage>>(new Map()); // Track typing drafts by clientId

  /**
   * Handle incoming chat message
   */
  const handleChatMessage = useCallback((message: ChatMessage, currentClientId: string | null) => {
    // Skip messages from ourselves (we already added them locally)
    if (message.clientId === currentClientId) {
      return;
    }

    // Remove any draft from this client (they sent a real message)
    draftsRef.current.delete(message.clientId);

    const receivedAt = getTimestamp();
    const latencyUs = calculateLatencyUs(message.timestamp, receivedAt);

    // Calculate server processing time (if server timestamps available)
    let serverProcessingUs: number | undefined;
    let networkLatencyUs: number | undefined;
    let rtlBasedE2EUs: number | undefined;

    if (message.serverRecvTime && message.serverBroadcastTime) {
      serverProcessingUs = calculateLatencyUs(message.serverRecvTime, message.serverBroadcastTime);

      // Network latency = total E2E - server processing (may have clock skew)
      networkLatencyUs = latencyUs - serverProcessingUs;

      // RTL-based E2E (accurate, no clock skew)
      // Formula: senderRTL/2 + serverProcessing + receiverRTL/2
      if (message.senderRtlUs && latestRtlUsRef.current) {
        rtlBasedE2EUs =
          (message.senderRtlUs / 2) +
          serverProcessingUs +
          (latestRtlUsRef.current / 2);
      }
    }

    const displayMessage: DisplayMessage = {
      id: message.id,
      clientId: message.clientId,
      userName: message.userName,
      content: message.content,
      timestamp: message.timestamp,
      e2eLatencyUs: latencyUs,
      serverProcessingUs,
      networkLatencyUs,
      rtlBasedE2EUs,
      rtlLatencyUs: latestRtlUsRef.current || undefined,
      isSelf: false,
    };

    // Remove any draft from this client and add the final message (with deduplication)
    setMessages(prev => {
      const withoutDraft = prev.filter(m => !(m.clientId === message.clientId && m.isDraft));
      // Check if message already exists (prevent duplicates)
      if (withoutDraft.some(m => m.id === displayMessage.id)) {
        return prev;
      }
      return [...withoutDraft, displayMessage];
    });
  }, []);

  /**
   * Handle incoming typing message
   */
  const handleTypingMessage = useCallback((message: TypingMessage, currentClientId: string | null) => {
    // Skip our own typing messages
    if (message.clientId === currentClientId) {
      return;
    }

    const receivedAt = getTimestamp();
    const latencyUs = calculateLatencyUs(message.timestamp, receivedAt);

    // Calculate server processing time and RTL-based E2E
    let serverProcessingUs: number | undefined;
    let rtlBasedE2EUs: number | undefined;

    if (message.serverRecvTime && message.serverBroadcastTime) {
      serverProcessingUs = calculateLatencyUs(message.serverRecvTime, message.serverBroadcastTime);

      // RTL-based E2E (accurate, no clock skew)
      if (message.senderRtlUs && latestRtlUsRef.current) {
        rtlBasedE2EUs =
          (message.senderRtlUs / 2) +
          serverProcessingUs +
          (latestRtlUsRef.current / 2);
      }
    }

    const displayMessage: DisplayMessage = {
      id: message.id,
      clientId: message.clientId,
      userName: message.userName,
      content: message.content,
      timestamp: message.timestamp,
      e2eLatencyUs: latencyUs,
      serverProcessingUs,
      rtlBasedE2EUs,
      rtlLatencyUs: latestRtlUsRef.current || undefined,
      isSelf: false,
      isDraft: true,
    };

    // Update or add draft for this client
    draftsRef.current.set(message.clientId, displayMessage);

    // Trigger re-render by updating messages state
    setMessages(prev => {
      // Remove old draft if exists, add new draft
      const withoutDraft = prev.filter(m => !(m.clientId === message.clientId && m.isDraft));
      return [...withoutDraft, displayMessage];
    });
  }, []);

  /**
   * Handle echo response (RTL measurement)
   */
  const handleEchoMessage = useCallback((message: EchoMessage) => {
    const originalTimestamp = pendingEchosRef.current.get(message.id);
    if (originalTimestamp) {
      // Calculate RTL in microseconds
      const receivedAt = getTimestamp();
      const rtlUs = calculateLatencyUs(originalTimestamp, receivedAt);

      // Store latest RTL
      latestRtlUsRef.current = rtlUs;

      // Log true RTL (no clock skew)
      console.log(`[WebSocket] True RTL: ${rtlUs}μs (${(rtlUs / 1000).toFixed(2)}ms)`);

      pendingEchosRef.current.delete(message.id);
    }
  }, []);

  /**
   * Handle incoming message from server
   */
  const handleMessage = useCallback((message: Message, currentClientId: string | null) => {
    switch (message.type) {
      case 'assigned':
        setClientId(message.clientId);
        clientIdRef.current = message.clientId; // Keep ref in sync
        break;
      case 'chat':
        handleChatMessage(message as ChatMessage, currentClientId);
        break;
      case 'typing':
        handleTypingMessage(message as TypingMessage, currentClientId);
        break;
      case 'echo':
        handleEchoMessage(message as EchoMessage);
        break;
    }
  }, [handleChatMessage, handleTypingMessage, handleEchoMessage]);

  /**
   * Send echo message for RTL measurement
   */
  const sendEcho = useCallback(() => {
    if (!wsRef.current || !clientId || wsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    const timestamp = getTimestamp();
    const message: EchoMessage = {
      id: uuidv4(),
      type: 'echo',
      clientId,
      originalTimestamp: timestamp,
      timestamp,
    };

    pendingEchosRef.current.set(message.id, timestamp);
    wsRef.current.send(JSON.stringify(message));
  }, [clientId]);

  // Keep sendEchoRef up to date
  useEffect(() => {
    sendEchoRef.current = sendEcho;
  }, [sendEcho]);

  /**
   * Connect to WebSocket server
   */
  const connect = useCallback(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);

      // Start RTL measurement interval
      if (rtlIntervalRef.current) {
        clearInterval(rtlIntervalRef.current);
      }

      rtlIntervalRef.current = window.setInterval(() => {
        if (sendEchoRef.current) {
          sendEchoRef.current();
        }
      }, RTL_INTERVAL_MS);
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as Message;
        // Pass current clientId for filtering (use ref to get latest value)
        handleMessage(message, clientIdRef.current);
      } catch (error) {
        console.error('[WebSocket] Error parsing message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('[WebSocket] Error:', error);
    };

    ws.onclose = () => {
      setIsConnected(false);

      // Clear RTL interval
      if (rtlIntervalRef.current) {
        clearInterval(rtlIntervalRef.current);
        rtlIntervalRef.current = null;
      }

      // Attempt reconnect after 3 seconds
      setTimeout(() => {
        connect();
      }, 3000);
    };
  }, [handleMessage]);

  /**
   * Send typing update
   */
  const sendTypingUpdate = useCallback((content: string) => {
    if (!wsRef.current || !clientId || wsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    const timestamp = getTimestamp();
    const message: TypingMessage = {
      id: uuidv4(),
      type: 'typing',
      clientId,
      userName,
      content,
      timestamp,
      senderRtlUs: latestRtlUsRef.current || undefined,
    };

    wsRef.current.send(JSON.stringify(message));
  }, [clientId, userName]);

  /**
   * Send chat message
   */
  const sendMessage = useCallback((content: string) => {
    if (!wsRef.current || !clientId || wsRef.current.readyState !== WebSocket.OPEN) {
      console.warn('[WebSocket] Cannot send message: not connected');
      return;
    }

    const timestamp = getTimestamp();
    const message: ChatMessage = {
      id: uuidv4(),
      type: 'chat',
      clientId,
      userName,
      content,
      timestamp,
      senderRtlUs: latestRtlUsRef.current || undefined, // Include sender's RTL
    };

    wsRef.current.send(JSON.stringify(message));

    // Add to display messages (self)
    const displayMessage: DisplayMessage = {
      id: message.id,
      clientId,
      userName,
      content,
      timestamp,
      isSelf: true,
    };

    setMessages(prev => [...prev, displayMessage]);
  }, [clientId, userName]);

  /**
   * Clear all messages (for resetting stats between experiments)
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
    draftsRef.current.clear();
  }, []);

  /**
   * Initialize WebSocket connection when user is authenticated
   */
  useEffect(() => {
    // Only connect if user is authenticated
    if (!user) {
      return;
    }

    connect();

    // Cleanup on unmount or when user changes
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }

      if (rtlIntervalRef.current) {
        clearInterval(rtlIntervalRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]); // Reconnect when user changes

  return {
    clearMessages,
    clientId,
    isConnected,
    messages,
    sendMessage,
    sendTypingUpdate,
  };
}
