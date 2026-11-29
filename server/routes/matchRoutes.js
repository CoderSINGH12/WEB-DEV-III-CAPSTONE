const express = require('express');
const matchController = require('../controllers/matchController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', matchController.getMatches);
router.get('/:userId', matchController.getMatchWithUser);

module.exports = router;
