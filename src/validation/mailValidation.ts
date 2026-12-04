import Joi from 'joi'

const recipient = Joi.alternatives()
  .try(Joi.string().trim().email(), Joi.array().items(Joi.string().trim().email()).min(1).max(50))
  .required()
  .messages({
    'any.required': 'Recipient email is required',
    'alternatives.match': 'Enter a valid recipient email',
  })

export const sendMailValidation = Joi.object({
  to: recipient.example('customer@example.com'),
  subject: Joi.string().trim().max(200).required().example('Order update').messages({
    'any.required': 'Subject is required',
    'string.empty': 'Subject cannot be empty',
  }),
  text: Joi.string().trim().max(100000).optional().example('Your order has been updated.'),
  html: Joi.string().trim().max(100000).optional(),
  useOwnAccount: Joi.boolean().default(true).example(true),
})
  .or('text', 'html')
  .messages({ 'object.missing': 'Enter the email text or html' })
  .meta({ className: 'SendMailValidation' })
