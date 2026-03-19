/**
 * WebSocket server for real-time communication with latency measurement
 */

/* eslint-disable complexity, max-depth, @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any */

import {CohereClientV2} from 'cohere-ai';
import {v4 as uuidv4} from 'uuid';
import {WebSocket, WebSocketServer} from 'ws';

import type {AssignedMessage, ChatMessage, EchoMessage, Message, TypingMessage} from '../types/message.js';

import {LatencyLogger} from './logger.js';

interface Client {
  connectedAt: string;
  id: string;
  ws: WebSocket;
}

export class Sales4Server {
  private readonly AI_MODEL = 'command-a-03-2025';
  private clientIdCounter = 0;
  private clients: Map<WebSocket, Client> = new Map();
  private cohere: CohereClientV2;
  private logger: LatencyLogger;
  private messageHistory: ChatMessage[] = [];
  private wss: WebSocketServer;

  constructor(port: number = 3000, logDir?: string) {
    this.wss = new WebSocketServer({port});
    this.logger = new LatencyLogger(logDir);

    // Initialize Cohere
    const apiKey = process.env.COHERE_API_KEY;
    if (!apiKey) {
      console.warn('[AI] COHERE_API_KEY not set - AI features disabled');
    }

    this.cohere = new CohereClientV2({
      token: apiKey || 'dummy-key'
    });

    console.log(`[Server] Starting WebSocket server on ws://localhost:${port}`);

    this.wss.on('connection', (ws: WebSocket) => {
      this.handleConnection(ws);
    });

    this.wss.on('error', (error: Error) => {
      console.error('[Server] WebSocket server error:', error);
    });
  }

  /**
   * Close the server
   */
  close(): void {
    console.log('[Server] Shutting down...');

    // Close all client connections
    for (const [ws] of this.clients.entries()) {
      ws.close();
    }

    // Close WebSocket server
    this.wss.close();

    // Close logger
    this.logger.close();

    console.log('[Server] Server closed');
  }

  /**
   * Build chat history for AI context (limit to ~2k tokens)
   */
  private buildChatHistory(): string {
    const MAX_TOKENS = 2000;
    const CHARS_PER_TOKEN = 4; // Rough estimate
    const maxChars = MAX_TOKENS * CHARS_PER_TOKEN;

    let totalChars = 0;
    const messages: string[] = [];

    // Take from most recent backwards
    for (let i = this.messageHistory.length - 1; i >= 0; i--) {
      const msg = this.messageHistory[i];
      const msgText = `${msg.clientId}: ${msg.content}`;
      const msgChars = msgText.length;

      if (totalChars + msgChars > maxChars) {
        break;
      }

      messages.unshift(msgText);
      totalChars += msgChars;
    }

    return messages.join('\n');
  }

  /**
   * Build system prompt for AI
   */
  private buildSystemPrompt(): string {
    return `You are a helpful AI assistant in a real-time chat application called sales4ce.
This is a latency testing framework where we measure microsecond-level message delivery times.
Be concise, friendly, and helpful. Keep responses focused and under 200 words unless asked for more detail.`;
  }

  /**
   * Calculate latency in microseconds between two timestamps
   */
  private calculateLatencyUs(startTime: string, endTime: string): number {
    const start = this.parseTimestamp(startTime);
    const end = this.parseTimestamp(endTime);
    return Math.round((end - start) * 1_000_000);
  }

