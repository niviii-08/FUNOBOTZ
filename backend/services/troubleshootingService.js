const datasetService = require('./datasetService');
const logger = require('../utils/logger');

/**
 * Troubleshooting Engine
 * Handles battery, sensor, motor, Bluetooth, and assembly issues
 */
class TroubleshootingService {
  /**
   * Find the best troubleshooting match for a user query
   * @param {string} kitId
   * @param {string} query
   * @returns {{ matched: boolean, issue?: object, score?: number }}
   */
  findMatch(kitId, query) {
    const issues = datasetService.getSection(kitId, 'troubleshooting');
    if (!issues || issues.length === 0) {
      return { matched: false };
    }

    const normalizedQuery = query.toLowerCase().trim();
    const queryWords = this._tokenize(normalizedQuery);

    let bestMatch = null;
    let bestScore = 0;

    for (const issue of issues) {
      const score = this._scoreMatch(queryWords, issue.keywords, normalizedQuery);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = issue;
      }
    }

    if (bestScore >= 1) {
      logger.debug(`Troubleshooting matched for "${query}" with score ${bestScore}: ${bestMatch.id}`);
      return {
        matched: true,
        issue: bestMatch,
        score: bestScore,
        source: 'troubleshooting',
      };
    }

    return { matched: false };
  }

  /**
   * Format a troubleshooting response for the user
   */
  formatResponse(issue) {
    const severityEmoji = {
      low: '🟢',
      medium: '🟡',
      high: '🔴',
      critical: '🚨',
    };

    const emoji = severityEmoji[issue.severity] || '🔧';

    let response = `${emoji} **${issue.problem}**\n\n`;
    response += `**What's happening:** ${issue.cause}\n\n`;
    response += `**Here's how to fix it:**\n`;

    issue.steps.forEach((step, index) => {
      response += `${index + 1}. ${step}\n`;
    });

    if (issue.safetyNote) {
      response += `\n⚠️ **Safety Note:** ${issue.safetyNote}`;
    }

    return response;
  }

  /**
   * Get all troubleshooting issues for a kit
   */
  getAllIssues(kitId) {
    return datasetService.getSection(kitId, 'troubleshooting') || [];
  }

  /**
   * Get issues by category
   */
  getByCategory(kitId, category) {
    const issues = this.getAllIssues(kitId);
    return issues.filter((i) => i.category === category);
  }

  _scoreMatch(queryWords, keywords, fullQuery) {
    let score = 0;
    for (const keyword of keywords) {
      const kw = keyword.toLowerCase();
      if (fullQuery.includes(kw)) {
        score += 2;
      } else {
        const kwWords = this._tokenize(kw);
        const matchCount = kwWords.filter((w) => queryWords.includes(w)).length;
        score += matchCount;
      }
    }
    return score;
  }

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
}

module.exports = new TroubleshootingService();
