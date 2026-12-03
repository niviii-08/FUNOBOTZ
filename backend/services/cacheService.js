const NodeCache = require('node-cache');
const crypto = require('crypto');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Cache Layer
 * Reduces Gemini API calls by caching repeated questions
 */
class CacheService {
  constructor() {
    this.store = new NodeCache({
      stdTTL: config.cache.ttl,
      checkperiod: config.cache.checkPeriod,
      useClones: false,
    });

    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Generate a cache key from kitId + query
   */
  generateKey(kitId, query) {
    const normalized = `${kitId.toUpperCase()}:${query.toLowerCase().trim()}`;
    return crypto.createHash('md5').update(normalized).digest('hex');
  }

  /**
   * Get a cached response
   * @param {string} kitId
   * @param {string} query
   * @returns {string|null}
   */
  get(kitId, query) {
    const key = this.generateKey(kitId, query);
    const cached = this.store.get(key);

    if (cached) {
      this.hits++;
      logger.debug(`Cache HIT for key: ${key}`);
      return cached;
    }

    this.misses++;
    logger.debug(`Cache MISS for key: ${key}`);
    return null;
  }

  /**
   * Store a response in cache
   * @param {string} kitId
   * @param {string} query
   * @param {string} response
   * @param {number} ttl - optional custom TTL in seconds
   */
  set(kitId, query, response, ttl = null) {
    const key = this.generateKey(kitId, query);
    if (ttl) {
      this.store.set(key, response, ttl);
    } else {
      this.store.set(key, response);
    }
    logger.debug(`Cache SET for key: ${key}`);
  }

  /**
   * Store by raw key
   */
  setByKey(key, value, ttl = null) {
    if (ttl) {
      this.store.set(key, value, ttl);
    } else {
      this.store.set(key, value);
    }
  }

  /**
   * Get by raw key
   */
  getByKey(key) {
    return this.store.get(key) || null;
  }

  /**
   * Invalidate a specific cache entry
   */
  invalidate(kitId, query) {
    const key = this.generateKey(kitId, query);
    this.store.del(key);
  }

  /**
   * Clear all cache
   */
  flush() {
    this.store.flushAll();
    logger.info('Cache flushed');
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      hits: this.hits,
      misses: this.misses,
      hitRate: this.hits + this.misses > 0
        ? ((this.hits / (this.hits + this.misses)) * 100).toFixed(1) + '%'
        : '0%',
      keys: this.store.keys().length,
      nodeStats: this.store.getStats(),
    };
  }
}

module.exports = new CacheService();
