const datasetService = require('./datasetService');
const sessionService = require('./sessionService');
const stageService = require('./stageService');

/**
 * Context Builder
 * Assembles the full context object before any AI prompt is built.
 * This is the single source of truth for everything the AI needs to know.
 */
class ContextBuilder {
  /**
   * Build a complete context object for a given request
   * @param {string} sessionId
   * @param {string} kitId
   * @param {string} stage
   * @param {string} intent
   * @returns {object} context
   */
  build(sessionId, kitId, stage, intent) {
    const dataset = datasetService.getDataset(kitId);
    const robotInfo = datasetService.getRobotInfo(kitId);
    const stageInfo = stageService.getStageInfo(kitId, stage);
    const session = sessionId ? sessionService.getSession(sessionId) : null;
    const recentMessages = session ? sessionService.getRecentMessages(sessionId, 10) : [];

    // Extract previous troubleshooting steps from history
    const previousSteps = this._extractPreviousSteps(recentMessages);
    const previousIssues = this._extractPreviousIssues(recentMessages);

    return {
      // Robot identity
      kitId,
      robotName: robotInfo?.robotName || 'the robot',
      robotEmoji: robotInfo?.emoji || '🤖',
      robotDescription: robotInfo?.description || '',
      robotFeatures: robotInfo?.features || [],
      robotComponents: dataset?.components || [],
      ageRange: robotInfo?.ageRange || '6-12 years',
      difficulty: robotInfo?.difficulty || 'Beginner',

      // Learning context
      stage,
      stageLabel: stageInfo?.label || stage,
      stageTopics: stageInfo?.topics || [],
      stageActivities: stageInfo?.activities || [],

      // Dataset knowledge
      faqs: dataset?.faqs || [],
      troubleshootingIssues: dataset?.troubleshooting || [],
      setupInstructions: dataset?.setupInstructions || [],
      safetyInstructions: dataset?.safetyInstructions || [],

      // Conversation memory
      recentMessages,
      previousSteps,
      previousIssues,
      messageCount: session?.messageCount || 0,

      // Current request context
      intent,
    };
  }

  /**
   * Extract troubleshooting steps already given in this session
   */
  _extractPreviousSteps(messages) {
    const steps = [];
    for (const msg of messages) {
      if (msg.role === 'assistant' && msg.content) {
        // Extract numbered steps from previous responses
        const matches = msg.content.match(/^\d+\.\s+.+$/gm);
        if (matches) steps.push(...matches.slice(0, 3));
      }
    }
    return [...new Set(steps)].slice(0, 6);
  }

  /**
   * Extract issues mentioned in conversation
   */
  _extractPreviousIssues(messages) {
    const issues = [];
    for (const msg of messages) {
      if (msg.role === 'user' && msg.content) {
        issues.push(msg.content.trim());
      }
    }
    return issues.slice(-4); // last 4 user messages
  }
}

module.exports = new ContextBuilder();
