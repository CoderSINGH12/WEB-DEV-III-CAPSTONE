const express = require('express');
const statsController = require('../controllers/statsController');

const router = express.Router();

router.get('/public', statsController.getPublicLandingData);

module.exports = router;
