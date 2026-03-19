/**
 * Start command - launches the WebSocket server and Auth server
 */

/* eslint-disable n/no-process-exit, unicorn/no-process-exit */

import {Command, Flags} from '@oclif/core';

import {AuthServer} from '../auth/auth-server.js';
import {Sales4Server} from '../server/websocket-server.js';

export default class Start extends Command {
  static description = 'Start the sales4ce WebSocket server for latency testing';
static examples = [
    '<%= config.bin %> <%= command.id %>',
    '<%= config.bin %> <%= command.id %> --port 10000',
    '<%= config.bin %> <%= command.id %> --port 10000 --log-dir ./logs',
  ];
static flags = {
    'auth-port': Flags.integer({
      char: 'a',
      default: 3001,
      description: 'Port for auth HTTP server',
    }),
    'log-dir': Flags.string({
      char: 'l',
      default: './logs',
      description: 'Directory for CSV log files',
    }),
    port: Flags.integer({
      char: 'p',
      default: 10_000,
      description: 'Port to listen on',
    }),
  };

  async run(): Promise<void> {
    const {flags} = await this.parse(Start);

    this.log('╔═══════════════════════════════════════════════╗');
    this.log('║        sales4ce WebSocket Server v1.0        ║');
    this.log('║     Real-Time Latency Testing Framework      ║');
    this.log('╚═══════════════════════════════════════════════╝');
    this.log('');

    // Create and start servers
    const server = new Sales4Server(flags.port, flags['log-dir']);
    const authServer = new AuthServer(flags['auth-port']);

    this.log('');
    this.log('Servers ready! Waiting for client connections...');
    this.log('');
    this.log('WebSocket: ws://localhost:' + flags.port);
    this.log('Auth API:  http://localhost:' + flags['auth-port']);
    this.log('Press Ctrl+C to stop the servers');
    this.log('');

    // Handle graceful shutdown
    const shutdown = () => {
      this.log('');
      this.log('Received shutdown signal...');
      server.close();
      authServer.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    // Keep process alive
    await new Promise(() => {});
  }
}
