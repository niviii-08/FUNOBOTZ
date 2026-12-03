const config = require('../config');
const logger = require('../utils/logger');

/**
 * Kit Detection Engine
 * Validates Kit IDs and returns robot metadata
 */
class KitDetectionService {
  constructor() {
    this.supportedKits = config.supportedKits;
  }

  /**
   * Validate a Kit ID and return kit info
   * @param {string} kitId
   * @returns {{ valid: boolean, kit?: object, error?: string }}
   */
  validateKit(kitId) {
    if (!kitId || typeof kitId !== 'string') {
      return { valid: false, error: 'Kit ID is required.' };
    }

    const normalized = kitId.trim().toUpperCase();

    if (!this.supportedKits[normalized]) {
      const supported = Object.keys(this.supportedKits).join(', ');
      return {
        valid: false,
        error: `Kit ID "${kitId}" is not recognized. Supported kits: ${supported}`,
      };
    }

    const kit = this.supportedKits[normalized];
    logger.debug(`Kit validated: ${normalized} → ${kit.name}`);

    return {
      valid: true,
      kit: {
        kitId: normalized,
        name: kit.name,
        emoji: kit.emoji,
        color: kit.color,
      },
    };
  }

  /**
   * Get all supported kits
   */
  getAllKits() {
    return Object.entries(this.supportedKits).map(([kitId, info]) => ({
      kitId,
      ...info,
    }));
  }
}

module.exports = new KitDetectionService();
