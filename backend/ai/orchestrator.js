const faqService = require('../services/faqService');
const troubleshootingService = require('../services/troubleshootingService');
const sessionService = require('../services/sessionService');
const cacheService = require('../services/cacheService');
const intentService = require('../services/intentService');
const contextBuilder = require('../services/contextBuilder');
const geminiService = require('./geminiService');
const promptBuilder = require('./promptBuilder');
const logger = require('../utils/logger');

/**
 * AI Orchestrator — Complete Rewrite
 *
 * Full pipeline:
 * User Message
 *   → Intent Detection
 *   → Context Assembly
 *   → Cache Check
 *   → Dataset Match (FAQ / Troubleshooting)
 *   → Intent-Routed Prompt Building
 *   → Gemini AI (with full context)
 *   → Response Formatting
 *   → Session Save
 *   → Return
 */
class Orchestrator {

  async processMessage(sessionId, userMessage, kitId, stage = 'beginner') {
    const startTime = Date.now();
    logger.info(`[Orchestrator] "${userMessage}" | kit=${kitId} stage=${stage}`);

    // ── Step 1: Detect Intent ──────────────────────────────────────────────────
    const recentMessages = sessionId
      ? sessionService.getRecentMessages(sessionId, 8)
      : [];

    const intentResult = intentService.detect(userMessage, recentMessages);
    const { intent, isFollowUp: followUpFlag } = intentResult;
    const isFollowUp = followUpFlag || intent === intentService.getIntents().FOLLOWUP;
    logger.debug(`[Intent] ${intent} (followUp=${isFollowUp})`);

    // ── Step 2: Build Full Context ─────────────────────────────────────────────
    const context = contextBuilder.build(sessionId, kitId, stage, intent);

    // ── Step 3: Cache Check (skip for follow-ups — context has changed) ────────
    if (!isFollowUp) {
      const cached = cacheService.get(kitId, userMessage);
      if (cached) {
        logger.debug('[Cache] HIT');
        this._saveToSession(sessionId, userMessage, cached, { source: 'cache', intent });
        return {
          response: cached,
          source: 'cache',
          intent,
          processingTime: Date.now() - startTime,
        };
      }
    }

    // ── Step 4: Dataset Matching ───────────────────────────────────────────────
    const tsMatch = troubleshootingService.findMatch(kitId, userMessage);
    const faqMatch = faqService.findMatch(kitId, userMessage);

    // High-confidence troubleshooting match → rich formatted response
    const isEducationalOrGreeting = intent === 'educational' || intent === 'greeting' || intent === 'general';
    if (
      tsMatch.matched &&
      tsMatch.score >= 3 &&
      !isFollowUp &&
      !isEducationalOrGreeting
    ) {
      logger.debug(`[Dataset] Troubleshooting match: ${tsMatch.issue.id} score=${tsMatch.score}`);
      const response = promptBuilder.formatTroubleshootingResponse(
        tsMatch.issue,
        context.robotName,
        context.robotEmoji,
        stage
      );
      cacheService.set(kitId, userMessage, response);
      this._saveToSession(sessionId, userMessage, response, {
        source: 'troubleshooting',
        intent,
        issueId: tsMatch.issue.id,
      });
      return {
        response,
        source: 'troubleshooting',
        intent,
        issueId: tsMatch.issue.id,
        processingTime: Date.now() - startTime,
      };
    }

    // High-confidence FAQ match → rich formatted response
    if (
      faqMatch.matched &&
      faqMatch.score >= 3 &&
      !isFollowUp &&
      !isEducationalOrGreeting &&
      intent !== 'troubleshooting'
    ) {
      logger.debug(`[Dataset] FAQ match: ${faqMatch.faq.id} score=${faqMatch.score}`);
      const response = promptBuilder.formatFaqResponse(
        faqMatch.faq,
        context.robotName,
        context.robotEmoji,
        stage
      );
      cacheService.set(kitId, userMessage, response);
      this._saveToSession(sessionId, userMessage, response, {
        source: 'faq',
        intent,
        faqId: faqMatch.faq.id,
      });
      return {
        response,
        source: 'faq',
        intent,
        faqId: faqMatch.faq.id,
        processingTime: Date.now() - startTime,
      };
    }

    // ── Step 5: Gemini AI with Intent-Routed Prompt ────────────────────────────
    try {
      const systemPrompt = promptBuilder.buildSystemPrompt(kitId, stage);
      const geminiHistory = sessionService.getGeminiHistory(sessionId, 8);

      // Inject dataset partial matches into context for AI enrichment
      if (tsMatch.matched) context.datasetIssue = tsMatch.issue;

      // Route to the correct intent-specific prompt builder
      const enrichedMessage = this._buildIntentPrompt(
        intent,
        isFollowUp,
        userMessage,
        kitId,
        stage,
        context
      );

      logger.debug(`[Gemini] Calling with intent=${intent} history=${geminiHistory.length}`);

      const aiResponse = await geminiService.generateResponse(
        systemPrompt,
        geminiHistory,
        enrichedMessage
      );

      // If Gemini returned null (disabled/no key), fall through to dataset fallback
      if (!aiResponse) {
        throw new Error('Gemini returned null — no API key configured');
      }

      // Cache AI responses (but not follow-ups — they're context-specific)
      if (!isFollowUp) {
        cacheService.set(kitId, userMessage, aiResponse);
      }

      this._saveToSession(sessionId, userMessage, aiResponse, {
        source: 'ai',
        intent,
      });

      return {
        response: aiResponse,
        source: 'ai',
        intent,
        processingTime: Date.now() - startTime,
      };
    } catch (err) {
      logger.error(`[Orchestrator] AI error: ${err.message}`);

      // For follow-ups with no Gemini, use smart dataset-based follow-up response
      if (isFollowUp) {
        const followUpResponse = this._buildNoApiFollowUpResponse(
          context.robotName,
          context.robotEmoji,
          context
        );
        this._saveToSession(sessionId, userMessage, followUpResponse, {
          source: 'troubleshooting',
          intent,
        });
        return {
          response: followUpResponse,
          source: 'troubleshooting',
          intent,
          processingTime: Date.now() - startTime,
        };
      }

      // Smart fallback — use dataset if available
      if (tsMatch.matched) {
        const fallbackResponse = promptBuilder.formatTroubleshootingResponse(
          tsMatch.issue,
          context.robotName,
          context.robotEmoji,
          stage
        );
        this._saveToSession(sessionId, userMessage, fallbackResponse, {
          source: 'troubleshooting',
          intent,
        });
        return {
          response: fallbackResponse,
          source: 'troubleshooting',
          intent,
          processingTime: Date.now() - startTime,
        };
      }

      if (faqMatch.matched) {
        const fallbackResponse = promptBuilder.formatFaqResponse(
          faqMatch.faq,
          context.robotName,
          context.robotEmoji,
          stage
        );
        this._saveToSession(sessionId, userMessage, fallbackResponse, {
          source: 'faq',
          intent,
        });
        return {
          response: fallbackResponse,
          source: 'faq',
          intent,
          processingTime: Date.now() - startTime,
        };
      }

      // Last resort fallback
      const fallback = isFollowUp
        ? this._buildNoApiFollowUpResponse(context.robotName, context.robotEmoji, context)
        : intent === intentService.getIntents().GREETING
        ? this._buildGreetingFallback(context.robotName, context.robotEmoji, context)
        : this._buildFallbackResponse(context.robotName, context.robotEmoji);
      this._saveToSession(sessionId, userMessage, fallback, { source: 'fallback', intent });
      return {
        response: fallback,
        source: 'fallback',
        intent,
        processingTime: Date.now() - startTime,
      };
    }
  }

