/**
 * High-precision timestamp utilities for microsecond latency measurement
 */

/**
 * Get current timestamp with microsecond precision
 * Uses performance.now() for high precision timing
 */
export function getTimestamp(): string {
  // Get high-precision timestamp (milliseconds with microsecond precision)
  const performanceNow = performance.now();
  const performanceOrigin = performance.timeOrigin;

  // Calculate total time in milliseconds
  const totalMs = performanceOrigin + performanceNow;

  // Split into seconds and microseconds
  const seconds = Math.floor(totalMs / 1000);
  const microseconds = Math.round((totalMs % 1000) * 1000);

  // Create Date from seconds
  const date = new Date(seconds * 1000);

  // Format as ISO 8601 with microsecond precision
  const isoString = date.toISOString();
  const withMicroseconds = isoString.replace(
    /\.\d{3}Z$/,
    `.${microseconds.toString().padStart(6, '0')}Z`
  );

  return withMicroseconds;
}

/**
 * Parse ISO timestamp and return microseconds since epoch
 */
export function parseTimestamp(timestamp: string): number {
  // Extract microseconds from ISO string
  const match = timestamp.match(/\.(\d{6})Z$/);
  const microseconds = match ? parseInt(match[1], 10) : 0;

  const date = new Date(timestamp);
  const milliseconds = date.getTime();
  // date.getTime() already includes milliseconds, so only add sub-millisecond precision
  const totalMicroseconds = milliseconds * 1000 + (microseconds % 1000);

  return totalMicroseconds;
}

/**
 * Calculate latency in microseconds between two timestamps
 */
export function calculateLatencyUs(startTimestamp: string, endTimestamp: string): number {
  const startUs = parseTimestamp(startTimestamp);
  const endUs = parseTimestamp(endTimestamp);
  return endUs - startUs;
}

/**
 * Format timestamp for display (HH:MM:SS.ffffff)
 */
export function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');

  // Extract microseconds
  const match = timestamp.match(/\.(\d{6})Z$/);
  const microseconds = match ? match[1] : '000000';

  return `${hours}:${minutes}:${seconds}.${microseconds}`;
}
