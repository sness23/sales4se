/**
 * Timestamp utilities with microsecond precision
 */

/**
 * Get current timestamp with microsecond precision
 * Format: 2025-10-31T03:49:51.494698Z
 */
export function getTimestamp(): string {
  const now = Date.now();
  const seconds = Math.floor(now / 1000);
  const microseconds = (now % 1000) * 1000;

  const date = new Date(seconds * 1000);
  const isoBase = date.toISOString();

  // Replace milliseconds with microseconds
  const parts = isoBase.split('.');
  const microStr = microseconds.toString().padStart(6, '0');

  return `${parts[0]}.${microStr}Z`;
}

/**
 * Calculate latency in microseconds between two timestamps
 */
export function calculateLatencyUs(t1: string, t2: string): number {
  const d1 = new Date(t1).getTime();
  const d2 = new Date(t2).getTime();

  return (d2 - d1) * 1000; // Convert ms to μs
}
