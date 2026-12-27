import type { KVNamespaceLike } from './types';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

interface StoredWindow {
  timestamps: number[];
}

const memoryStore = new Map<string, StoredWindow>();

export function resetMemoryRateLimitStore(): void {
  memoryStore.clear();
}

/**
 * Sliding-window per-IP rate limiter.
 * Uses Cloudflare KV when bound, with an isolate-local Map fallback.
 */
export async function checkIpRateLimit(
  ip: string,
  options: {
    maxRequests: number;
    windowSeconds: number;
    kv?: KVNamespaceLike;
    nowMs?: number;
  },
): Promise<RateLimitResult> {
  const nowMs = options.nowMs ?? Date.now();
  const windowMs = options.windowSeconds * 1000;
  const cutoff = nowMs - windowMs;
  const key = `ratelimit:${ip}`;

  let timestamps: number[] = [];

  if (options.kv) {
    const raw = await options.kv.get(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as StoredWindow;
        if (Array.isArray(parsed.timestamps)) {
          timestamps = parsed.timestamps.filter(
            (t) => typeof t === 'number' && t > cutoff,
          );
        }
      } catch {
        timestamps = [];
      }
    }
  } else {
    const entry = memoryStore.get(key);
    if (entry) {
      timestamps = entry.timestamps.filter((t) => t > cutoff);
    }
  }

  if (timestamps.length >= options.maxRequests) {
    const oldest = timestamps[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - nowMs) / 1000),
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  timestamps.push(nowMs);
  const payload: StoredWindow = { timestamps };

  if (options.kv) {
    await options.kv.put(key, JSON.stringify(payload), {
      expirationTtl: Math.max(60, options.windowSeconds),
    });
  } else {
    memoryStore.set(key, payload);
  }

  return {
    allowed: true,
    remaining: Math.max(0, options.maxRequests - timestamps.length),
    retryAfterSeconds: 0,
  };
}
