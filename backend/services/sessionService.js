const { v4: uuidv4 } = require('uuid');
const NodeCache = require('node-cache');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Session Management Service
 * Maintains chat history, robot context, user stage, and active session data
 */
class SessionService {
  constructor() {
    this.store = new NodeCache({
      stdTTL: config.session.ttl,
      checkperiod: 600,
      useClones: false,
    });
  }

  /**
   * Create a new session
   * @param {string} kitId
   * @param {string} stage - 'beginner' | 'intermediate' | 'advanced'
   * @returns {object} session
   */
  createSession(kitId, stage = 'beginner') {
    const sessionId = uuidv4();
    const session = {
      sessionId,
      kitId: kitId.toUpperCase(),
      stage,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messageCount: 0,
    };

    this.store.set(sessionId, session);
    logger.debug(`Session created: ${sessionId} for kit ${kitId}`);
    return session;
  }

  /**
   * Get an existing session
   * @param {string} sessionId
   * @returns {object|null}
   */
  getSession(sessionId) {
    const session = this.store.get(sessionId);
    if (!session) {
      logger.debug(`Session not found: ${sessionId}`);
      return null;
    }
    return session;
  }

  /**
   * Add a message to a session
   * @param {string} sessionId
   * @param {string} role - 'user' | 'assistant'
   * @param {string} content
   * @param {object} metadata - optional metadata (source, kitId, etc.)
   */
  addMessage(sessionId, role, content, metadata = {}) {
    const session = this.getSession(sessionId);
    if (!session) {
      logger.warn(`Cannot add message — session not found: ${sessionId}`);
      return null;
    }

    const message = {
      id: uuidv4(),
      role,
      content,
      timestamp: new Date().toISOString(),
      ...metadata,
    };

    session.messages.push(message);
    session.messageCount += 1;
    session.updatedAt = new Date().toISOString();

    // Keep only last 50 messages to prevent memory bloat
    if (session.messages.length > 50) {
      session.messages = session.messages.slice(-50);
    }

    this.store.set(sessionId, session);
    return message;
  }

  /**
   * Update session stage
   */
  updateStage(sessionId, stage) {
    const session = this.getSession(sessionId);
    if (!session) return false;
    session.stage = stage;
    session.updatedAt = new Date().toISOString();
    this.store.set(sessionId, session);
    return true;
  }

  /**
   * Get recent messages for AI context (last N messages)
   */
  getRecentMessages(sessionId, limit = 10) {
    const session = this.getSession(sessionId);
    if (!session) return [];
    return session.messages.slice(-limit);
  }

  /**
   * Get conversation history formatted for Gemini
   */
  getGeminiHistory(sessionId, limit = 10) {
    const messages = this.getRecentMessages(sessionId, limit);
    return messages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));
  }

  /**
   * Delete a session
   */
  deleteSession(sessionId) {
    return this.store.del(sessionId);
  }

  /**
   * Get session stats
   */
  getStats() {
    return {
      activeSessions: this.store.keys().length,
      stats: this.store.getStats(),
    };
  }
}

module.exports = new SessionService();
