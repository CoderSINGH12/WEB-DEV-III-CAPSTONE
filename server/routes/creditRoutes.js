const express = require('express');
const creditController = require('../controllers/creditController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/balance', creditController.getBalance);
router.get('/history', creditController.getHistory);

module.exports = router;
