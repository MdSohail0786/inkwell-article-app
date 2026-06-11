const { getRedis } = require('../config/redis');

const SUMMARY_TTL = 60 * 60 * 24 * 7; // Cache summaries for 7 days

/**
 * Build the Redis key for an article summary.
 * Format: summary:{articleId}
 */
const summaryKey = (articleId) => `summary:${articleId}`;

/**
 * Retrieve a cached summary from Redis.
 * Returns null if not cached or if Redis is unavailable.
 */
const getCachedSummary = async (articleId) => {
  const client = getRedis();
  if (!client) return null;

  try {
    return await client.get(summaryKey(articleId));
  } catch (err) {
    console.warn('⚠️  Redis get error:', err.message);
    return null;
  }
};

/**
 * Store a summary in Redis with TTL.
 */
const cacheSummary = async (articleId, summary) => {
  const client = getRedis();
  if (!client) return;

  try {
    await client.setex(summaryKey(articleId), SUMMARY_TTL, summary);
  } catch (err) {
    console.warn('⚠️  Redis set error:', err.message);
  }
};

/**
 * Invalidate (delete) a cached summary.
 * Called when article content is updated.
 */
const invalidateSummaryCache = async (articleId) => {
  const client = getRedis();
  if (!client) return;

  try {
    await client.del(summaryKey(articleId));
  } catch (err) {
    console.warn('⚠️  Redis del error:', err.message);
  }
};

module.exports = { getCachedSummary, cacheSummary, invalidateSummaryCache };
