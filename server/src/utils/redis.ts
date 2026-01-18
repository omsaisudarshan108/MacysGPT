// Redis client for caching and rate limiting

import Redis from 'ioredis';
import { config } from '../config/index.js';

let redisClient: Redis | null = null;

export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(config.redis.url, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      lazyConnect: true,
    });

    redisClient.on('error', (err) => {
      console.error('Redis connection error:', err);
    });

    redisClient.on('connect', () => {
      console.log('Redis connected');
    });
  }

  return redisClient;
}

export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}

// Session cache helpers
export async function cacheSession(
  sessionId: string,
  cartId: string,
  ttlSeconds: number = 86400
): Promise<void> {
  const redis = getRedisClient();
  await redis.setex(`session:${sessionId}`, ttlSeconds, cartId);
}

export async function getSessionCart(sessionId: string): Promise<string | null> {
  const redis = getRedisClient();
  return redis.get(`session:${sessionId}`);
}

export async function invalidateSession(sessionId: string): Promise<void> {
  const redis = getRedisClient();
  await redis.del(`session:${sessionId}`);
}
