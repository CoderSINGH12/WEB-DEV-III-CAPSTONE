const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

router.use(protect, restrictTo('admin'));
router.get('/dashboard', adminController.getDashboard);
router.get('/analytics', adminController.getAnalytics);
router.get('/users', adminController.getUsers);
router.put('/users/:id/status', adminController.updateUserStatus);
router.post('/users/:id/credits', adminController.adjustUserCredits);
router.get('/skills', adminController.getSkills);
router.put('/skills/:id', adminController.moderateSkill);
router.get('/exchanges', adminController.getExchanges);
router.get('/reports', adminController.getReports);
router.put('/reports/:id', adminController.updateReport);
router.get('/reviews', adminController.getReviews);
router.put('/reviews/:id', adminController.moderateReview);

module.exports = router;
