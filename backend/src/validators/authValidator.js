const Joi = require('joi');

const validateLoginInput = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(6)
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required'
      })
  });

  return schema.validate(data, { abortEarly: false });
};

// Express middleware wrapper for validator
const loginValidator = (req, res, next) => {
  const { error } = validateLoginInput(req.body);

  if (error) {
    const errorMessages = error.details.map((detail) => detail.message).join(', ');
    return res.status(400).json({
      success: false,
      message: errorMessages
    });
  }

  next();
};

module.exports = {
  loginValidator
};
