const { body } = require('express-validator');

const createSkillValidator = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Skill title must be between 2 and 100 characters.'),
  body('category')
    .notEmpty()
    .withMessage('Skill category is required.'),
  body('description')
    .trim()
    .isLength({ min: 15, max: 1200 })
    .withMessage('Description must be between 15 and 1200 characters.'),
  body('experienceLevel')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert'])
    .withMessage('Invalid experience level.'),
  body('teachingMode')
    .optional()
    .isIn(['Online', 'Offline', 'Both'])
    .withMessage('Invalid teaching mode.'),
  body('desiredExchangeSkills')
    .optional()
    .isArray()
    .withMessage('Desired exchange skills must be an array.'),
];

const updateSkillValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Skill title must be between 2 and 100 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 15, max: 1200 })
    .withMessage('Description must be between 15 and 1200 characters.'),
  body('experienceLevel')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced', 'Expert']),
  body('teachingMode').optional().isIn(['Online', 'Offline', 'Both']),
];

module.exports = {
  createSkillValidator,
  updateSkillValidator,
};
