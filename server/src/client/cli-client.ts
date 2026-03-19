/**
 * CLI WebSocket client for latency testing
 * Feature parity with the React web client
 */

/* eslint-disable n/no-unsupported-features/node-builtins, no-await-in-loop, no-promise-executor-return */

import {stdin as input, stdout as output} from 'node:process';
import * as readline from 'node:readline/promises';
import {v4 as uuidv4} from 'uuid';
import WebSocket from 'ws';

import type {AssignedMessage, ChatMessage, EchoMessage, Message} from '../types/message.js';

import {calculateLatencyUs, formatLatency, getTimestamp} from './timestamp.js';

interface ClientStats {
  e2eLatencies: number[];
  messagesReceived: number;
  messagesSent: number;
  rtlLatencies: number[];
}

export class CliClient {
  private clientId: null | string = null;
  private isConnected = false;
  private pendingEchos: Map<string, string> = new Map(); // messageId -> timestamp
  private rl: null | readline.Interface = null;
  private rtlInterval: NodeJS.Timeout | null = null;
  private stats: ClientStats = {
    e2eLatencies: [],
    messagesReceived: 0,
    messagesSent: 0,
    rtlLatencies: [],
  };
  private ws: null | WebSocket = null;

  constructor(
    private url: string = 'ws://localhost:3000',
    private name: string = 'CLI-Client'
  ) {}

