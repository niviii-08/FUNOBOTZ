const express = require('express');
const router = express.Router();
const kitController = require('../controllers/kitController');
const { validateKitId, validateKitIdParam } = require('../middleware/validator');

// GET /api/kit — list all supported kits
router.get('/', kitController.getAllKits);

// POST /api/validate-kit — validate a kit ID
router.post('/validate', validateKitId, kitController.validateKit);

// GET /api/kit/dataset/:kitId — get full dataset
router.get('/dataset/:kitId', validateKitIdParam, kitController.getDataset);

// GET /api/kit/info/:kitId — get robot info only
router.get('/info/:kitId', validateKitIdParam, kitController.getRobotInfo);

module.exports = router;