  /**
   * Handle .co AI command
   */
  private async handleAICommand(sender: Client, message: ChatMessage): Promise<void> {
    if (!process.env.COHERE_API_KEY) {
      // Send error message to all clients
      const errorMsg: ChatMessage = {
        clientId: 'ai-cohere',
        content: 'Error: Cohere API key not configured',
        id: uuidv4(),
        serverBroadcastTime: LatencyLogger.getTimestamp(),
        serverRecvTime: LatencyLogger.getTimestamp(),
        timestamp: LatencyLogger.getTimestamp(),
        type: 'chat'
      };

      for (const [ws] of this.clients.entries()) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(errorMsg));
        }
      }

      return;
    }

    const query = message.content.slice(4).trim(); // Remove ".co "

    if (!query) {
      // Send error for empty query to all clients
      const errorMsg: ChatMessage = {
        clientId: 'ai-cohere',
        content: 'Please provide a message after .co',
        id: uuidv4(),
        serverBroadcastTime: LatencyLogger.getTimestamp(),
        serverRecvTime: LatencyLogger.getTimestamp(),
        timestamp: LatencyLogger.getTimestamp(),
        type: 'chat'
      };

      for (const [ws] of this.clients.entries()) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(errorMsg));
        }
      }

      return;
    }

    console.log(`[AI] Processing query from ${sender.id}: "${query}"`);

    // Build context from recent messages
    const history = this.buildChatHistory();
    const systemPrompt = this.buildSystemPrompt();

    try {
      const requestTime = LatencyLogger.getTimestamp();

      // Stream from Cohere
      const stream = await this.cohere.chatStream({
        messages: [
          {
            content: `${systemPrompt}\n\n${history}\n\nUser: ${query}`,
            role: 'user'
          }
        ],
        model: this.AI_MODEL
      });

      let accumulatedContent = '';
      let firstChunkTime: null | string = null;
      const messageId = uuidv4();

      for await (const chunk of stream) {
        if (chunk.type === 'content-delta') {
          const textChunk = chunk.delta?.message?.content?.text || '';

          if (textChunk) {
            if (!firstChunkTime) {
              firstChunkTime = LatencyLogger.getTimestamp();
              const cohereLatencyUs = this.calculateLatencyUs(requestTime, firstChunkTime);
              console.log(`[AI] First chunk received in ${(cohereLatencyUs / 1000).toFixed(2)}ms`);
            }

            accumulatedContent += textChunk;

            // Broadcast as typing message to all clients
            const serverRecvTime = LatencyLogger.getTimestamp();

            for (const [ws, client] of this.clients.entries()) {
              if (ws.readyState === WebSocket.OPEN) {
                const serverBroadcastTime = LatencyLogger.getTimestamp();

                const typingMessage: TypingMessage = {
                  clientId: 'ai-cohere',
                  content: accumulatedContent,
                  id: messageId,
                  serverBroadcastTime,
                  serverRecvTime,
                  timestamp: LatencyLogger.getTimestamp(),
                  type: 'typing'
                };

                ws.send(JSON.stringify(typingMessage));
              }
            }
          }
        } else if (chunk.type === 'message-end') {
          // Extract token usage
          const usage = chunk.delta?.usage;
          const tokens = usage?.tokens || usage?.billedUnits;

          if (tokens) {
            console.log(`[AI] Tokens - Input: ${tokens.inputTokens || 0}, Output: ${tokens.outputTokens || 0}`);
          }

          // Send final message to all clients
          const finalTime = LatencyLogger.getTimestamp();

          for (const [ws, client] of this.clients.entries()) {
            if (ws.readyState === WebSocket.OPEN) {
              const serverBroadcastTime = LatencyLogger.getTimestamp();

              const finalMessage: ChatMessage = {
                clientId: 'ai-cohere',
                content: accumulatedContent,
                id: messageId,
                serverBroadcastTime,
                serverRecvTime: finalTime,
                timestamp: finalTime,
                type: 'chat'
              };

              ws.send(JSON.stringify(finalMessage));
            }
          }

          // Add AI response to history
          this.messageHistory.push({
            clientId: 'ai-cohere',
            content: accumulatedContent,
            id: messageId,
            timestamp: finalTime,
            type: 'chat'
          });
        }
      }

      console.log(`[AI] Stream completed - ${accumulatedContent.length} characters`);
    } catch (error: any) {
      console.error('[AI] Cohere stream error:', error);

      // Send error message to all clients
      const errorMsg: ChatMessage = {
        clientId: 'ai-cohere',
        content: `AI Error: ${error.message || 'Unknown error'}`,
        id: uuidv4(),
        serverBroadcastTime: LatencyLogger.getTimestamp(),
        serverRecvTime: LatencyLogger.getTimestamp(),
        timestamp: LatencyLogger.getTimestamp(),
        type: 'chat'
      };

      for (const [ws] of this.clients.entries()) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(errorMsg));
        }
      }
    }
  }

  /**
   * Handle chat message - broadcast to all other clients
   */
  private handleChatMessage(sender: Client, message: ChatMessage): void {
    const serverRecvTime = LatencyLogger.getTimestamp();

    // Check for .co AI command BEFORE processing
    if (message.content.trim().startsWith('.co ')) {
      this.handleAICommand(sender, message);
      return;
    }

    // Store in history (for AI context)
    this.messageHistory.push({
      ...message,
      serverRecvTime
    });

    // Keep only last 50 messages
    if (this.messageHistory.length > 50) {
      this.messageHistory.shift();
    }

    // Log send event
    this.logger.log({
      clientId: sender.id,
      eventType: 'send',
      latencyUs: 0,
      messageContent: message.content,
      messageId: message.id,
      metadata: {},
      timestamp: message.timestamp,
    });

    // Add server receive timestamp to message
    message.serverRecvTime = serverRecvTime;

    // Broadcast to all OTHER clients
    for (const [ws, client] of this.clients.entries()) {
      if (client.id !== sender.id && ws.readyState === WebSocket.OPEN) {
        // Add server broadcast timestamp
        const serverBroadcastTime = LatencyLogger.getTimestamp();
        message.serverBroadcastTime = serverBroadcastTime;

        // Calculate server processing time
        const recvTime = this.parseTimestamp(serverRecvTime);
        const broadcastTime = this.parseTimestamp(serverBroadcastTime);
        const serverProcessingUs = Math.round((broadcastTime - recvTime) * 1_000_000);

        // Send message to receiving client
        ws.send(JSON.stringify(message));

        // Log receive event
        this.logger.log({
          clientId: client.id,
          eventType: 'receive',
          latencyUs: serverProcessingUs,
          messageContent: message.content,
          messageId: message.id,
          metadata: {
            sender: sender.id,
            serverProcessingUs,
          },
          timestamp: serverBroadcastTime,
        });
      }
    }
  }

  /**
   * Handle new client connection
   */
  private handleConnection(ws: WebSocket): void {
    // Assign client ID
    this.clientIdCounter++;
    const clientId = `client-${this.clientIdCounter}`;
    const connectedAt = LatencyLogger.getTimestamp();

    const client: Client = {
      connectedAt,
      id: clientId,
      ws,
    };

    this.clients.set(ws, client);

    console.log(`[${connectedAt}] Client connected: ${clientId} (total: ${this.clients.size})`);

    // Send client ID assignment
    const assignedMessage: AssignedMessage = {
      clientId,
      id: uuidv4(),
      timestamp: LatencyLogger.getTimestamp(),
      type: 'assigned',
    };

    ws.send(JSON.stringify(assignedMessage));

    // Set up message handler
    ws.on('message', (data: Buffer) => {
      this.handleMessage(client, data);
    });

    // Handle disconnect
    ws.on('close', () => {
      this.handleDisconnect(client);
    });

    ws.on('error', (error: Error) => {
      console.error(`[${clientId}] WebSocket error:`, error);
    });
  }

  /**
   * Handle client disconnect
   */
  private handleDisconnect(client: Client): void {
    const timestamp = LatencyLogger.getTimestamp();
    console.log(`[${timestamp}] Client disconnected: ${client.id} (remaining: ${this.clients.size - 1})`);
    this.clients.delete(client.ws);
  }

  /**
   * Handle echo message - for round-trip latency measurement
   * Note: True RTL is calculated client-side to avoid clock skew
   */
  private handleEchoMessage(client: Client, message: EchoMessage): void {
    const echoTimestamp = LatencyLogger.getTimestamp();

    // Send echo back to sender immediately
    const echoResponse: EchoMessage = {
      ...message,
      timestamp: echoTimestamp,
    };

    client.ws.send(JSON.stringify(echoResponse));

    // Log echo event (no latency calculation - client calculates true RTL)
    this.logger.log({
      clientId: client.id,
      eventType: 'echo',
      latencyUs: 0, // Not calculated server-side to avoid clock skew
      messageContent: '',
      messageId: message.id,
      metadata: {
        echo: true,
      },
      timestamp: echoTimestamp,
    });
  }

  /**
   * Handle incoming message from client
   */
  private handleMessage(client: Client, data: Buffer): void {
    try {
      const message = JSON.parse(data.toString()) as Message;

      switch (message.type) {
        case 'chat': {
          this.handleChatMessage(client, message as ChatMessage);
          break;
        }

        case 'echo': {
          this.handleEchoMessage(client, message as EchoMessage);
          break;
        }

        case 'typing': {
          this.handleTypingMessage(client, message as TypingMessage);
          break;
        }

        default: {
          console.warn(`[${client.id}] Unknown message type:`, message);
        }
      }
    } catch (error) {
      console.error(`[${client.id}] Error parsing message:`, error);
    }
  }

  /**
   * Handle typing message - broadcast draft updates to all other clients
   */
  private handleTypingMessage(sender: Client, message: TypingMessage): void {
    const serverRecvTime = LatencyLogger.getTimestamp();

    // Add server receive timestamp to message
    message.serverRecvTime = serverRecvTime;

    // Broadcast to all OTHER clients
    for (const [ws, client] of this.clients.entries()) {
      if (client.id !== sender.id && ws.readyState === WebSocket.OPEN) {
        // Add server broadcast timestamp
        const serverBroadcastTime = LatencyLogger.getTimestamp();
        message.serverBroadcastTime = serverBroadcastTime;

        // Send message to receiving client
        ws.send(JSON.stringify(message));
      }
    }
  }

  /**
   * Parse ISO timestamp to seconds (with microsecond precision)
   */
  private parseTimestamp(timestamp: string): number {
    // Extract microseconds from ISO string
    const match = /\.(\d{6})Z$/.exec(timestamp);
    const microseconds = match ? Number.parseInt(match[1], 10) : 0;

    const date = new Date(timestamp);
    const seconds = date.getTime() / 1000;
    const totalSeconds = seconds + microseconds / 1_000_000;

    return totalSeconds;
  }
}
