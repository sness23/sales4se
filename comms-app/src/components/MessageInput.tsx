/**
 * MessageInput component - Input field for sending messages
 */

import { useState, useEffect, useRef, type KeyboardEvent } from 'react';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
  onTypingUpdate: (content: string) => void;
  isConnected: boolean;
}

export function MessageInput({ onSendMessage, onTypingUpdate, isConnected }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const [autoSend, setAutoSend] = useState(false);
  const [autoCount, setAutoCount] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const onSendMessageRef = useRef(onSendMessage);
  const onTypingUpdateRef = useRef(onTypingUpdate);
  const lastTypingUpdateRef = useRef<number>(0);
  const typingTimeoutRef = useRef<number | null>(null);

  // Keep refs up to date
  useEffect(() => {
    onSendMessageRef.current = onSendMessage;
  }, [onSendMessage]);

  useEffect(() => {
    onTypingUpdateRef.current = onTypingUpdate;
  }, [onTypingUpdate]);

  const handleSend = () => {
    if (message.trim() && isConnected) {
      onSendMessage(message.trim());
      setMessage('');
      // Clear any pending typing update
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
  };

  // Throttled typing update (50ms)
  const handleTypingUpdate = (content: string) => {
    if (!isConnected) return;

    const now = Date.now();
    const timeSinceLastUpdate = now - lastTypingUpdateRef.current;

    if (timeSinceLastUpdate >= 50) {
      // Send immediately if 50ms has passed
      lastTypingUpdateRef.current = now;
      onTypingUpdateRef.current(content);
    } else {
      // Schedule for later if within 50ms window
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = window.setTimeout(() => {
        lastTypingUpdateRef.current = Date.now();
        onTypingUpdateRef.current(content);
      }, 50 - timeSinceLastUpdate);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleAutoSend = () => {
    setAutoSend(!autoSend);
    if (!autoSend) {
      setAutoCount(0);
    }
  };

  // Auto-send interval
  useEffect(() => {
    // Always clear any existing interval first
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (autoSend && isConnected) {
      intervalRef.current = window.setInterval(() => {
        setAutoCount(prev => {
          const newCount = prev + 1;
          // Use ref to avoid dependency issues
          onSendMessageRef.current(`Auto message #${newCount}`);
          return newCount;
        });
      }, 100);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [autoSend, isConnected]);

  return (
    <div className="message-input-container">
      <div className="message-input-wrapper">
        <input
          id="message-input"
          type="text"
          className="message-input"
          placeholder={isConnected ? 'Message #general' : 'Connecting...'}
          value={message}
          onChange={(e) => {
            const newValue = e.target.value;
            setMessage(newValue);
            handleTypingUpdate(newValue);
          }}
          onKeyDown={handleKeyDown}
          disabled={!isConnected || autoSend}
        />
        <button
          className={`auto-button ${autoSend ? 'active' : ''}`}
          onClick={toggleAutoSend}
          disabled={!isConnected}
          title="Auto-send messages every 100ms"
        >
          {autoSend ? `Auto (${autoCount})` : 'Auto'}
        </button>
        <button
          className="send-button"
          onClick={handleSend}
          disabled={!isConnected || !message.trim() || autoSend}
        >
          Send
        </button>
      </div>
    </div>
  );
}
