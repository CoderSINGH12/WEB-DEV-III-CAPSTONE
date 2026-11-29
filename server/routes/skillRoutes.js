const express = require('express');
const skillController = require('../controllers/skillController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createSkillValidator, updateSkillValidator } = require('../validators/skillValidators');

const router = express.Router();

router.get('/', skillController.getSkills);
router.get('/my', protect, skillController.getMySkills);
router.post('/', protect, createSkillValidator, validate, skillController.createSkill);
router.get('/:id', skillController.getSkillById);
router.put('/:id', protect, updateSkillValidator, validate, skillController.updateSkill);
router.delete('/:id', protect, skillController.deleteSkill);

module.exports = router;
