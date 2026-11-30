const express = require('express');
const interventionController = require('../controllers/intervention.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/', interventionController.listInterventions);
router.post('/complete', interventionController.completeIntervention);

module.exports = router;
