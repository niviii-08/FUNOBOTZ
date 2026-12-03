/**
 * Intent Detection Service
 * Classifies user messages into structured intents before routing
 */
class IntentService {
  constructor() {
    this.intents = {
      TROUBLESHOOTING: 'troubleshooting',
      SETUP: 'setup',
      FAQ: 'faq',
      EDUCATIONAL: 'educational',
      SAFETY: 'safety',
      GENERAL: 'general',
      FOLLOWUP: 'followup',
      GREETING: 'greeting',
    };

    // Keyword maps per intent — ordered by specificity
    this.intentPatterns = [
      {
        intent: this.intents.TROUBLESHOOTING,
        weight: 3,
        patterns: [
          'not working', "won't work", "doesn't work", 'broken', 'problem',
          'issue', 'error', 'failed', 'not moving', 'not turning on', 'stuck',
          'not connecting', 'not responding', 'stopped', 'fell off', 'loose',
          'not following', 'not detecting', 'not stopping', 'keeps crashing',
          'still not', 'still broken', 'tried that', 'still happening',
          'motor', 'sensor', 'wheel', 'battery dead', 'no power',
        ],
      },
      {
        intent: this.intents.SETUP,
        weight: 3,
        patterns: [
          'how to set up', 'setup', 'assemble', 'assembly', 'build', 'put together',
          'install', 'connect', 'wire', 'first time', 'getting started', 'unbox',
          'step by step', 'instructions', 'guide', 'how do i start',
        ],
      },
      {
        intent: this.intents.SAFETY,
        weight: 4,
        patterns: [
          'safe', 'safety', 'dangerous', 'hurt', 'burn', 'shock', 'electric',
          'fire', 'smoke', 'sparks', 'hot', 'overheating', 'damage', 'break',
          'child safe', 'age', 'supervision',
        ],
      },
      {
        intent: this.intents.EDUCATIONAL,
        weight: 2,
        patterns: [
          'how does', 'what is', 'explain', 'learn', 'teach', 'understand',
          'why does', 'what does', 'how do robots', 'coding', 'program',
          'block code', 'algorithm', 'sensor work', 'motor work', 'what can',
          'tell me about', 'show me', 'activity', 'project', 'challenge',
        ],
      },
      {
        intent: this.intents.FOLLOWUP,
        weight: 3,
        patterns: [
          'still', 'again', 'same problem', 'tried that', 'already did',
          'what else', 'next step', 'what now', 'still not', 'didnt work',
          "didn't work", 'not fixed', 'still broken', 'still happening',
        ],
      },
      {
        intent: this.intents.GREETING,
        weight: 2,
        patterns: [
          'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'howdy',
          'whats up', "what's up", 'yo', 'greetings', 'sup',
        ],
      },
    ];
  }

  /**
   * Detect the primary intent of a user message
   * @param {string} message
   * @param {Array} conversationHistory - recent messages for context
   * @returns {{ intent: string, confidence: number, isFollowUp: boolean }}
   */
  detect(message, conversationHistory = []) {
    const normalized = message.toLowerCase().trim();
    const scores = {};

    for (const { intent, weight, patterns } of this.intentPatterns) {
      let score = 0;
      for (const pattern of patterns) {
        if (normalized.includes(pattern)) {
          score += weight;
        }
      }
      if (score > 0) scores[intent] = (scores[intent] || 0) + score;
    }

    // Detect follow-up from conversation history
    const isFollowUp = this._isFollowUp(normalized, conversationHistory);
    if (isFollowUp) {
      scores[this.intents.FOLLOWUP] = (scores[this.intents.FOLLOWUP] || 0) + 5;
      // Boost troubleshooting if previous context was troubleshooting
      const prevIntent = this._getPreviousIntent(conversationHistory);
      if (prevIntent === this.intents.TROUBLESHOOTING) {
        scores[this.intents.TROUBLESHOOTING] = (scores[this.intents.TROUBLESHOOTING] || 0) + 4;
      }
    }

    // Find highest scoring intent
    let topIntent = this.intents.GENERAL;
    let topScore = 0;
    for (const [intent, score] of Object.entries(scores)) {
      if (score > topScore) {
        topScore = score;
        topIntent = intent;
      }
    }

    // If followup score is within 2 points of top intent, prefer followup
    const followupScore = scores[this.intents.FOLLOWUP] || 0;
    if (
      followupScore > 0 &&
      topIntent !== this.intents.FOLLOWUP &&
      followupScore >= topScore - 2
    ) {
      topIntent = this.intents.FOLLOWUP;
    }

    const confidence = Math.min(topScore / 10, 1.0);

    return {
      intent: topIntent,
      confidence,
      isFollowUp,
      allScores: scores,
    };
  }

  /**
   * Check if this message is a follow-up to a previous exchange
   */
  _isFollowUp(message, history) {
    if (history.length < 2) return false;

    const followUpSignals = [
      'still', 'again', 'tried', 'already', 'same', 'not fixed',
      'what else', 'what now', 'next', 'more', 'another',
    ];

    // Very short messages after a conversation are likely follow-ups
    if (message.split(' ').length <= 4 && history.length >= 2) return true;

    return followUpSignals.some((s) => message.includes(s));
  }

  /**
   * Get the intent of the most recent assistant message from history
   */
  _getPreviousIntent(history) {
    for (let i = history.length - 1; i >= 0; i--) {
      const msg = history[i];
      if (msg.role === 'assistant' && msg.intent) return msg.intent;
    }
    return null;
  }

  getIntents() {
    return this.intents;
  }
}

module.exports = new IntentService();
