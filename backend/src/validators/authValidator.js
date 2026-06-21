import Joi from 'joi';

export const validateRegister = (data) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(50).required().messages({
      'string.empty': 'Name cannot be empty',
      'string.min': 'Name should be at least {#limit} characters long',
      'any.required': 'Name is required'
    }),
    email: Joi.string().email().required().messages({
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.empty': 'Password cannot be empty',
      'string.min': 'Password should be at least {#limit} characters long',
      'any.required': 'Password is required'
    }),
    role: Joi.string().valid('Admin', 'Author', 'Reader').optional()
  });

  return schema.validate(data, { abortEarly: false });
};

export const validateLogin = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required().messages({
      'string.empty': 'Email cannot be empty',
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().required().messages({
      'string.empty': 'Password cannot be empty',
      'any.required': 'Password is required'
    })
  });

  return schema.validate(data, { abortEarly: false });
};
