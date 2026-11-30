const express = require('express');
const journalController = require('../controllers/journal.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/', journalController.listJournals);
router.post('/', journalController.createJournal);

module.exports = router;
