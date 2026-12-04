import Joi from 'joi'

export const sourceListQueryValidation = Joi.object({
  search: Joi.string().trim().allow('').optional().example('Google'),
  active: Joi.boolean().optional().example(true),
}).meta({ className: 'SourceListQueryValidation' })

export const sourceParamsValidation = Joi.object({
  id: Joi.number().integer().positive().required().example(35).messages({
    'any.required': 'Source id is required',
    'number.base': 'Source id must be a number',
  }),
}).meta({ className: 'SourceParamsValidation' })

const sourceFields = {
  name: Joi.string().trim().max(191).example('Google Call'),
  color: Joi.string().trim().max(32).example('info'),
  active: Joi.boolean().example(true),
  order: Joi.number().integer().min(0).allow(null).example(0),
  description: Joi.string().trim().allow('', null).example(''),
  pipeline: Joi.number().integer().positive().allow(null).example(null),
}

export const sourceCreateValidation = Joi.object({
  name: sourceFields.name.required().messages({
    'any.required': 'Source name is required',
    'string.empty': 'Source name cannot be empty',
  }),
  color: sourceFields.color.default('info'),
  active: sourceFields.active.default(true),
  order: sourceFields.order.optional(),
  description: sourceFields.description.optional(),
  pipeline: sourceFields.pipeline.optional(),
}).meta({ className: 'SourceCreateValidation' })

export const sourceUpdateValidation = Joi.object({
  name: sourceFields.name.optional().messages({
    'string.empty': 'Source name cannot be empty',
  }),
  color: sourceFields.color.optional(),
  active: sourceFields.active.optional(),
  order: sourceFields.order.optional(),
  description: sourceFields.description.optional(),
  pipeline: sourceFields.pipeline.optional(),
})
  .min(1)
  .messages({ 'object.min': 'Enter a source field to update' })
  .meta({ className: 'SourceUpdateValidation' })
