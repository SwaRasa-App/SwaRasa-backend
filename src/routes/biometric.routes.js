const express = require('express');
const biometricController = require('../controllers/biometric.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/latest', biometricController.getLatest);
router.get('/history', biometricController.getHistory);
router.post('/sync', biometricController.syncBiometric);
router.post('/calibrate', biometricController.calibrateBaseline);

module.exports = router;
