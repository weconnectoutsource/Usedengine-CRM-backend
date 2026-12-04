import Joi from 'joi'
import { RBAC_PERMISSION_NAMES } from '../rbac/catalog'

export const roleCreateValidation = Joi.object({
  name: Joi.string().trim().min(2).max(191).required().messages({
    'any.required': 'Role name is required',
    'string.empty': 'Role name cannot be empty',
  }),
}).meta({ className: 'RoleCreateValidation' })

export const roleUpdateValidation = Joi.object({
  name: Joi.string().trim().min(2).max(191).required().messages({
    'any.required': 'Role name is required',
    'string.empty': 'Role name cannot be empty',
  }),
}).meta({ className: 'RoleUpdateValidation' })

export const roleParamsValidation = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    'number.base': 'Role id must be a number',
  }),
}).meta({ className: 'RoleParamsValidation' })

export const rolePermissionsValidation = Joi.object({
  permissions: Joi.array()
    .items(Joi.string().valid(...RBAC_PERMISSION_NAMES))
    .required()
    .messages({
      'any.required': 'Permissions are required',
      'any.only': 'Permission is outside the allowed modules',
    }),
}).meta({ className: 'RolePermissionsValidation' })

export const userRoleParamsValidation = Joi.object({
  userId: Joi.number().integer().positive().required().messages({
    'number.base': 'User id must be a number',
  }),
}).meta({ className: 'UserRoleParamsValidation' })

export const userRolesValidation = Joi.object({
  roleIds: Joi.array().items(Joi.number().integer().positive()).required().messages({
    'any.required': 'Role ids are required',
  }),
}).meta({ className: 'UserRolesValidation' })
