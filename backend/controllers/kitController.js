const kitDetectionService = require('../services/kitDetectionService');
const datasetService = require('../services/datasetService');
const logger = require('../utils/logger');

/**
 * Kit Controller
 * Handles kit validation and dataset retrieval
 */

const validateKit = (req, res) => {
  const { kitId } = req.body;
  const result = kitDetectionService.validateKit(kitId);

  if (!result.valid) {
    return res.status(400).json({
      success: false,
      error: { message: result.error, code: 'INVALID_KIT_ID' },
    });
  }

  logger.info(`Kit validated: ${result.kit.kitId}`);
  res.json({ success: true, kit: result.kit });
};

const getAllKits = (req, res) => {
  const kits = kitDetectionService.getAllKits();
  res.json({ success: true, kits });
};

const getDataset = (req, res) => {
  const { kitId } = req.params;
  const validation = kitDetectionService.validateKit(kitId);

  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: { message: validation.error, code: 'INVALID_KIT_ID' },
    });
  }

  const dataset = datasetService.getDataset(kitId);
  if (!dataset) {
    return res.status(404).json({
      success: false,
      error: { message: `Dataset not found for kit: ${kitId}`, code: 'DATASET_NOT_FOUND' },
    });
  }

  res.json({ success: true, dataset });
};

const getRobotInfo = (req, res) => {
  const { kitId } = req.params;
  const info = datasetService.getRobotInfo(kitId);

  if (!info) {
    return res.status(404).json({
      success: false,
      error: { message: `Robot info not found for kit: ${kitId}`, code: 'NOT_FOUND' },
    });
  }

  res.json({ success: true, robot: info });
};

module.exports = { validateKit, getAllKits, getDataset, getRobotInfo };
