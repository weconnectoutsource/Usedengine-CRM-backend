import Joi from 'joi'

export const leadListQueryValidation = Joi.object({
  search: Joi.string().trim().allow('').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}).meta({ className: 'LeadListQueryValidation' })

export const leadParamsValidation = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    'any.required': 'Lead id is required',
    'number.base': 'Lead id must be a number',
  }),
}).meta({ className: 'LeadParamsValidation' })
