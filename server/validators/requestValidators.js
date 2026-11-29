const { body } = require('express-validator');

const createRequestValidator = [
  body('receiverId')
    .isMongoId()
    .withMessage('Valid receiver user ID is required.'),
  body('requestedSkillTitle')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Requested skill title is required.'),
  body('offeredSkillTitle')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Offered skill title is required.'),
  body('requestedSkillId').optional({ values: 'falsy' }).isMongoId(),
  body('offeredSkillId').optional({ values: 'falsy' }).isMongoId(),
  body('message')
    .optional()
    .trim()
    .isLength({ max: 600 })
    .withMessage('Message cannot exceed 600 characters.'),
];

module.exports = { createRequestValidator };
