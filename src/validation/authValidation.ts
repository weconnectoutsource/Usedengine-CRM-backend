import Joi from 'joi'

export const loginValidation = Joi.object({
  email: Joi.string().trim().email().required().example('info@simubladetechnology.in').messages({
    'any.required': 'Email is required',
    'string.email': 'Enter a valid email',
    'string.empty': 'Email cannot be empty',
  }),
  password: Joi.string().required().example('Password@123').messages({
    'any.required': 'Password is required',
    'string.empty': 'Password cannot be empty',
  }),
}).meta({ className: 'LoginValidation' })

export const verifyOtpValidation = Joi.object({
  email: Joi.string().trim().email().required().example('info@simubladetechnology.in').messages({
    'any.required': 'Email is required',
    'string.email': 'Enter a valid email',
    'string.empty': 'Email cannot be empty',
  }),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required().example('483920').messages({
    'any.required': 'OTP is required',
    'string.pattern.base': 'OTP must be 6 digits',
    'string.empty': 'OTP cannot be empty',
  }),
}).meta({ className: 'VerifyOtpValidation' })

export const resendOtpValidation = Joi.object({
  email: Joi.string().trim().email().required().example('info@simubladetechnology.in').messages({
    'any.required': 'Email is required',
    'string.email': 'Enter a valid email',
    'string.empty': 'Email cannot be empty',
  }),
}).meta({ className: 'ResendOtpValidation' })

export const generateOtpValidation = Joi.object({
  userId: Joi.number().integer().positive().required().example(5).messages({
    'any.required': 'User id is required',
    'number.base': 'User id must be a number',
  }),
}).meta({ className: 'GenerateOtpValidation' })

export const refreshTokenValidation = Joi.object({
  refreshToken: Joi.string().trim().required().messages({
    'any.required': 'Refresh token is required',
    'string.empty': 'Refresh token cannot be empty',
  }),
}).meta({ className: 'RefreshTokenValidation' })
