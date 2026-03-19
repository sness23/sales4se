/**
 * MessageList component - Displays chat messages
 */

import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import type { DisplayMessage } from '../types/message';

interface MessageListProps {
  messages: DisplayMessage[];
  currentClientId: string | null;
}

export function MessageList({ messages, currentClientId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list">
        <div className="empty-state">
          <div className="empty-icon">#</div>
          <h3>Welcome to #general</h3>
          <p>This is the beginning of the #general channel.</p>
          <p className="ai-hint">Type <code>.co your message</code> to chat with AI</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => {
        const isSelf = message.clientId === currentClientId;
        const isAI = message.clientId === 'ai-cohere';
        const latencyUs = message.e2eLatencyUs;
        const isClockSkew = latencyUs !== undefined && latencyUs < 0;
        const latencyMs = latencyUs ? (Math.abs(latencyUs) / 1000).toFixed(2) : null;

        // RTL-based E2E (accurate, no clock skew)
        const rtlBasedE2EMs = message.rtlBasedE2EUs
          ? (message.rtlBasedE2EUs / 1000).toFixed(2)
          : null;

        // Server processing time (accurate, no clock skew issues)
        const serverProcessingMs = message.serverProcessingUs
          ? (message.serverProcessingUs / 1000).toFixed(2)
          : null;

        // Network latency (combined upload + download) - currently unused
        // const networkLatencyMs = message.networkLatencyUs
        //   ? (Math.abs(message.networkLatencyUs) / 1000).toFixed(2)
        //   : null;

        return (
          <div key={message.id} className={`message ${isSelf ? 'self' : ''} ${message.isDraft ? 'draft' : ''} ${isAI ? 'ai-message' : ''}`}>
            <div className="message-avatar">
              {isAI ? '🤖' : (message.userName || message.clientId).charAt(0).toUpperCase()}
            </div>
            <div className="message-content-wrapper">
              <div className="message-header">
                <span className="message-author">
                  {isAI ? 'Cohere AI' : (message.userName || message.clientId)}
                  {isSelf && <span className="you-badge">You</span>}
                  {message.isDraft && !isAI && <span className="draft-badge">typing...</span>}
                  {message.isDraft && isAI && <span className="ai-badge">generating...</span>}
                </span>
                <span className="message-timestamp">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </span>
                {!isSelf && !isAI && (
                  <>
                    {rtlBasedE2EMs && (
                      <span
                        className="message-latency rtl-based"
                        title="Total E2E latency (RTL-based, accurate)"
                      >
                        📊{rtlBasedE2EMs}ms
                      </span>
                    )}
                    {serverProcessingMs && (
                      <span
                        className="message-latency server"
                        title="Server processing time (accurate)"
                      >
                        ⚡{serverProcessingMs}ms
                      </span>
                    )}
                    {!rtlBasedE2EMs && latencyMs && (
                      <span
                        className={`message-latency ${isClockSkew ? 'clock-skew' : ''}`}
                        title={isClockSkew ? "E2E (clock skew detected)" : "E2E (timestamp-based)"}
                      >
                        {isClockSkew && '~'}{latencyMs}ms
                      </span>
                    )}
                  </>
                )}
                {isAI && serverProcessingMs && (
                  <span
                    className="message-latency ai-latency"
                    title="Server relay time (Cohere → Clients)"
                  >
                    🤖{serverProcessingMs}ms
                  </span>
                )}
              </div>
              <div className="message-text">
                {isAI ? (
                  <div className="markdown-content">
                    <ReactMarkdown>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  message.content
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
