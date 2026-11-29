const express = require('express');
const userController = require('../controllers/userController');
const reviewController = require('../controllers/reviewController');
const { protect, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadAvatar } = require('../middleware/upload');
const { updateProfileValidator } = require('../validators/userValidators');

const router = express.Router();

router.get('/', optionalAuth, userController.getUsers);
router.get('/dashboard', protect, userController.getDashboardSummary);
router.put('/profile', protect, updateProfileValidator, validate, userController.updateProfile);
router.post('/profile/avatar', protect, uploadAvatar, userController.uploadProfileAvatar);
router.get('/:id/reviews', reviewController.getUserReviews);
router.get('/:id', optionalAuth, userController.getUserById);

module.exports = router;
