# GEMINI.md

## Project Overview

This project is a real-time communication framework and latency testing platform. It consists of a Node.js/TypeScript WebSocket server and a React/TypeScript client application. The primary goal is to measure and optimize end-to-end latency in a real-time messaging system.

The server, built with `ws` and `oclif`, handles WebSocket connections, message broadcasting, and latency logging. It logs detailed performance data, including end-to-end and round-trip latencies, to CSV files with microsecond precision.

The client, a React application built with Vite, provides a chat interface and a real-time latency visualization. It includes an automated testing feature to simulate a two-browser setup for accurate latency measurements.

## Building and Running

### Automated (Recommended)

The easiest way to run the project is to use the provided script:

```bash
./scripts/test-latency.sh
```

This script will:
1.  Build and start the WebSocket server.
2.  Start the React development server.
3.  Launch two separate Chrome browser instances for testing.

### Manual

You can also run the components manually:

1.  **Start the server:**
    ```bash
    cd server
    npm install
    npm run build
    node bin/run.js start
    ```

2.  **Start the client:**
    ```bash
    cd chat-app
    npm install
    npm run dev
    ```

3.  **Open two browsers:**
    Open two browser windows and navigate to `http://localhost:5173`.

## Development Conventions

*   **Monorepo Structure:** The project is organized as a monorepo with separate packages for the `server` and `chat-app`.
*   **TypeScript:** Both the server and client are written in TypeScript.
*   **Linting:** The project uses ESLint for code linting. You can run the linter with `npm run lint` in the respective packages.
*   **Testing:** The server uses Mocha and Chai for unit tests. The client uses Playwright for end-to-end latency testing.
*   **Commit Style:** (No information on commit style was found in the provided files.)
