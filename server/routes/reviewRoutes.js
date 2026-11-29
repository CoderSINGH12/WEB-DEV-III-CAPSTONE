const express = require('express');
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createReviewValidator } = require('../validators/reviewValidators');

const router = express.Router();

router.post('/', protect, createReviewValidator, validate, reviewController.createReview);
router.get('/my', protect, reviewController.getMyReviews);
router.get('/:userId', reviewController.getUserReviews);

module.exports = router;
