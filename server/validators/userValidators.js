const { body } = require('express-validator');

const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters.'),
  body('location').optional().trim().isLength({ max: 100 }),
  body('education').optional().trim().isLength({ max: 150 }),
  body('experienceLevel')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert'])
    .withMessage('Invalid experience level.'),
  body('preferredMode')
    .optional()
    .isIn(['Online', 'Offline', 'Both'])
    .withMessage('Invalid preferred learning mode.'),
  body('skillsToTeach').optional().isArray().withMessage('skillsToTeach must be an array.'),
  body('skillsToLearn').optional().isArray().withMessage('skillsToLearn must be an array.'),
  body('portfolioUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL()
    .withMessage('Portfolio URL must be a valid URL.'),
  body('githubUrl')
    .optional({ values: 'falsy' })
    .trim()
    .isURL()
    .withMessage('GitHub URL must be a valid URL.'),
];

module.exports = { updateProfileValidator };
