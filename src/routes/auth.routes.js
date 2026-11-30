const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticateToken, authController.getProfile);
router.get('/google', authenticateToken, authController.getGoogleAuthUrl);
router.get('/google/callback', authController.googleAuthCallback);

module.exports = router;
