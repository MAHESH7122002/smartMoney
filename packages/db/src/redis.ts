import Redis, { RedisOptions } from 'ioredis';

/**
 * Redis client singleton.
 */
let redisClient: Redis | null = null;

/**
 * Redis connection configuration.
 */
interface RedisConfig {
  url: string;
  options?: RedisOptions;
}

/**
 * Connect to Redis.
 * Creates a singleton Redis client instance.
 * 
 * @param config - Redis configuration
 * @returns Redis client instance
 */
export function connectRedis(config: RedisConfig): Redis {
  if (redisClient) {
    console.log('✅ Using existing Redis connection');
    return redisClient;
  }

  const { url, options = {} } = config;

  const defaultOptions: RedisOptions = {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times: number) {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    ...options,
  };

  redisClient = new Redis(url, defaultOptions);

  // Event handlers
  redisClient.on('connect', () => {
    console.log('✅ Redis connected');
  });

  redisClient.on('ready', () => {
    console.log('✅ Redis ready');
  });

  redisClient.on('error', (error) => {
    console.error('❌ Redis error:', error);
  });

  redisClient.on('close', () => {
    console.warn('⚠️ Redis connection closed');
  });

  redisClient.on('reconnecting', () => {
    console.log('🔄 Redis reconnecting...');
  });

  return redisClient;
}

/**
 * Get Redis client instance.
 * Throws error if not connected.
 */
export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error('Redis client not initialized. Call connectRedis() first.');
  }
  return redisClient;
}

/**
 * Disconnect from Redis.
 */
export async function disconnectRedis(): Promise<void> {
  if (!redisClient) {
    console.log('ℹ️ Redis not connected, nothing to disconnect');
    return;
  }

  try {
    await redisClient.quit();
    redisClient = null;
    console.log('✅ Redis disconnected successfully');
  } catch (error) {
    console.error('❌ Error disconnecting from Redis:', error);
    throw error;
  }
}

/**
 * Typed Redis helpers.
 */
export const redis = {
  /**
   * Get value from Redis and parse as JSON.
   */
  async get<T>(key: string): Promise<T | null> {
    const client = getRedisClient();
    const value = await client.get(key);
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return value as unknown as T;
    }
  },

  /**
   * Set value in Redis with optional TTL.
   */
  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const client = getRedisClient();
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    
    if (ttlSeconds) {
      await client.setex(key, ttlSeconds, serialized);
    } else {
      await client.set(key, serialized);
    }
  },

  /**
   * Delete key from Redis.
   */
  async del(key: string): Promise<void> {
    const client = getRedisClient();
    await client.del(key);
  },

  /**
   * Check if key exists in Redis.
   */
  async exists(key: string): Promise<boolean> {
    const client = getRedisClient();
    const result = await client.exists(key);
    return result === 1;
  },

  /**
   * Set expiration on existing key.
   */
  async expire(key: string, ttlSeconds: number): Promise<void> {
    const client = getRedisClient();
    await client.expire(key, ttlSeconds);
  },

  /**
   * Get TTL of key.
   */
  async ttl(key: string): Promise<number> {
    const client = getRedisClient();
    return await client.ttl(key);
  },

  /**
   * Increment numeric value.
   */
  async incr(key: string): Promise<number> {
    const client = getRedisClient();
    return await client.incr(key);
  },

  /**
   * Decrement numeric value.
   */
  async decr(key: string): Promise<number> {
    const client = getRedisClient();
    return await client.decr(key);
  },

  /**
   * Get multiple keys at once.
   */
  async mget<T>(keys: string[]): Promise<Array<T | null>> {
    const client = getRedisClient();
    const values = await client.mget(...keys);
    return values.map((value) => {
      if (!value) return null;
      try {
        return JSON.parse(value) as T;
      } catch {
        return value as unknown as T;
      }
    });
  },

  /**
   * Set multiple keys at once.
   */
  async mset(entries: Record<string, unknown>): Promise<void> {
    const client = getRedisClient();
    const args: string[] = [];
    
    for (const [key, value] of Object.entries(entries)) {
      args.push(key);
      args.push(typeof value === 'string' ? value : JSON.stringify(value));
    }
    
    await client.mset(...args);
  },

  /**
   * Get all keys matching pattern.
   */
  async keys(pattern: string): Promise<string[]> {
    const client = getRedisClient();
    return await client.keys(pattern);
  },

  /**
   * Flush all keys (use with caution!).
   */
  async flushall(): Promise<void> {
    const client = getRedisClient();
    await client.flushall();
  },
};
