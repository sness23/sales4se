/**
 * LatencySparkline component - Shows latency trends and statistics
 */

import { useMemo } from 'react';
import type { DisplayMessage } from '../types/message';

interface LatencySparklineProps {
  messages: DisplayMessage[];
  onClear: () => void;
}

export function LatencySparkline({ messages, onClear }: LatencySparklineProps) {
  const stats = useMemo(() => {
    // Extract latency values from received messages (not self)
    // Prefer RTL-based E2E (accurate), fallback to timestamp-based E2E
    const latencies = messages
      .filter(m => !m.isSelf)
      .map(m => m.rtlBasedE2EUs || (m.e2eLatencyUs ? Math.abs(m.e2eLatencyUs) : null))
      .filter((v): v is number => v !== null)
      .slice(-100); // Keep last 100 data points

    if (latencies.length === 0) {
      return {
        mean: 0,
        median: 0,
        stdDev: 0,
        values: [],
        min: 0,
        max: 0,
      };
    }

    // Calculate mean
    const mean = latencies.reduce((sum, val) => sum + val, 0) / latencies.length;

    // Calculate median
    const sorted = [...latencies].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];

    // Calculate standard deviation
    const variance = latencies.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / latencies.length;
    const stdDev = Math.sqrt(variance);

    // Get min/max for scaling
    const min = Math.min(...latencies);
    const max = Math.max(...latencies);

    return {
      mean,
      median,
      stdDev,
      values: latencies,
      min,
      max,
    };
  }, [messages]);

  // Generate sparkline path
  const sparklinePath = useMemo(() => {
    if (stats.values.length === 0) return '';

    const width = 150;
    const height = 30;
    const padding = 2;

    const range = stats.max - stats.min || 1;
    const xStep = width / Math.max(stats.values.length - 1, 1);

    const points = stats.values.map((value, index) => {
      const x = index * xStep;
      const y = height - padding - ((value - stats.min) / range) * (height - 2 * padding);
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  }, [stats]);

  if (stats.values.length === 0) {
    return (
      <div className="latency-sparkline">
        <div className="latency-stats">
          <span className="stat-label">Waiting for messages...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="latency-sparkline">
      <div className="sparkline-graph">
        <svg width="150" height="30" viewBox="0 0 150 30">
          <path
            d={sparklinePath}
            fill="none"
            stroke="#23a55a"
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="latency-stats">
        <span className="stat-item">
          <span className="stat-label">Mean:</span>
          <span className="stat-value">{(stats.mean / 1000).toFixed(2)}ms</span>
        </span>
        <span className="stat-item">
          <span className="stat-label">Median:</span>
          <span className="stat-value">{(stats.median / 1000).toFixed(2)}ms</span>
        </span>
        <span className="stat-item">
          <span className="stat-label">Std Dev:</span>
          <span className="stat-value">{(stats.stdDev / 1000).toFixed(2)}ms</span>
        </span>
        <button
          className="clear-stats-btn"
          onClick={onClear}
          title="Clear stats (reset for new experiment)"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
