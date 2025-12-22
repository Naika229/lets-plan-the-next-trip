/**
 * Cache Service
 * 
 * Provides a caching layer for frequently accessed data.
 * Currently uses in-memory Map, designed to be swapped with Redis
 * or another distributed cache for horizontal scaling.
 * 
 * =============================================================================
 * DISTRIBUTED CACHE INTEGRATION
 * =============================================================================
 * 
 * For production deployments with multiple app instances, replace this
 * in-memory cache with Redis or another distributed cache.
 * 
 * REDIS INTEGRATION:
 * 
 * ```typescript
 * import Redis from 'ioredis';
 * 
 * const redis = new Redis({
 *   host: process.env.REDIS_HOST || 'localhost',
 *   port: parseInt(process.env.REDIS_PORT || '6379'),
 *   password: process.env.REDIS_PASSWORD,
 *   // For Redis Cluster:
 *   // cluster: [{ host: 'node1', port: 6379 }, { host: 'node2', port: 6379 }],
 * });
 * 
 * export async function getCachedValue(key: string): Promise<any> {
 *   const value = await redis.get(key);
 *   return value ? JSON.parse(value) : null;
 * }
 * 
 * export async function setCachedValue(key: string, value: any, ttlSeconds: number): Promise<void> {
 *   await redis.setex(key, ttlSeconds, JSON.stringify(value));
 * }
 * 
 * export async function deleteCachedValue(key: string): Promise<void> {
 *   await redis.del(key);
 * }
 * ```
 * 
 * MEMCACHED INTEGRATION:
 * 
 * ```typescript
 * import Memcached from 'memcached';
 * 
 * const memcached = new Memcached(process.env.MEMCACHED_SERVERS || 'localhost:11211');
 * 
 * export function getCachedValue(key: string): Promise<any> {
 *   return new Promise((resolve) => {
 *     memcached.get(key, (err, data) => {
 *       resolve(err ? null : data);
 *     });
 *   });
 * }
 * ```
 * 
 * CACHE STRATEGIES:
 * 
 * 1. Cache-Aside (Lazy Loading):
 *    - Check cache first, load from DB if miss, then cache
 *    - Good for read-heavy workloads
 *    - Used in this implementation
 * 
 * 2. Write-Through:
 *    - Write to cache and DB simultaneously
 *    - Ensures cache consistency
 *    - Higher write latency
 * 
 * 3. Write-Behind (Write-Back):
 *    - Write to cache, async write to DB
 *    - Lower write latency
 *    - Risk of data loss on cache failure
 * 
 * CACHE KEY CONVENTIONS:
 * - partner:{id} - Partner data by ID
 * - subdomain:{name} - Partner ID by subdomain
 * - domain:{name} - Partner ID by custom domain
 * - session:{token} - Session data
 * - analytics:{partnerId}:{date} - Daily analytics
 * 
 * =============================================================================
 */

interface CacheEntry {
  value: any;
  expiresAt: number;
}

// In-memory cache storage
const cache: Map<string, CacheEntry> = new Map();

// Cleanup interval (run every 60 seconds)
const CLEANUP_INTERVAL = 60 * 1000;

/**
 * Get a value from cache
 * 
 * @param key - Cache key
 * @returns Cached value or null if not found or expired
 */
export function getCachedValue(key: string): any | null {
  // ==========================================================================
  // REDIS INTEGRATION POINT
  // ==========================================================================
  // Replace with:
  // const value = await redis.get(key);
  // return value ? JSON.parse(value) : null;
  // ==========================================================================
  
  const entry = cache.get(key);
  
  if (!entry) {
    return null;
  }
  
  // Check if expired
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  
  return entry.value;
}

/**
 * Set a value in cache with TTL
 * 
 * @param key - Cache key
 * @param value - Value to cache
 * @param ttlSeconds - Time to live in seconds (default: 300 = 5 minutes)
 */
export function setCachedValue(key: string, value: any, ttlSeconds: number = 300): void {
  // ==========================================================================
  // REDIS INTEGRATION POINT
  // ==========================================================================
  // Replace with:
  // await redis.setex(key, ttlSeconds, JSON.stringify(value));
  // ==========================================================================
  
  cache.set(key, {
    value,
    expiresAt: Date.now() + (ttlSeconds * 1000),
  });
}

/**
 * Delete a value from cache
 * 
 * @param key - Cache key
 */
