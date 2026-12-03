const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');

/**
 * Dataset Retrieval Engine
 * Loads and caches robot-specific JSON datasets
 */
class DatasetService {
  constructor() {
    this.datasetDir = path.join(__dirname, '../datasets');
    this.cache = new Map();
  }

  /**
   * Load dataset for a given Kit ID
   * @param {string} kitId
   * @returns {object|null}
   */
  getDataset(kitId) {
    const normalized = kitId.toUpperCase();

    // Return from memory cache if available
    if (this.cache.has(normalized)) {
      return this.cache.get(normalized);
    }

    const filePath = path.join(this.datasetDir, `${normalized}.json`);

    if (!fs.existsSync(filePath)) {
      logger.warn(`Dataset not found for kit: ${normalized}`);
      return null;
    }

    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const dataset = JSON.parse(raw);
      this.cache.set(normalized, dataset);
      logger.debug(`Dataset loaded for kit: ${normalized}`);
      return dataset;
    } catch (err) {
      logger.error(`Failed to load dataset for ${normalized}: ${err.message}`);
      return null;
    }
  }

  /**
   * Get a specific section of a dataset
   * @param {string} kitId
   * @param {string} section - e.g. 'faqs', 'troubleshooting', 'learningStages'
   */
  getSection(kitId, section) {
    const dataset = this.getDataset(kitId);
    if (!dataset) return null;
    return dataset[section] || null;
  }

  /**
   * Get robot metadata (name, emoji, description)
   */
  getRobotInfo(kitId) {
    const dataset = this.getDataset(kitId);
    if (!dataset) return null;
    return {
      kitId: dataset.kitId,
      robotName: dataset.robotName,
      emoji: dataset.emoji,
      tagline: dataset.tagline,
      description: dataset.description,
      color: dataset.color,
      ageRange: dataset.ageRange,
      difficulty: dataset.difficulty,
      features: dataset.features,
    };
  }

  /**
   * Clear the in-memory cache (useful for hot-reloading datasets)
   */
  clearCache() {
    this.cache.clear();
    logger.info('Dataset cache cleared');
  }
}

module.exports = new DatasetService();
