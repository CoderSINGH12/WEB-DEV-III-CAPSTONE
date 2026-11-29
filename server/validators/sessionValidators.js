const { body } = require('express-validator');

const createSessionValidator = [
  body('exchangeRequestId')
    .isMongoId()
    .withMessage('Valid exchange request ID is required.'),
  body('teacherId')
    .isMongoId()
    .withMessage('Valid teacher ID is required.'),
  body('skillTitle')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Skill title is required.'),
  body('scheduledDate')
    .isISO8601()
    .withMessage('Valid ISO date/time is required.'),
  body('durationMinutes')
    .optional()
    .isIn([30, 45, 60, 90, 120])
    .withMessage('Duration must be 30, 45, 60, 90, or 120 minutes.'),
  body('mode')
    .optional()
    .isIn(['Online', 'Offline'])
    .withMessage('Mode must be Online or Offline.'),
  body('exchangeType')
    .optional()
    .isIn(['Mutual', 'Credit'])
    .withMessage('Exchange type must be Mutual or Credit.'),
  body('meetingDetails')
    .optional()
    .trim()
    .isLength({ max: 400 }),
];

const updateSessionValidator = [
  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Valid ISO date/time is required.'),
  body('durationMinutes')
    .optional()
    .isIn([30, 45, 60, 90, 120]),
  body('mode').optional().isIn(['Online', 'Offline']),
  body('meetingDetails').optional().trim().isLength({ max: 400 }),
];

module.exports = {
  createSessionValidator,
  updateSessionValidator,
};
