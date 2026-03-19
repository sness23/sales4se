/**
 * High-precision timestamp utilities for microsecond latency measurement
 */

// Node.js specific high-resolution time
declare const process: any;

/**
 * Get current timestamp in nanoseconds (BigInt)
 * Uses performance.now() in browser, process.hrtime.bigint() in Node.js
 */
export function getHrTimestamp(): bigint {
  if (typeof performance !== 'undefined' && performance.now) {
    // Browser environment
    return BigInt(Math.round(performance.now() * 1_000_000)); // Convert ms to ns
  } else if (typeof process !== 'undefined' && process.hrtime && process.hrtime.bigint) {
    // Node.js environment
    return process.hrtime.bigint();
  } else {
    // Fallback for environments without high-res timers
    return BigInt(Date.now() * 1_000_000); // Milliseconds to nanoseconds
  }
}

/**
 * Calculate latency in microseconds between two high-resolution timestamps
 */
export function calculateLatencyUs(startNs: bigint, endNs: bigint): number {
  return Number((endNs - startNs) / 1000n);
}

/**
 * Convert nanoseconds (BigInt) to a human-readable ISO 8601 string with microsecond precision
 */
export function formatNsToIso(nanoseconds: bigint): string {
  const totalMilliseconds = Number(nanoseconds / 1_000_000n);
  const remainderNanoseconds = nanoseconds % 1_000_000n;

  const date = new Date(totalMilliseconds);
  const isoString = date.toISOString();

  // Replace milliseconds with microseconds
  const microseconds = String(remainderNanoseconds / 1000n).padStart(6, '0');
  return isoString.replace(/\.\d{3}Z$/, `.${microseconds}Z`);
}

/**
 * Parse ISO 8601 string with microsecond precision to nanoseconds (BigInt)
 */
export function parseIsoToNs(isoString: string): bigint {
  const match = isoString.match(/\.(\d{6})Z$/);
  const microseconds = match ? BigInt(parseInt(match[1], 10)) : 0n;

  const date = new Date(isoString);
  const milliseconds = BigInt(date.getTime());

  return milliseconds * 1_000_000n + microseconds * 1000n;
}
