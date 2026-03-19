#!/usr/bin/env node
/**
 * comms-user-cli - TUI chat client with real-time typing
 * Like unix "talk" but for modern websocket chat
 */
import blessed from 'blessed';
import { v4 as uuidv4 } from 'uuid';
import WebSocket from 'ws';
import { calculateLatencyUs, getTimestamp } from './timestamp.js';
const WS_URL = process.env.WS_URL || 'ws://localhost:10000';
const RTL_INTERVAL_MS = 5000;
class CommsUserCLI {
    screen;
    messageBox;
    inputBox;
    ws = null;
    clientId = null;
    userName;
    messages = [];
    drafts = new Map();
    latestRtlUs = null;
    pendingEchos = new Map();
    rtlInterval = null;
    constructor(userName) {
        this.userName = userName;
        // Create blessed screen
        this.screen = blessed.screen({
            smartCSR: true,
            title: `comms - ${userName}`,
        });
        // Create message display area (scrollable)
        this.messageBox = blessed.box({
            top: 0,
            left: 0,
            width: '100%',
            height: '100%-3',
            content: '',
            tags: true,
            scrollable: true,
            alwaysScroll: true,
            scrollbar: {
                ch: ' ',
                track: {
                    bg: 'grey',
                },
                style: {
                    inverse: true,
                },
            },
            style: {
                fg: 'white',
                bg: 'black',
            },
        });
        // Create input box (fixed at bottom)
        this.inputBox = blessed.textbox({
            bottom: 0,
            left: 0,
            width: '100%',
            height: 3,
            inputOnFocus: true,
            style: {
                fg: 'white',
                bg: 'blue',
            },
            border: {
                type: 'line',
            },
        });
        this.screen.append(this.messageBox);
        this.screen.append(this.inputBox);
        // Quit on Escape, q, or Ctrl-C
        this.screen.key(['escape', 'q', 'C-c'], () => {
            return this.quit();
        });
        // Focus input by default
        this.inputBox.focus();
        this.screen.render();
    }
    /**
     * Connect to WebSocket server
     */
    async connect() {
        return new Promise((resolve, reject) => {
            this.addSystemMessage(`Connecting to ${WS_URL}...`);
            this.ws = new WebSocket(WS_URL);
            this.ws.on('open', () => {
                this.addSystemMessage('✓ Connected');
                // Start RTL measurement
                this.rtlInterval = setInterval(() => this.sendEcho(), RTL_INTERVAL_MS);
                resolve();
            });
            this.ws.on('message', (data) => {
                this.handleMessage(data);
            });
            this.ws.on('error', (error) => {
                this.addSystemMessage(`✗ Error: ${error.message}`);
                reject(error);
            });
            this.ws.on('close', () => {
                this.addSystemMessage('✗ Disconnected');
                if (this.rtlInterval) {
                    clearInterval(this.rtlInterval);
                }
            });
        });
    }
    /**
     * Send echo message for RTL measurement
     */
    sendEcho() {
        if (!this.ws || !this.clientId || this.ws.readyState !== WebSocket.OPEN) {
            return;
        }
        const timestamp = getTimestamp();
        const message = {
            id: uuidv4(),
            type: 'echo',
            clientId: this.clientId,
            timestamp,
            originalTimestamp: timestamp,
        };
        this.pendingEchos.set(message.id, timestamp);
        this.ws.send(JSON.stringify(message));
    }
    /**
     * Handle incoming message
     */
    handleMessage(data) {
        try {
            const message = JSON.parse(data.toString());
            switch (message.type) {
                case 'assigned':
                    this.handleAssigned(message);
                    break;
                case 'chat':
                    this.handleChat(message);
                    break;
                case 'typing':
                    this.handleTyping(message);
                    break;
                case 'echo':
                    this.handleEcho(message);
                    break;
            }
        }
        catch (error) {
            this.addSystemMessage(`Parse error: ${error}`);
        }
    }
    /**
     * Handle assigned message
     */
    handleAssigned(message) {
        this.clientId = message.clientId;
        this.addSystemMessage(`Assigned ID: ${this.clientId}`);
        this.addSystemMessage(`Logged in as: ${this.userName}`);
        this.addSystemMessage('Type your message and press Enter to send');
        this.addSystemMessage('Press ESC or Ctrl-C to quit');
    }
    /**
     * Handle chat message
     */
    handleChat(message) {
        // Skip our own messages (already added locally)
        if (message.clientId === this.clientId) {
            return;
        }
        // Remove draft from this user
        this.drafts.delete(message.clientId);
        const displayMessage = {
            id: message.id,
            clientId: message.clientId,
            userName: message.userName,
            content: message.content,
            timestamp: message.timestamp,
            isSelf: false,
        };
        this.messages.push(displayMessage);
        this.render();
    }
    /**
     * Handle typing message (real-time keystroke visibility)
     */
    handleTyping(message) {
        // Skip our own typing
        if (message.clientId === this.clientId) {
            return;
        }
        if (message.content.length === 0) {
            // Empty content = user cleared input
            this.drafts.delete(message.clientId);
        }
        else {
            // Update or add draft
            const draftMessage = {
                id: `draft-${message.clientId}`,
                clientId: message.clientId,
                userName: message.userName,
                content: message.content,
                timestamp: message.timestamp,
                isSelf: false,
                isDraft: true,
            };
            this.drafts.set(message.clientId, draftMessage);
        }
        this.render();
    }
    /**
     * Handle echo message (RTL measurement)
     */
    handleEcho(message) {
        const originalTimestamp = this.pendingEchos.get(message.id);
        if (originalTimestamp) {
            const receivedAt = getTimestamp();
            this.latestRtlUs = calculateLatencyUs(originalTimestamp, receivedAt);
            this.pendingEchos.delete(message.id);
            // RTL runs silently in background
        }
    }
    /**
     * Send chat message
     */
    sendMessage(content) {
        if (!this.ws || !this.clientId || this.ws.readyState !== WebSocket.OPEN) {
            this.addSystemMessage('Not connected!');
            return;
        }
        if (content.trim().length === 0) {
            return;
        }
        const timestamp = getTimestamp();
        const message = {
            id: uuidv4(),
            type: 'chat',
            clientId: this.clientId,
            userName: this.userName,
            content: content.trim(),
            timestamp,
            senderRtlUs: this.latestRtlUs || undefined,
        };
        this.ws.send(JSON.stringify(message));
        // Add to our local messages immediately
        const displayMessage = {
            id: message.id,
            clientId: this.clientId,
            userName: this.userName,
            content: message.content,
            timestamp,
            isSelf: true,
        };
        this.messages.push(displayMessage);
        this.render();
    }
    /**
     * Send typing update (on every keystroke!)
     */
    sendTyping(content) {
        if (!this.ws || !this.clientId || this.ws.readyState !== WebSocket.OPEN) {
            return;
        }
        const message = {
            id: uuidv4(),
            type: 'typing',
            clientId: this.clientId,
            userName: this.userName,
            content,
            timestamp: getTimestamp(),
            senderRtlUs: this.latestRtlUs || undefined,
        };
        this.ws.send(JSON.stringify(message));
    }
    /**
     * Setup input handling
     */
    setupInput() {
        // Send message on submit (Enter key)
        this.inputBox.on('submit', (value) => {
            this.sendMessage(value);
            this.inputBox.clearValue();
            // Send empty typing update to clear draft on other clients
            this.sendTyping('');
            // Re-focus input box so it's ready for next message
            this.inputBox.focus();
            this.screen.render();
        });
        // Send typing updates on every keystroke (but not Enter)
        this.inputBox.on('keypress', (_ch, key) => {
            // Skip Enter key - submit handler will take care of it
            if (key && key.name === 'enter') {
                return;
            }
            // Small delay to let the input box update
            setImmediate(() => {
                const currentValue = this.inputBox.getValue();
                this.sendTyping(currentValue);
            });
        });
    }
    /**
     * Add system message
     */
    addSystemMessage(text) {
        const msg = {
            id: uuidv4(),
            clientId: 'system',
            content: text,
            timestamp: getTimestamp(),
            isSelf: false,
        };
        this.messages.push(msg);
        this.render();
    }
    /**
     * Render messages to screen
     */
    render() {
        const lines = [];
        // Render finalized messages
        for (const msg of this.messages) {
            if (msg.clientId === 'system') {
                lines.push(`{grey-fg}${msg.content}{/grey-fg}`);
            }
            else {
                const userName = msg.userName || msg.clientId;
                const prefix = msg.isSelf ? '{green-fg}You{/green-fg}' : `{cyan-fg}${userName}{/cyan-fg}`;
                lines.push(`${prefix}: ${msg.content}`);
            }
        }
        // Render typing drafts
        for (const draft of this.drafts.values()) {
            const userName = draft.userName || draft.clientId;
            lines.push(`{yellow-fg}${userName} is typing: ${draft.content}_{/yellow-fg}`);
        }
        this.messageBox.setContent(lines.join('\n'));
        this.messageBox.setScrollPerc(100); // Auto-scroll to bottom
        this.screen.render();
    }
    /**
     * Start the TUI
     */
    async start() {
        this.setupInput();
        await this.connect();
    }
    /**
     * Quit
     */
    quit() {
        if (this.rtlInterval) {
            clearInterval(this.rtlInterval);
        }
        if (this.ws) {
            this.ws.close();
        }
        process.exit(0);
    }
}
// Main entry point
async function main() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        console.log('Usage: comms-user-cli [username]');
        console.log('');
        console.log('Options:');
        console.log('  --help, -h    Show this help message');
        console.log('');
        console.log('Environment:');
        console.log('  WS_URL        WebSocket server URL (default: ws://localhost:10000)');
        console.log('');
        console.log('Example:');
        console.log('  comms-user-cli Alice');
        console.log('  WS_URL=ws://localhost:10000 comms-user-cli Bob');
        process.exit(0);
    }
    const userName = args[0] || 'User';
    const cli = new CommsUserCLI(userName);
    await cli.start();
}
main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map