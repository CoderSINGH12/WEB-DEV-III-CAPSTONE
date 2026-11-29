const express = require('express');
const requestController = require('../controllers/requestController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createRequestValidator } = require('../validators/requestValidators');

const router = express.Router();

router.use(protect);
router.post('/', createRequestValidator, validate, requestController.createRequest);
router.get('/incoming', requestController.getIncomingRequests);
router.get('/outgoing', requestController.getOutgoingRequests);
router.get('/:id', requestController.getRequestById);
router.put('/:id/accept', requestController.acceptRequest);
router.put('/:id/reject', requestController.rejectRequest);
router.put('/:id/cancel', requestController.cancelRequest);

module.exports = router;
