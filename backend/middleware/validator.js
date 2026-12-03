const { body, param, validationResult } = require('express-validator');

/**
 * Validation middleware helpers
 */

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      },
    });
  }
  next();
};

const validateKitId = [
  body('kitId')
    .trim()
    .notEmpty().withMessage('Kit ID is required')
    .isLength({ min: 5, max: 10 }).withMessage('Kit ID must be 5-10 characters')
    .matches(/^[A-Za-z0-9]+$/).withMessage('Kit ID must be alphanumeric'),
  handleValidationErrors,
];

const validateChat = [
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required')
    .isLength({ min: 1, max: 1000 }).withMessage('Message must be 1-1000 characters'),
  body('kitId')
    .trim()
    .notEmpty().withMessage('Kit ID is required')
    .matches(/^[A-Za-z0-9]+$/).withMessage('Invalid Kit ID format'),
  body('sessionId')
    .optional()
    .isUUID().withMessage('Session ID must be a valid UUID'),
  body('stage')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced']).withMessage('Stage must be beginner, intermediate, or advanced'),
  handleValidationErrors,
];

const validateSessionStart = [
  body('kitId')
    .trim()
    .notEmpty().withMessage('Kit ID is required')
    .matches(/^[A-Za-z0-9]+$/).withMessage('Invalid Kit ID format'),
  body('stage')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid stage'),
  handleValidationErrors,
];

const validateKitIdParam = [
  param('kitId')
    .trim()
    .notEmpty().withMessage('Kit ID is required')
    .matches(/^[A-Za-z0-9]+$/).withMessage('Invalid Kit ID format'),
  handleValidationErrors,
];

module.exports = {
  validateKitId,
  validateChat,
  validateSessionStart,
  validateKitIdParam,
  handleValidationErrors,
};
