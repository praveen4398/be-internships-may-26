const RATE = Number(process.env.RATE_LIMIT_PER_MIN || 5);
const WINDOW_MS = 60_000;

// Sliding window per user
const buckets = new Map();

export function checkAndConsume(userId, nowMs = Date.now()) {
  let timestamps = buckets.get(userId) || [];

  // Remove expired timestamps
  timestamps = timestamps.filter(ts => nowMs - ts < WINDOW_MS);

  if (timestamps.length >= RATE) {
    return {
      ok: false,
      remaining: 0,
      resetMs: timestamps[0] + WINDOW_MS,
    };
  }

  timestamps.push(nowMs);
  buckets.set(userId, timestamps);

  return {
    ok: true,
    remaining: RATE - timestamps.length,
    resetMs: timestamps[0] + WINDOW_MS,
  };
}