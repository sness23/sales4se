/**
 * CSV logger for latency data
 * Logs all message events with microsecond precision for scientific analysis
 */

import * as fs from 'node:fs';
import path from 'node:path';

import {LogEntry} from '../types/message.js';

export class LatencyLogger {
  private logFilePath: string;
  private writeStream: fs.WriteStream;

  constructor(logDir: string = './logs') {
    // Ensure log directory exists
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, {recursive: true});
    }

    // Create log file with timestamp
    const timestamp = new Date().toISOString().replaceAll(':', '-').split('.')[0];
    this.logFilePath = path.join(logDir, `latency-data-${timestamp}.csv`);

    // Create write stream
    this.writeStream = fs.createWriteStream(this.logFilePath, {flags: 'a'});

    // Write CSV header if file is new
    if (!fs.existsSync(this.logFilePath) || fs.statSync(this.logFilePath).size === 0) {
      this.writeHeader();
    }

    console.log(`[Logger] Logging to: ${this.logFilePath}`);
  }

  /**
   * Get current timestamp with microsecond precision
   */
  static getTimestamp(): string {
    const hrtime = process.hrtime.bigint();

    // Get current time in milliseconds
    const now = Date.now();

    // Extract microseconds from hrtime (last 6 digits after converting to microseconds)
    const microseconds = Number((hrtime / 1000n) % 1_000_000n);

    const date = new Date(now);
    const isoString = date.toISOString();

    // Replace milliseconds with microseconds (preserve the milliseconds, add extra precision)
    const ms = microseconds % 1000;
    const us = Math.floor(microseconds / 1000);
    const combinedMicroseconds = String(us * 1000 + ms).padStart(6, '0');
    const withMicroseconds = isoString.replace(/\.\d{3}Z$/, `.${combinedMicroseconds}Z`);

    return withMicroseconds;
  }

  /**
   * Close the log file
   */
  close(): void {
    this.writeStream.end();
    console.log('[Logger] Log file closed');
  }

  /**
   * Log a latency event
   */
  log(entry: LogEntry): void {
    const {clientId, eventType, latencyUs, messageContent, messageId, metadata, timestamp} = entry;

    // Escape CSV fields
    const escapedContent = this.escapeCSV(messageContent);
    const escapedMetadata = this.escapeCSV(JSON.stringify(metadata));

    const line = `${timestamp},${eventType},${clientId},${messageId},${latencyUs},${escapedContent},${escapedMetadata}\n`;

    this.writeStream.write(line);

    // Also log to console for real-time monitoring
    this.logToConsole(entry);
  }

  /**
   * Escape CSV field (handle quotes and commas)
   */
  private escapeCSV(field: string): string {
    if (field.includes(',') || field.includes('"') || field.includes('\n')) {
      return `"${field.replaceAll('"', '""')}"`;
    }

    return field;
  }

  /**
   * Log to console in human-readable format
   */
  private logToConsole(entry: LogEntry): void {
    const {clientId, eventType, latencyUs, messageContent, messageId, timestamp} = entry;
    const time = new Date(timestamp).toISOString().split('T')[1];

    switch (eventType) {
      case 'e2e': {
        const from = entry.metadata.from as string;
        const to = entry.metadata.to as string;
        console.log(`[${time}] [${from} → ${to}] E2E: ${latencyUs}μs | "${messageContent}" (${messageId})`);
        break;
      }

      case 'receive': {
        const sender = entry.metadata.sender as string;
        console.log(
          `[${time}] [${clientId}] RECV from [${sender}]: "${messageContent}" | E2E: ${latencyUs}μs (${messageId})`,
        );
        break;
      }

      case 'rtl': {
        console.log(`[${time}] [${clientId}] RTL: ${latencyUs}μs (${messageId})`);
        break;
      }

      case 'send': {
        console.log(`[${time}] [${clientId}] SEND: "${messageContent}" (${messageId})`);
        break;
      }
    }
  }

  /**
   * Write CSV header
   */
  private writeHeader(): void {
    const header = 'timestamp,event_type,client_id,message_id,latency_us,message_content,metadata\n';
    this.writeStream.write(header);
  }
}
