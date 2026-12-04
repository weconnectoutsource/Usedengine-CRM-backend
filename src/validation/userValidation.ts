import Joi from 'joi'

export const userCreateValidation = Joi.object({
  username: Joi.string().trim().min(3).max(191).required().messages({
    'any.required': 'Username is required',
    'string.empty': 'Username cannot be empty',
  }),
  name: Joi.string().trim().max(191).required().messages({
    'any.required': 'Name is required',
    'string.empty': 'Name cannot be empty',
  }),
  email: Joi.string().trim().email().required().messages({
    'any.required': 'Email is required',
    'string.email': 'Enter a valid email',
  }),
  password: Joi.string().min(8).required().messages({
    'any.required': 'Password is required',
    'string.min': 'Password must be at least 8 characters',
  }),
}).meta({ className: 'UserCreateValidation' })

export const userUpdateValidation = Joi.object({
  username: Joi.string().trim().min(3).max(191).optional(),
  name: Joi.string().trim().max(191).allow(null, '').optional(),
  email: Joi.string().trim().email().optional().messages({
    'string.email': 'Enter a valid email',
  }),
  password: Joi.string().min(8).optional().messages({
    'string.min': 'Password must be at least 8 characters',
  }),
}).meta({ className: 'UserUpdateValidation' })

export const userParamsValidation = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    'any.required': 'User id is required',
    'number.base': 'User id must be a number',
  }),
}).meta({ className: 'UserParamsValidation' })

export const userListQueryValidation = Joi.object({
  search: Joi.string().trim().allow('').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}).meta({ className: 'UserListQueryValidation' })
