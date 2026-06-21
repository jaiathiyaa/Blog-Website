import Joi from 'joi';

export const validateCreateBlog = (data) => {
  const schema = Joi.object({
    title: Joi.string().min(3).max(150).required().messages({
      'string.empty': 'Title cannot be empty',
      'string.min': 'Title should be at least {#limit} characters long',
      'any.required': 'Title is required'
    }),
    content: Joi.string().min(10).required().messages({
      'string.empty': 'Content cannot be empty',
      'string.min': 'Content should be at least {#limit} characters long',
      'any.required': 'Content is required'
    }),
    coverImage: Joi.string().allow('').optional(),
    tags: Joi.array().items(Joi.string().trim()).optional(),
    category: Joi.string().min(2).max(50).required().messages({
      'string.empty': 'Category cannot be empty',
      'any.required': 'Category is required'
    }),
    status: Joi.string().valid('Draft', 'Published').optional()
  });

  return schema.validate(data, { abortEarly: false });
};

export const validateUpdateBlog = (data) => {
  const schema = Joi.object({
    title: Joi.string().min(3).max(150).optional(),
    content: Joi.string().min(10).optional(),
    coverImage: Joi.string().allow('').optional(),
    tags: Joi.array().items(Joi.string().trim()).optional(),
    category: Joi.string().min(2).max(50).optional(),
    status: Joi.string().valid('Draft', 'Published').optional()
  });

  return schema.validate(data, { abortEarly: false });
};
