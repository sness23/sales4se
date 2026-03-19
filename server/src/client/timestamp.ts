/**
 * High-precision timestamp utilities for CLI client
 * Matches the browser client's timestamp format
 */

/**
 * Get current timestamp with microsecond precision
 * Uses Date.now() for milliseconds + hrtime for sub-millisecond precision
 */
export function getTimestamp(): string {
  // Get wall clock time in milliseconds
  const now = Date.now();

  // Get high-resolution time for sub-millisecond precision
  const hrtime = process.hrtime.bigint();
  const subMillisecondUs = Number((hrtime / 1000n) % 1000n); // 0-999 microseconds

  // Build timestamp: milliseconds from Date.now() + microseconds from hrtime
  const date = new Date(now);
  const isoString = date.toISOString();

  // Extract existing milliseconds from ISO string
  const msMatch = isoString.match(/\.(\d{3})Z$/);
  const existingMs = msMatch ? msMatch[1] : '000';

  // Combine: existing milliseconds (3 digits) + sub-millisecond microseconds (3 digits)
  const combinedMicroseconds = `${existingMs}${subMillisecondUs.toString().padStart(3, '0')}`;
  const withMicroseconds = isoString.replace(/\.\d{3}Z$/, `.${combinedMicroseconds}Z`);

  return withMicroseconds;
}

/**
 * Parse ISO timestamp and return microseconds since epoch
 */
export function parseTimestamp(timestamp: string): number {
  // Extract microseconds from ISO string
  const match = timestamp.match(/\.(\d{6})Z$/);
  const microseconds = match ? Number.parseInt(match[1], 10) : 0;

  const date = new Date(timestamp);
  const milliseconds = date.getTime();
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
 * Format latency for display
 */
export function formatLatency(latencyUs: number): string {
  if (latencyUs < 1000) {
    return `${latencyUs}μs`;
  }

 if (latencyUs < 1_000_000) {
    return `${(latencyUs / 1000).toFixed(2)}ms`;
  }
 
    return `${(latencyUs / 1_000_000).toFixed(2)}s`;
  
}
