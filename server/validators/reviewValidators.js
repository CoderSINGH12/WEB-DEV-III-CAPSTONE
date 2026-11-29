const { body } = require('express-validator');

const createReviewValidator = [
  body('sessionId')
    .isMongoId()
    .withMessage('Valid completed session ID is required.'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
  body('comment')
    .trim()
    .isLength({ min: 5, max: 800 })
    .withMessage('Review comment must be between 5 and 800 characters.'),
];

const createReportValidator = [
  body('targetType')
    .isIn(['User', 'Skill', 'Review'])
    .withMessage('Target type must be User, Skill, or Review.'),
  body('targetId')
    .isMongoId()
    .withMessage('Valid target ID is required.'),
  body('reason')
    .isIn([
      'Spam or misleading',
      'Harassment or inappropriate behavior',
      'Fake skill listing',
      'No-show or bad faith exchange',
      'Inappropriate review',
      'Other',
    ])
    .withMessage('Invalid report reason.'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 800 })
    .withMessage('Report description must be between 10 and 800 characters.'),
];

module.exports = {
  createReviewValidator,
  createReportValidator,
};