  // ── Intent Router ────────────────────────────────────────────────────────────

  _buildIntentPrompt(intent, isFollowUp, userMessage, kitId, stage, context) {
    const intents = intentService.getIntents();

    // Follow-up always gets the follow-up prompt regardless of intent
    if (isFollowUp || intent === intents.FOLLOWUP) {
      return promptBuilder.buildFollowUpPrompt(userMessage, kitId, stage, context);
    }

    switch (intent) {
      case intents.TROUBLESHOOTING:
        return promptBuilder.buildTroubleshootingPrompt(userMessage, kitId, stage, context);

      case intents.SETUP:
        return promptBuilder.buildSetupPrompt(userMessage, kitId, stage, context);

      case intents.EDUCATIONAL:
        return promptBuilder.buildEducationalPrompt(userMessage, kitId, stage, context);

      case intents.GREETING:
        return promptBuilder.buildGreetingPrompt(userMessage, kitId, stage, context);

      case intents.SAFETY:
        return promptBuilder.buildTroubleshootingPrompt(userMessage, kitId, stage, context);

      default:
        // General — enrich with robot context
        return `[Context: ${context.robotEmoji} ${context.robotName} | Stage: ${stage}]\n\nUser: ${userMessage}`;
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  _saveToSession(sessionId, userMessage, assistantResponse, metadata = {}) {
    if (!sessionId) return;
    sessionService.addMessage(sessionId, 'user', userMessage);
    sessionService.addMessage(sessionId, 'assistant', assistantResponse, metadata);
  }

  _buildFallbackResponse(robotName, robotEmoji) {
    return `${robotEmoji} **Hmm, I'm having a little trouble right now!**\n\nDon't worry though — here's what you can do:\n\n1. Try asking your question again in a different way\n2. Check the setup guide in the Funobotz app\n3. Ask a parent or teacher for help\n\n✅ I'll be back to full power soon! You've got this! 💪`;
  }

  _buildGreetingFallback(robotName, robotEmoji, context) {
    const activities = context.stageActivities || [];
    const stage = context.stage || 'beginner';
    const stageEmoji = { beginner: '🌱', intermediate: '🚀', advanced: '⚡' }[stage] || '🌱';

    let r = `${robotEmoji} **Hi there! Welcome to ${robotName}!** 👋\n\n`;
    r += `I'm your ${robotName} assistant — here to help you learn, build, and troubleshoot!\n\n`;
    r += `${stageEmoji} You're on the **${stage}** learning track. Here's what you can do:\n\n`;

    if (activities.length > 0) {
      activities.slice(0, 3).forEach((a) => { r += `- ${a}\n`; });
    } else {
      r += `- Ask me how to turn on ${robotName}\n`;
      r += `- Ask me to help fix a problem\n`;
      r += `- Ask me how to start coding\n`;
    }

    r += `\n✅ **What would you like to do today?**`;
    return r;
  }

  _buildNoApiFollowUpResponse(robotName, robotEmoji, context) {
    const issues = context.troubleshootingIssues || [];
    if (issues.length === 0) return this._buildFallbackResponse(robotName, robotEmoji);

    // Pick the most relevant issue from dataset
    const issue = issues[0];
    let r = `${robotEmoji} **Let's keep troubleshooting ${robotName}!**\n\n`;
    r += `Since the basic steps didn't work, let's try something deeper:\n\n`;

    // Give the next set of steps from a related issue
    const nextSteps = issue.steps.slice(3, 6);
    if (nextSteps.length > 0) {
      nextSteps.forEach((step, i) => {
        r += `**Step ${i + 1}:** ${step}\n`;
      });
    } else {
      r += `**Step 1:** Turn ${robotName} completely off and remove the batteries for 30 seconds\n`;
      r += `**Step 2:** Reinsert batteries and turn back on\n`;
      r += `**Step 3:** Test again from scratch\n`;
    }

    r += `\n✅ If this still doesn't help, try checking the Funobotz app's help section or contact support!`;
    return r;
  }
}

module.exports = new Orchestrator();
