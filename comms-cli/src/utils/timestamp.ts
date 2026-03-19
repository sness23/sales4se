/**
 * Timestamp utilities for comms-cli
 */

/**
 * Get high-precision timestamp in ISO format with microseconds
 */
export function getTimestamp(): string {
  const hrtime = process.hrtime.bigint();
  const now = Date.now();
  const microseconds = Number((hrtime / 1000n) % 1_000_000n);

  const date = new Date(now);
  const isoBase = date.toISOString();

  // Replace milliseconds with microseconds
  const withMicroseconds = isoBase.replace(/\.\d{3}Z$/, `.${microseconds.toString().padStart(6, '0')}Z`);

  return withMicroseconds;
}

/**
 * Calculate latency in microseconds between two timestamps
 */
export function calculateLatencyUs(sentAt: string, receivedAt: string): number {
  const sentDate = new Date(sentAt);
  const receivedDate = new Date(receivedAt);

  // Get microseconds from the timestamps
  const sentMicros = parseInt(sentAt.match(/\.(\d{6})Z$/)?.[1] || '0');
  const receivedMicros = parseInt(receivedAt.match(/\.(\d{6})Z$/)?.[1] || '0');

  // Calculate difference in milliseconds and convert to microseconds
  const msDiff = receivedDate.getTime() - sentDate.getTime();
  const usDiff = msDiff * 1000;

  // Add the microseconds difference
  const microDiff = receivedMicros - sentMicros;

  return usDiff + microDiff;
}