  /**
   * Connect to the WebSocket server
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log(`[${this.name}] Connecting to ${this.url}...`);

      this.ws = new WebSocket(this.url);

      this.ws.on('open', () => {
        console.log(`[${this.name}] ✓ Connected`);
        this.isConnected = true;

        // Start RTL measurement interval (every 5 seconds)
        this.rtlInterval = setInterval(() => {
          this.sendEcho();
        }, 5000);

        resolve();
      });

      this.ws.on('message', (data: Buffer) => {
        this.handleMessage(data);
      });

      this.ws.on('error', (error: Error) => {
        console.error(`[${this.name}] ✗ WebSocket error:`, error.message);
        reject(error);
      });

      this.ws.on('close', () => {
        console.log(`[${this.name}] ✗ Disconnected`);
        this.isConnected = false;
        if (this.rtlInterval) {
          clearInterval(this.rtlInterval);
          this.rtlInterval = null;
        }
      });
    });
  }

  /**
   * Disconnect from server
   */
  disconnect(): void {
    if (this.rl) {
      this.rl.close();
      this.rl = null;
    }

    if (this.rtlInterval) {
      clearInterval(this.rtlInterval);
      this.rtlInterval = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    console.log(`[${this.name}] Disconnected`);
  }

  /**
   * Print current statistics
   */
  printStats(): void {
    const avgE2E = this.stats.e2eLatencies.length > 0
      ? Math.round(this.stats.e2eLatencies.reduce((a, b) => a + b, 0) / this.stats.e2eLatencies.length)
      : 0;

    const avgRTL = this.stats.rtlLatencies.length > 0
      ? Math.round(this.stats.rtlLatencies.reduce((a, b) => a + b, 0) / this.stats.rtlLatencies.length)
      : 0;

    const minE2E = this.stats.e2eLatencies.length > 0 ? Math.min(...this.stats.e2eLatencies) : 0;
    const maxE2E = this.stats.e2eLatencies.length > 0 ? Math.max(...this.stats.e2eLatencies) : 0;

    const minRTL = this.stats.rtlLatencies.length > 0 ? Math.min(...this.stats.rtlLatencies) : 0;
    const maxRTL = this.stats.rtlLatencies.length > 0 ? Math.max(...this.stats.rtlLatencies) : 0;

    console.log('\n┌─────────────────────────────────────────┐');
    console.log(`│          ${this.name} STATS          │`);
    console.log('├─────────────────────────────────────────┤');
    console.log(`│ Messages Sent:     ${this.stats.messagesSent.toString().padStart(16)} │`);
    console.log(`│ Messages Received: ${this.stats.messagesReceived.toString().padStart(16)} │`);
    console.log('├─────────────────────────────────────────┤');
    console.log(`│ E2E Latency:                            │`);
    console.log(`│   Avg: ${formatLatency(avgE2E).padStart(30)} │`);
    console.log(`│   Min: ${formatLatency(minE2E).padStart(30)} │`);
    console.log(`│   Max: ${formatLatency(maxE2E).padStart(30)} │`);
    console.log(`│   Samples: ${this.stats.e2eLatencies.length.toString().padStart(26)} │`);
    console.log('├─────────────────────────────────────────┤');
    console.log(`│ RTL Latency:                            │`);
    console.log(`│   Avg: ${formatLatency(avgRTL).padStart(30)} │`);
    console.log(`│   Min: ${formatLatency(minRTL).padStart(30)} │`);
    console.log(`│   Max: ${formatLatency(maxRTL).padStart(30)} │`);
    console.log(`│   Samples: ${this.stats.rtlLatencies.length.toString().padStart(26)} │`);
    console.log('└─────────────────────────────────────────┘\n');
  }

  /**
   * Run in automated mode
   */
  async runAutomated(
    message: string,
    intervalMs: number,
    count: number
  ): Promise<void> {
    await this.connect();

    console.log('\n╔═══════════════════════════════════════════════╗');
    console.log('║       sales4ce CLI Client - Automated        ║');
    console.log('╚═══════════════════════════════════════════════╝');
    console.log(`\nSending "${message}" ${count} times at ${intervalMs}ms intervals\n`);

    for (let i = 0; i < count; i++) {
      this.sendMessage(message);

      if (i < count - 1) {
        await new Promise(resolve => setTimeout(resolve, intervalMs));
      }
    }

    // Wait a bit for final responses
    await new Promise(resolve => setTimeout(resolve, 2000));

    this.printStats();
    this.disconnect();
  }

  /**
   * Run in interactive mode
   */
  async runInteractive(): Promise<void> {
    await this.connect();

    this.rl = readline.createInterface({input, output});

    console.log('\n╔═══════════════════════════════════════════════╗');
    console.log('║       sales4ce CLI Client - Interactive      ║');
    console.log('╚═══════════════════════════════════════════════╝');
    console.log('\nCommands:');
    console.log('  - Type a message and press Enter to send');
    console.log('  - /stats - Show statistics');
    console.log('  - /quit  - Disconnect and exit\n');

    while (this.isConnected) {
      try {
        const input = await this.rl.question(`[${this.clientId}] > `);

        if (input === '/quit') {
          break;
        } else if (input === '/stats') {
          this.printStats();
        } else if (input.trim()) {
          this.sendMessage(input);
        }
      } catch {
        break;
      }
    }

    this.disconnect();
  }

  /**
   * Send a chat message
   */
  sendMessage(content: string): void {
    if (!this.ws || !this.clientId || !this.isConnected) {
      console.warn(`[${this.name}] Cannot send message: not connected`);
      return;
    }

    const timestamp = getTimestamp();

    // Get latest RTL for accurate E2E calculation on receiver side
    const latestRtlUs = this.stats.rtlLatencies.length > 0
      ? this.stats.rtlLatencies.at(-1)
      : undefined;

    const message: ChatMessage = {
      clientId: this.clientId,
      content,
      id: uuidv4(),
      senderRtlUs: latestRtlUs, // Include sender's RTL for accurate E2E
      timestamp,
      type: 'chat',
    };

    this.ws.send(JSON.stringify(message));
    this.stats.messagesSent++;

    console.log(`[${this.name}] 📤 Sent: "${content}"`);
  }

  /**
   * Handle incoming chat message
   */
  private handleChatMessage(message: ChatMessage): void {
    const receivedAt = getTimestamp();
    const latencyUs = calculateLatencyUs(message.timestamp, receivedAt);

    // Calculate RTL-based E2E (accurate, no clock skew)
    let rtlBasedE2EUs: number | undefined;
    if (message.senderRtlUs && message.serverRecvTime && message.serverBroadcastTime) {
      const serverProcessingUs = calculateLatencyUs(message.serverRecvTime, message.serverBroadcastTime);
      const receiverRtlUs = this.stats.rtlLatencies.length > 0
        ? this.stats.rtlLatencies.at(-1)
        : undefined;

      if (receiverRtlUs) {
        // Formula: senderRTL/2 + serverProcessing + receiverRTL/2
        rtlBasedE2EUs = (message.senderRtlUs / 2) + serverProcessingUs + (receiverRtlUs / 2);
      }
    }

    // Use RTL-based E2E if available, otherwise use clock-based
    const accurateE2EUs = rtlBasedE2EUs ?? latencyUs;

    this.stats.messagesReceived++;
    this.stats.e2eLatencies.push(accurateE2EUs);

    const e2eLabel = rtlBasedE2EUs ? 'RTL-E2E' : 'E2E';
    console.log(
      `[${this.name}] 📨 ${message.clientId}: "${message.content}" [${e2eLabel}: ${formatLatency(accurateE2EUs)}]`
    );
  }

  /**
   * Handle echo response (RTL measurement)
   */
  private handleEchoMessage(message: EchoMessage): void {
    const originalTimestamp = this.pendingEchos.get(message.id);

    if (originalTimestamp) {
      const receivedAt = getTimestamp();
      const latencyUs = calculateLatencyUs(originalTimestamp, receivedAt);

      this.stats.rtlLatencies.push(latencyUs);
      this.pendingEchos.delete(message.id);

      // RTL measurement happens in background (comment out to reduce noise)
      // console.log(`[${this.name}] 🔁 RTL: ${formatLatency(latencyUs)}`);
    }
  }

  /**
   * Handle incoming message from server
   */
  private handleMessage(data: Buffer): void {
    try {
      const message = JSON.parse(data.toString()) as Message;

      switch (message.type) {
        case 'assigned': {
          const assignedMsg = message as AssignedMessage;
          this.clientId = assignedMsg.clientId;
          console.log(`[${this.name}] Assigned ID: ${this.clientId}`);
          break;
        }

        case 'chat': {
          this.handleChatMessage(message as ChatMessage);
          break;
        }

        case 'echo': {
          this.handleEchoMessage(message as EchoMessage);
          break;
        }

        default: {
          console.warn(`[${this.name}] Unknown message type:`, message);
        }
      }
    } catch (error) {
      console.error(`[${this.name}] Error parsing message:`, error);
    }
  }

  /**
   * Send echo message for RTL measurement
   */
  private sendEcho(): void {
    if (!this.ws || !this.clientId || !this.isConnected) {
      return;
    }

    const timestamp = getTimestamp();
    const message: EchoMessage = {
      clientId: this.clientId,
      id: uuidv4(),
      originalTimestamp: timestamp,
      timestamp,
      type: 'echo',
    };

    this.pendingEchos.set(message.id, timestamp);
    this.ws.send(JSON.stringify(message));
  }
}
