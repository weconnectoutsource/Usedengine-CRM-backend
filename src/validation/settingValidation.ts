import Joi from 'joi'

export const smtpSettingsValidation = Joi.object({
  host: Joi.string().trim().max(191).required().example('smtp.gmail.com').messages({
    'any.required': 'SMTP host is required',
    'string.empty': 'SMTP host cannot be empty',
  }),
  port: Joi.number().integer().min(1).max(65535).required().example(587).messages({
    'any.required': 'SMTP port is required',
    'number.base': 'SMTP port must be a number',
  }),
  secure: Joi.boolean().optional().example(false),
  email: Joi.string().trim().email().max(191).required().example('billing@yourcompany.com').messages({
    'any.required': 'SMTP email is required',
    'string.email': 'Enter a valid SMTP email',
  }),
  password: Joi.string().trim().min(1).max(500).optional().example('your-smtp-password').messages({
    'string.empty': 'SMTP password cannot be empty',
  }),
}).meta({ className: 'SmtpSettingsValidation' })

export const mySmtpSettingsValidation = Joi.object({
  email: Joi.string().trim().email().max(191).required().example('agent@yourcompany.com').messages({
    'any.required': 'SMTP email is required',
    'string.email': 'Enter a valid SMTP email',
  }),
  password: Joi.string().trim().min(1).max(500).optional().example('your-smtp-password').messages({
    'string.empty': 'SMTP password cannot be empty',
  }),
  host: Joi.string().trim().max(191).allow('', null).optional().example('smtp.gmail.com'),
  port: Joi.number().integer().min(1).max(65535).allow(null).optional().example(587),
  secure: Joi.boolean().allow(null).optional().example(false),
}).meta({ className: 'MySmtpSettingsValidation' })

export const ringCentralSettingsValidation = Joi.object({
  clientId: Joi.string().trim().max(191).required().example('your-ringcentral-client-id').messages({
    'any.required': 'RingCentral client id is required',
    'string.empty': 'RingCentral client id cannot be empty',
  }),
  clientSecret: Joi.string().trim().min(1).max(2000).optional().example('your-ringcentral-client-secret').messages({
    'string.empty': 'RingCentral client secret cannot be empty',
  }),
  jwt: Joi.string().trim().min(1).max(10000).optional().example('your-ringcentral-jwt').messages({
    'string.empty': 'RingCentral JWT cannot be empty',
  }),
}).meta({ className: 'RingCentralSettingsValidation' })
