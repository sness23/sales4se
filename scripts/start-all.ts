#!/usr/bin/env npx tsx
/**
 * Start All Services for sales4
 * Launches WebSocket server and comms-app
 */

import { spawn } from 'child_process';
import path from 'path';

const services = [
  {
    name: 'WebSocket Server',
    command: 'npm',
    args: ['run', 'build', '&&', 'node', 'bin/run.js', 'start'],
    cwd: path.join(process.cwd(), 'server'),
    color: '\x1b[36m', // Cyan
    port: 3000
  },
  {
    name: 'Comms App',
    command: 'npm',
    args: ['run', 'dev'],
    cwd: path.join(process.cwd(), 'comms-app'),
    color: '\x1b[32m', // Green
    port: 10001
  }
];

const reset = '\x1b[0m';
const bold = '\x1b[1m';

console.log(`${bold}🚀 Starting sales4 Services...${reset}\n`);

const processes: any[] = [];

services.forEach((service) => {
  console.log(`${service.color}▶ Starting ${service.name}...${reset}`);

  const proc = spawn(service.command, service.args, {
    cwd: service.cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: true
  });

  processes.push({ name: service.name, proc, color: service.color });

  // Prefix output with service name
  proc.stdout?.on('data', (data) => {
    const lines = data.toString().split('\n').filter((line: string) => line.trim());
    lines.forEach((line: string) => {
      console.log(`${service.color}[${service.name}]${reset} ${line}`);
    });
  });

  proc.stderr?.on('data', (data) => {
    const lines = data.toString().split('\n').filter((line: string) => line.trim());
    lines.forEach((line: string) => {
      console.log(`${service.color}[${service.name}]${reset} ${line}`);
    });
  });

  proc.on('error', (error) => {
    console.error(`${service.color}[${service.name}] ERROR:${reset}`, error);
  });

  proc.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.log(`${service.color}[${service.name}] Exited with code ${code}${reset}`);
    }
  });
});

// Wait a bit then print summary
setTimeout(() => {
  console.log(`\n${bold}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${reset}`);
  console.log(`${bold}✨ All services started!${reset}\n`);

  console.log(`${bold}URLs:${reset}`);
  services.forEach((service) => {
    if (service.port) {
      console.log(`  ${service.color}●${reset} ${service.name}: ${bold}http://localhost:${service.port}${reset}`);
    }
  });

  console.log(`\n${bold}WebSocket:${reset}`);
  console.log(`  • ws://localhost:3000`);

  console.log(`\n${bold}Press Ctrl+C to stop all services${reset}`);
  console.log(`${bold}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${reset}\n`);
}, 3000);

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log(`\n\n${bold}🛑 Stopping all services...${reset}\n`);

  processes.forEach(({ name, proc, color }) => {
    console.log(`${color}■ Stopping ${name}...${reset}`);
    proc.kill('SIGTERM');
  });

  // Give processes time to clean up
  setTimeout(() => {
    processes.forEach(({ proc }) => {
      if (!proc.killed) {
        proc.kill('SIGKILL');
      }
    });

    console.log(`\n${bold}✅ All services stopped${reset}\n`);
    process.exit(0);
  }, 1000);
});

// Keep the script running
process.stdin.resume();
