# Research: Real-time Typing Indicator and Latency Measurement

This document outlines the plan for implementing a real-time typing experience in the chat application, where users can see each other type character-by-character, and we can measure the latency of each keystroke.

## 1. Project Goals

-   **Real-time Typing:** As a user types in the message input, the message content is updated in real-time for all other participants in the chat.
-   **Ephemeral Messages:** The "in-progress" message should be visually distinct from a sent message. It should disappear if the user clears their input.
-   **Keystroke Latency Measurement:** Measure and log the end-to-end latency of each keystroke, from the sender's browser to the receiver's browser.
-   **Minimal UI/UX Disruption:** The new functionality should feel natural and not clutter the user interface.

## 2. Proposed Architecture

We will introduce new WebSocket message types to handle the real-time typing updates. The overall flow will be:

1.  **Client A (Sender):** When the user types in the `MessageInput` component, a `TYPING_UPDATE` event is sent to the WebSocket server with each keystroke. This event will contain the full current message content and a unique ID for the message being composed.
2.  **WebSocket Server:** The server receives the `TYPING_UPDATE` event and broadcasts it to all other connected clients. The server will attach its own timestamp to the message for latency calculation.
3.  **Client B (Receiver):** When a client receives a `TYPING_UPDATE` event, it will display the incoming message in a "draft" or "in-progress" state in the `MessageList`. If a draft message with the same unique ID already exists, it will be updated.
4.  **Message Finalization:** When the sender hits "Enter" to send the message, a final `MESSAGE_SEND` event is sent (this part is already implemented, but we'll need to coordinate it with the typing updates). The draft message will be replaced by the permanent message.
5.  **Message Clearing:** If the sender clears their input, a `TYPING_CLEAR` event is sent, which will cause the draft message to be removed from other clients' views.

## 3. Data Models

We will introduce a new `message.type` and a new message structure.

```typescript
// In common/message.ts

export type Message = {
  id: string;
  text: string;
  timestamp: string; // ISO 8601 format
  type: 'sent' | 'typing-update' | 'typing-clear';
  latency?: number;
  // for typing-update messages
  isDraft?: boolean;
  draftId?: string;
};
```

-   `type: 'typing-update'`: For character-by-character updates.
-   `type: 'typing-clear'`: When the user clears their input.
-   `isDraft: true`: To identify these messages for special rendering.
-   `draftId`: A unique identifier for the message being composed. This could be a UUID generated on the client when the user starts typing.

## 4. Implementation Plan

### Phase 1: Client-side (comms-app)

1.  **`useWebSocket.ts`:**
    -   Add logic to send `TYPING_UPDATE` messages.
    -   Add logic to handle incoming `TYPING_UPDATE` and `TYPING_CLEAR` messages.
2.  **`MessageInput.tsx`:**
    -   On every `onChange` event, call the new WebSocket hook function to send the `TYPING_UPDATE` message.
    -   Generate a `draftId` when the user starts typing a new message.
    -   When the input is cleared, send a `TYPING_CLEAR` message.
3.  **`MessageList.tsx`:**
    -   Render draft messages differently (e.g., with a different style or a "typing..." indicator).
    -   Update or remove draft messages based on incoming WebSocket events.
    -   Ensure that the final sent message replaces the draft message.

### Phase 2: Server-side (server)

1.  **`websocket-server.ts`:**
    -   Handle the new `TYPING_UPDATE` and `TYPING_CLEAR` message types.
    -   Broadcast these messages to all connected clients (except the sender).
    -   Add timestamps to the messages for latency measurement.
2.  **`logger.ts`:**
    -   Extend the logging functionality to record keystroke latency. We can add a new log file specifically for this or add a new column to the existing logs to differentiate message types.

### Phase 3: Latency Measurement

1.  **Timestamping:**
    -   **T1 (Sender):** `performance.now()` before sending the `TYPING_UPDATE`.
    -   **T2 (Server):** `process.hrtime.bigint()` when the server receives the message.
    -   **T3 (Server):** `process.hrtime.bigint()` before broadcasting the message.
    -   **T4 (Receiver):** `performance.now()` when the `TYPING_UPDATE` is received.
2.  **Calculation:**
    -   End-to-end latency: `T4 - T1`
    -   Server processing time: `T3 - T2`
3.  **Display:**
    -   The `LatencySparkline` component can be adapted or a new component can be created to visualize the keystroke latency in real-time.

## 5. Open Questions

-   **Performance:** How will sending a WebSocket message on every keystroke affect server and network performance? We should monitor this. For high-frequency typing, we might need to debounce or throttle the events (e.g., send updates every 50ms).
-   **UI/UX:** What is the best way to visually represent a draft message? It should be clear but not distracting. We can experiment with opacity, a different background color, or an icon.
-   **Lost Messages:** What happens if the `TYPING_CLEAR` message is lost? The draft message might remain on the screen. We can implement a timeout mechanism to clear draft messages if they haven't been updated for a certain period (e.g., 10 seconds).
