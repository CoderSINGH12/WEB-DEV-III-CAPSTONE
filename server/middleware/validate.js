const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formatted = errors.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new AppError(formatted[0].message, 400, formatted));
};

module.exports = validate;
