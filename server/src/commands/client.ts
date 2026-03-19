/**
 * Client command - run a CLI WebSocket client for testing
 */

import {Command, Flags} from '@oclif/core';

import {CliClient} from '../client/cli-client.js';

export default class Client extends Command {
  static description = 'Run a CLI WebSocket client for latency testing';
static examples = [
    '<%= config.bin %> <%= command.id %> --interactive',
    '<%= config.bin %> <%= command.id %> --name Alice --interactive',
    '<%= config.bin %> <%= command.id %> --automated --message "Hello World" --count 100 --interval 1000',
    '<%= config.bin %> <%= command.id %> -a -m "Test message" -c 50 -i 500',
  ];
static flags = {
    automated: Flags.boolean({
      char: 'a',
      description: 'Run in automated mode',
      exclusive: ['interactive'],
    }),
    count: Flags.integer({
      char: 'c',
      default: 10,
      description: 'Number of messages to send (automated mode)',
    }),
    interactive: Flags.boolean({
      char: 'I',
      description: 'Run in interactive mode',
      exclusive: ['automated'],
    }),
    interval: Flags.integer({
      char: 'i',
      default: 1000,
      description: 'Interval between messages in ms (automated mode)',
    }),
    message: Flags.string({
      char: 'm',
      default: 'Mr. Watson, come here, I want to see you!',
      description: 'Message to send (automated mode)',
    }),
    name: Flags.string({
      char: 'n',
      default: 'CLI-Client',
      description: 'Client name for display',
    }),
    url: Flags.string({
      char: 'u',
      default: 'ws://localhost:10000',
      description: 'WebSocket server URL',
    }),
  };

  async run(): Promise<void> {
    const {flags} = await this.parse(Client);

    // Default to interactive if neither specified
    const isInteractive = flags.interactive || !flags.automated;

    const client = new CliClient(flags.url, flags.name);

    try {
      await (isInteractive ? client.runInteractive() : client.runAutomated(flags.message, flags.interval, flags.count));
    } catch (error) {
      this.error(`Client error: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
