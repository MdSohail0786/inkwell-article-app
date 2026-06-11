const Redis = require('ioredis');

let redisClient = null;

/**
 * Initialize Redis connection.
 * If Redis is unavailable, the app continues — caching is degraded gracefully.
 */
const connectRedis = () => {
  redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    retryStrategy: (times) => {
      if (times > 3) {
        console.warn('⚠️  Redis unavailable after 3 retries — caching disabled');
        return null; // Stop retrying
      }
      return Math.min(times * 200, 1000);
    },
    lazyConnect: false,
  });

  redisClient.on('connect', () => console.log('✅ Redis connected'));
  redisClient.on('error', (err) => console.warn('⚠️  Redis error:', err.message));

  return redisClient;
};

/** Get the active Redis client instance */
const getRedis = () => redisClient;

module.exports = connectRedis;
module.exports.getRedis = getRedis;
