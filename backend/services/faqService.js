const datasetService = require('./datasetService');
const logger = require('../utils/logger');

/**
 * FAQ Matching Engine
 * Keyword-based FAQ matching — no AI required for common questions
 */
class FaqService {
  /**
   * Find the best FAQ match for a user query
   * @param {string} kitId
   * @param {string} query
   * @returns {{ matched: boolean, faq?: object, score?: number }}
   */
  findMatch(kitId, query) {
    const faqs = datasetService.getSection(kitId, 'faqs');
    if (!faqs || faqs.length === 0) {
      return { matched: false };
    }

    const normalizedQuery = query.toLowerCase().trim();
    const queryWords = this._tokenize(normalizedQuery);

    let bestMatch = null;
    let bestScore = 0;

    for (const faq of faqs) {
      const score = this._scoreMatch(queryWords, faq.keywords, normalizedQuery);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = faq;
      }
    }

    // Threshold: require at least 1 keyword match
    if (bestScore >= 1) {
      logger.debug(`FAQ matched for "${query}" with score ${bestScore}: ${bestMatch.id}`);
      return {
        matched: true,
        faq: bestMatch,
        score: bestScore,
        source: 'faq',
      };
    }

    return { matched: false };
  }

  /**
   * Score a query against FAQ keywords
   */
  _scoreMatch(queryWords, keywords, fullQuery) {
    let score = 0;

    for (const keyword of keywords) {
      const kw = keyword.toLowerCase();
      // Exact phrase match in full query (higher weight)
      if (fullQuery.includes(kw)) {
        score += 2;
      } else {
        // Word-level match
        const kwWords = this._tokenize(kw);
        const matchCount = kwWords.filter((w) => queryWords.includes(w)).length;
        score += matchCount;
      }
    }

    return score;
  }

  /**
   * Tokenize a string into words, removing common stop words
   */
  _tokenize(text) {
    const stopWords = new Set([
      'the', 'a', 'an', 'is', 'it', 'my', 'i', 'do', 'how', 'what',
      'why', 'when', 'where', 'can', 'to', 'of', 'and', 'or', 'not',
      'in', 'on', 'at', 'for', 'with', 'are', 'was', 'be', 'has',
    ]);

    return text
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 1 && !stopWords.has(w));
  }

  /**
   * Get all FAQs for a kit
   */
  getAllFaqs(kitId) {
    return datasetService.getSection(kitId, 'faqs') || [];
  }
}

module.exports = new FaqService();
