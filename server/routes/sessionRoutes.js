const express = require('express');
const sessionController = require('../controllers/sessionController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createSessionValidator, updateSessionValidator } = require('../validators/sessionValidators');

const router = express.Router();

router.use(protect);
router.post('/', createSessionValidator, validate, sessionController.createSession);
router.get('/', sessionController.getSessions);
router.get('/:id', sessionController.getSessionById);
router.put('/:id', updateSessionValidator, validate, sessionController.updateSession);
router.put('/:id/complete', sessionController.completeSession);
router.put('/:id/cancel', sessionController.cancelSession);

module.exports = router;
