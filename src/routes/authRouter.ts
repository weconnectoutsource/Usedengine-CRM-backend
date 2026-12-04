import express from 'express'
import { breakIn, breakOut, generateOtp, login, logout, refreshToken, resendOtp, verifyOtp } from '../auth/authController'
import { requireAdminRole } from '../middleware/adminRole'
import { requireAccessToken } from '../middleware/auth'
import {
  generateOtpValidation,
  loginValidation,
  refreshTokenValidation,
  resendOtpValidation,
  verifyOtpValidation,
} from '../validation/authValidation'
import { registerRoute } from './registerRoute'

const authRouter = express.Router()

registerRoute(authRouter, {
  method: 'post',
  path: '/login',
  swaggerPath: '/auth/login',
  handler: login,
  schema: { body: loginValidation },
  summary: 'Check email and password, then email a login code',
  tags: ['Auth'],
  responses: {
    200: { description: 'OTP sent to the user email' },
    401: { description: 'Invalid email or password' },
    403: { description: 'Account is banned' },
    429: { description: 'Wait before requesting another code' },
    502: { description: 'Email could not be sent' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/verify-otp',
  swaggerPath: '/auth/verify-otp',
  handler: verifyOtp,
  schema: { body: verifyOtpValidation },
  summary: 'Confirm the emailed login code and return a JWT',
  tags: ['Auth'],
  responses: {
    200: { description: 'Logged in' },
    401: { description: 'Invalid or expired code' },
    403: { description: 'Account is banned' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/resend-otp',
  swaggerPath: '/auth/resend-otp',
  handler: resendOtp,
  schema: { body: resendOtpValidation },
  summary: 'Email a new login code for a pending login',
  tags: ['Auth'],
  responses: {
    200: { description: 'OTP sent to the user email' },
    400: { description: 'Login again to request a code' },
    403: { description: 'Account is banned' },
    429: { description: 'Wait before requesting another code' },
    502: { description: 'Email could not be sent' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/logout',
  swaggerPath: '/auth/logout',
  handler: logout,
  middlewares: [requireAccessToken],
  security: true,
  summary: 'Log out and close the open attendance session',
  tags: ['Auth'],
  responses: {
    200: { description: 'Logged out' },
    401: { description: 'Invalid access token' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/break-in',
  swaggerPath: '/auth/break-in',
  handler: breakIn,
  middlewares: [requireAccessToken],
  security: true,
  summary: 'Start a break and mark the user as not logged in',
  tags: ['Auth'],
  responses: {
    200: { description: 'Break started' },
    400: { description: 'User is not logged in' },
    401: { description: 'Invalid access token' },
    409: { description: 'User is already on a break' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/break-out',
  swaggerPath: '/auth/break-out',
  handler: breakOut,
  middlewares: [requireAccessToken],
  security: true,
  summary: 'End a break and mark the user as logged in',
  tags: ['Auth'],
  responses: {
    200: { description: 'Break ended' },
    401: { description: 'Invalid access token' },
    404: { description: 'No open break found' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/generate-otp',
  swaggerPath: '/auth/generate-otp',
  handler: generateOtp,
  middlewares: [requireAccessToken, requireAdminRole],
  security: true,
  schema: { body: generateOtpValidation },
  summary: 'Generate a login code for any user',
  description: 'Admin and super admin only. The code is returned here and can be confirmed with verify-otp. It is not written into the activity log.',
  tags: ['Auth'],
  responses: {
    200: { description: 'Login code generated' },
    401: { description: 'Invalid access token' },
    403: { description: 'Only admin and super admin can generate a login code' },
    404: { description: 'User not found' },
  },
})

registerRoute(authRouter, {
  method: 'post',
  path: '/refresh-token',
  swaggerPath: '/auth/refresh-token',
  handler: refreshToken,
  schema: { body: refreshTokenValidation },
  summary: 'Exchange a refresh token for a new access token',
  tags: ['Auth'],
  responses: {
    200: { description: 'Token refreshed' },
    401: { description: 'Invalid refresh token' },
    403: { description: 'Account is banned' },
  },
})

export { authRouter }