export function deleteCachedValue(key: string): void {
  // ==========================================================================
  // REDIS INTEGRATION POINT
  // ==========================================================================
  // Replace with:
  // await redis.del(key);
  // ==========================================================================
  
  cache.delete(key);
}

/**
 * Delete multiple values by pattern
 * 
 * @param pattern - Key pattern (prefix match)
 */
export function deleteCachedByPattern(pattern: string): void {
  // ==========================================================================
  // REDIS INTEGRATION POINT
  // ==========================================================================
  // Redis supports SCAN with pattern matching:
  // const keys = await redis.keys(pattern + '*');
  // if (keys.length > 0) await redis.del(...keys);
  // ==========================================================================
  
  const keys = Array.from(cache.keys());
  for (const key of keys) {
    if (key.startsWith(pattern)) {
      cache.delete(key);
    }
  }
}

/**
 * Clear all cached values
 */
export function clearCache(): void {
  // ==========================================================================
  // REDIS INTEGRATION POINT
  // ==========================================================================
  // Replace with:
  // await redis.flushdb();
  // ==========================================================================
  
  cache.clear();
}

/**
 * Get cache statistics
 * 
 * @returns Cache stats
 */
export function getCacheStats(): {
  size: number;
  keys: string[];
  memoryUsage: string;
} {
  // ==========================================================================
  // REDIS INTEGRATION POINT
  // ==========================================================================
  // Replace with:
  // const info = await redis.info('memory');
  // const dbsize = await redis.dbsize();
  // ==========================================================================
  
  const allKeys = Array.from(cache.keys());
  const allEntries = Array.from(cache.entries());
  
  return {
    size: cache.size,
    keys: allKeys,
    memoryUsage: `${Math.round(JSON.stringify(allEntries).length / 1024)} KB (estimated)`,
  };
}

/**
 * Cleanup expired entries
 */
function cleanupExpired(): void {
  const now = Date.now();
  
  for (const [key, entry] of cache.entries()) {
    if (now > entry.expiresAt) {
      cache.delete(key);
    }
  }
}

// Start cleanup interval
setInterval(cleanupExpired, CLEANUP_INTERVAL);

// =============================================================================
// CACHE INTERFACE FOR SWAPPABLE BACKENDS
// =============================================================================

/**
 * Cache Interface
 * 
 * Implement this interface for different cache backends.
 * This allows easy swapping between in-memory, Redis, Memcached, etc.
 */
export interface ICacheService {
  get(key: string): Promise<any | null>;
  set(key: string, value: any, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
  deleteByPattern(pattern: string): Promise<void>;
  clear(): Promise<void>;
  getStats(): Promise<{ size: number; memoryUsage: string }>;
}

/**
 * Create a cache service instance
 * 
 * Factory function to create cache service based on configuration.
 * 
 * @param config - Cache configuration
 * @returns Cache service instance
 */
export function createCacheService(config: {
  type: "memory" | "redis" | "memcached";
  host?: string;
  port?: number;
  password?: string;
}): ICacheService {
  // ==========================================================================
  // CACHE BACKEND SELECTION
  // ==========================================================================
  // Uncomment and configure based on your cache backend:
  //
  // if (config.type === 'redis') {
  //   const redis = new Redis({ host: config.host, port: config.port, password: config.password });
  //   return {
  //     get: async (key) => { const v = await redis.get(key); return v ? JSON.parse(v) : null; },
  //     set: async (key, value, ttl = 300) => { await redis.setex(key, ttl, JSON.stringify(value)); },
  //     delete: async (key) => { await redis.del(key); },
  //     deleteByPattern: async (pattern) => { const keys = await redis.keys(pattern + '*'); if (keys.length) await redis.del(...keys); },
  //     clear: async () => { await redis.flushdb(); },
  //     getStats: async () => ({ size: await redis.dbsize(), memoryUsage: 'N/A' }),
  //   };
  // }
  // ==========================================================================
  
  // Default: in-memory cache
  return {
    get: async (key) => getCachedValue(key),
    set: async (key, value, ttl) => setCachedValue(key, value, ttl),
    delete: async (key) => deleteCachedValue(key),
    deleteByPattern: async (pattern) => deleteCachedByPattern(pattern),
    clear: async () => clearCache(),
    getStats: async () => getCacheStats(),
  };
}

export default {
  getCachedValue,
  setCachedValue,
  deleteCachedValue,
  deleteCachedByPattern,
  clearCache,
  getCacheStats,
  createCacheService,
};
