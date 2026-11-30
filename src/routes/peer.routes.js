const express = require('express');
const peerController = require('../controllers/peer.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateToken);
router.post('/match', peerController.matchPeer);
router.get('/sessions/:id/messages', peerController.getMessages);
router.post('/sessions/:id/messages', peerController.sendMessage);

module.exports = router;
