const orchestrator = require('../ai/orchestrator');
const sessionService = require('../services/sessionService');
const kitDetectionService = require('../services/kitDetectionService');
const intentService = require('../services/intentService');
const stageService = require('../services/stageService');
const logger = require('../utils/logger');

/**
 * Chat Controller
 * Handles all chat message processing and returns enriched responses
 */
const sendMessage = async (req, res) => {
  const { message, kitId, sessionId, stage = 'beginner' } = req.body;

  // Validate kit
  const kitValidation = kitDetectionService.validateKit(kitId);
  if (!kitValidation.valid) {
    return res.status(400).json({
      success: false,
      error: { message: kitValidation.error, code: 'INVALID_KIT_ID' },
    });
  }

  // Validate or create session
  let activeSessionId = sessionId;
  let session = sessionId ? sessionService.getSession(sessionId) : null;

  if (!session) {
    session = sessionService.createSession(kitId, stage);
    activeSessionId = session.sessionId;
    logger.info(`New session created: ${activeSessionId}`);
  }

  // Pre-detect intent so frontend can show processing status
  const recentMessages = sessionService.getRecentMessages(activeSessionId, 6);
  const intentResult = intentService.detect(message, recentMessages);

  try {
    const result = await orchestrator.processMessage(
      activeSessionId,
      message,
      kitId,
      session.stage || stage
    );

    // Check for stage progression suggestion
    const updatedSession = sessionService.getSession(activeSessionId);
    const stageSuggestion = stageService.suggestStageProgression(
      updatedSession?.stage || stage,
      updatedSession?.messageCount || 0
    );

    logger.info(
      `[Chat] kit=${kitId} stage=${stage} intent=${result.intent} source=${result.source} time=${result.processingTime}ms`
    );

    res.json({
      success: true,
      sessionId: activeSessionId,
      response: result.response,
      source: result.source,
      intent: result.intent || intentResult.intent,
      processingTime: result.processingTime,
      ...(stageSuggestion.suggest && { stageSuggestion }),
    });
  } catch (err) {
    logger.error(`Chat controller error: ${err.message}`);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to process your message. Please try again.',
        code: 'CHAT_ERROR',
      },
    });
  }
};

module.exports = { sendMessage };

/**
 * Vision Chat Controller
 * Handles image + text messages via Gemini Vision
 */
const sendVisionMessage = async (req, res) => {
  const { kitId, userText, imageBase64, imageMimeType, messages = [] } = req.body;

  if (!imageBase64 || !kitId) {
    return res.status(400).json({ success: false, error: { message: 'kitId and imageBase64 are required', code: 'MISSING_FIELDS' } });
  }

  const kitValidation = kitDetectionService.validateKit(kitId);
  if (!kitValidation.valid) {
    return res.status(400).json({ success: false, error: { message: kitValidation.error, code: 'INVALID_KIT_ID' } });
  }

  try {
    const geminiService = require('../ai/geminiService');
    let response;

    if (geminiService.enabled && geminiService.generateVisionResponse) {
      response = await geminiService.generateVisionResponse(
        kitId,
        userText || 'What do you see in my robot build? Does it look correct?',
        imageBase64,
        imageMimeType || 'image/jpeg',
        messages
      );
    } else {
      // Fallback if vision not supported
      response = `Great photo! 📷 I can see you're working hard on your ${kitId} build! Make sure all parts are in the right positions and connections are tight. What specifically would you like me to check? 🔍`;
    }

    res.json({ success: true, reply: response, source: 'vision' });
  } catch (err) {
    logger.error(`Vision controller error: ${err.message}`);
    res.status(500).json({ success: false, error: { message: 'Vision analysis failed.', code: 'VISION_ERROR' } });
  }
};

module.exports = { sendMessage, sendVisionMessage };
