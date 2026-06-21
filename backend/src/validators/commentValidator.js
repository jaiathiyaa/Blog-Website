import Joi from 'joi';

export const validateComment = (data) => {
  const schema = Joi.object({
    blogId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required().messages({
      'string.empty': 'Blog ID cannot be empty',
      'string.pattern.base': 'Invalid Blog ID format',
      'any.required': 'Blog ID is required'
    }),
    content: Joi.string().min(1).max(1000).required().messages({
      'string.empty': 'Comment content cannot be empty',
      'string.min': 'Comment content cannot be empty',
      'string.max': 'Comment content cannot exceed {#limit} characters',
      'any.required': 'Comment content is required'
    })
  });

  return schema.validate(data, { abortEarly: false });
};
