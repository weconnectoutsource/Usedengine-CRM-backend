import Joi from 'joi'

export const activityListQueryValidation = Joi.object({
  module: Joi.string().trim().max(50).optional().example('settings'),
  action: Joi.string().valid('create', 'update', 'delete').optional().example('create'),
  subjectType: Joi.string().trim().max(50).optional().example('lead_stage'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
}).meta({ className: 'ActivityListQueryValidation' })
