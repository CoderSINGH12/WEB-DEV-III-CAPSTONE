const express = require('express');
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createReportValidator } = require('../validators/reviewValidators');

const router = express.Router();

router.use(protect);
router.post('/', createReportValidator, validate, reportController.createReport);
router.get('/my', reportController.getMyReports);

module.exports = router;
