const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Gemini AI Service
 * Handles all communication with Google Gemini 2.5 Flash API
 * Backend-only — API key never exposed to frontend
 */
class GeminiService {
  constructor() {
    if (!config.gemini.apiKey) {
      logger.warn('GEMINI_API_KEY not set — AI responses will use fallback mode');
      this.enabled = false;
      return;
    }

    this.client = new GoogleGenerativeAI(config.gemini.apiKey);
    this.model = config.gemini.model;
    this.enabled = true;
    logger.info(`Gemini service initialized with model: ${this.model}`);
  }

  /**
   * Generate a response with full conversation history
   * @param {string} systemPrompt
   * @param {Array} history - [{role: 'user'|'model', parts: [{text}]}]
   * @param {string} userMessage
   * @returns {Promise<string>}
   */
  async generateResponse(systemPrompt, history = [], userMessage) {
    if (!this.enabled) {
      return this._fallbackResponse(userMessage);
    }

    const attempt = async () => {
      const model = this.client.getGenerativeModel({
        model: this.model,
        systemInstruction: systemPrompt,
        generationConfig: {
          temperature: 0.7,
          topP: 0.9,
          topK: 40,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
        ],
      });

      const chat = model.startChat({ history });
      const result = await chat.sendMessage(userMessage);
      const response = result.response;

      if (!response || !response.text) {
        throw new Error('Empty response from Gemini');
      }

      return response.text();
    };

    // Retry logic
    for (let attempt_num = 1; attempt_num <= config.gemini.maxRetries; attempt_num++) {
      try {
        const response = await Promise.race([
          attempt(),
          this._timeout(config.gemini.timeoutMs),
        ]);
        logger.debug(`Gemini response generated (attempt ${attempt_num})`);
        return response;
      } catch (err) {
        logger.warn(`Gemini attempt ${attempt_num} failed: ${err.message}`);

        if (attempt_num === config.gemini.maxRetries) {
          logger.error(`Gemini failed after ${config.gemini.maxRetries} attempts`);
          return this._fallbackResponse(userMessage);
        }

        // Exponential backoff
        await this._sleep(1000 * attempt_num);
      }
    }
  }

  /**
   * Simple single-turn generation (no history)
   */
  async generateSimple(prompt) {
    if (!this.enabled) {
      return this._fallbackResponse(prompt);
    }

    try {
      const model = this.client.getGenerativeModel({ model: this.model });
      const result = await Promise.race([
        model.generateContent(prompt),
        this._timeout(config.gemini.timeoutMs),
      ]);
      return result.response.text();
    } catch (err) {
      logger.error(`Gemini simple generation failed: ${err.message}`);
      return this._fallbackResponse(prompt);
    }
  }

  /**
   * Fallback response when Gemini is unavailable
   * Returns null so the orchestrator can use dataset fallback instead
   */
  _fallbackResponse(query) {
    return null;
  }

  _timeout(ms) {
    return new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Gemini timeout after ${ms}ms`)), ms)
    );
  }

  _sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  isEnabled() {
    return this.enabled;
  }
}

module.exports = new GeminiService();
