import Joi from 'joi'

export const stageListQueryValidation = Joi.object({
  search: Joi.string().trim().allow('').optional().example('Follow Up'),
  active: Joi.boolean().optional().example(true),
}).meta({ className: 'StageListQueryValidation' })

export const stageParamsValidation = Joi.object({
  id: Joi.number().integer().positive().required().example(42).messages({
    'any.required': 'Stage id is required',
    'number.base': 'Stage id must be a number',
  }),
}).meta({ className: 'StageParamsValidation' })

const stageFields = {
  name: Joi.string().trim().max(191).example('New Lead'),
  color: Joi.string().trim().max(32).example('info'),
  active: Joi.boolean().example(true),
  order: Joi.number().integer().min(0).allow(null).example(0),
  description: Joi.string().trim().allow('', null).example(''),
  pipeline: Joi.number().integer().positive().allow(null).example(null),
}

export const stageCreateValidation = Joi.object({
  name: stageFields.name.required().messages({
    'any.required': 'Stage name is required',
    'string.empty': 'Stage name cannot be empty',
  }),
  color: stageFields.color.default('info'),
  active: stageFields.active.default(true),
  order: stageFields.order.optional(),
  description: stageFields.description.optional(),
  pipeline: stageFields.pipeline.optional(),
}).meta({ className: 'StageCreateValidation' })

export const stageUpdateValidation = Joi.object({
  name: stageFields.name.optional().messages({
    'string.empty': 'Stage name cannot be empty',
  }),
  color: stageFields.color.optional(),
  active: stageFields.active.optional(),
  order: stageFields.order.optional(),
  description: stageFields.description.optional(),
  pipeline: stageFields.pipeline.optional(),
})
  .min(1)
  .messages({ 'object.min': 'Enter a stage field to update' })
  .meta({ className: 'StageUpdateValidation' })
