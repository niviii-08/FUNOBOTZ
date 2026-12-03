const sessionService = require('../services/sessionService');
const kitDetectionService = require('../services/kitDetectionService');
const logger = require('../utils/logger');

const startSession = (req, res) => {
  const { kitId, stage = 'beginner' } = req.body;

  const kitValidation = kitDetectionService.validateKit(kitId);
  if (!kitValidation.valid) {
    return res.status(400).json({
      success: false,
      error: { message: kitValidation.error, code: 'INVALID_KIT_ID' },
    });
  }

  const session = sessionService.createSession(kitId, stage);
  logger.info(`Session started: ${session.sessionId} for kit ${kitId}`);

  res.status(201).json({
    success: true,
    session: {
      sessionId: session.sessionId,
      kitId: session.kitId,
      stage: session.stage,
      createdAt: session.createdAt,
    },
  });
};

const getSession = (req, res) => {
  const { id } = req.params;
  const session = sessionService.getSession(id);

  if (!session) {
    return res.status(404).json({
      success: false,
      error: { message: 'Session not found or expired', code: 'SESSION_NOT_FOUND' },
    });
  }

  res.json({ success: true, session });
};

const updateStage = (req, res) => {
  const { id } = req.params;
  const { stage } = req.body;

  const validStages = ['beginner', 'intermediate', 'advanced'];
  if (!validStages.includes(stage)) {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid stage. Must be beginner, intermediate, or advanced', code: 'INVALID_STAGE' },
    });
  }

  const updated = sessionService.updateStage(id, stage);
  if (!updated) {
    return res.status(404).json({
      success: false,
      error: { message: 'Session not found', code: 'SESSION_NOT_FOUND' },
    });
  }

  res.json({ success: true, message: `Stage updated to ${stage}` });
};

const deleteSession = (req, res) => {
  const { id } = req.params;
  sessionService.deleteSession(id);
  res.json({ success: true, message: 'Session deleted' });
};

module.exports = { startSession, getSession, updateStage, deleteSession };
