import express from 'express'
import { sendEmail } from '../controllers/mailController'
import { requireAccessToken } from '../middleware/auth'
import { sendMailValidation } from '../validation/mailValidation'
import { registerRoute } from './registerRoute'

const mailRouter = express.Router()

registerRoute(mailRouter, {
  method: 'post',
  path: '/send',
  swaggerPath: '/mail/send',
  handler: sendEmail,
  middlewares: [requireAccessToken],
  security: true,
  schema: { body: sendMailValidation },
  summary: 'Send an email from the signed-in user or the system SMTP account',
  description:
    'useOwnAccount true sends with the signed-in user SMTP email and password. useOwnAccount false sends with the system SMTP account and requires the settings permission.',
  tags: ['Mail'],
  responses: {
    200: { description: 'Email sent' },
    400: { description: 'SMTP account is not configured' },
    403: { description: 'Missing permission to send from the system email' },
    502: { description: 'SMTP server rejected the message' },
  },
})

export { mailRouter }
