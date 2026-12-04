import { Request, Response } from 'express'
import { MailError } from '../mail/errors'
import { sendMail } from '../mail/sendMail'
import { userHasPermission } from '../rbac/access'

export const sendEmail = async (req: Request, res: Response): Promise<void> => {
  const userId = Number(res.locals.userId)
  const useOwnAccount = req.body.useOwnAccount !== false

  if (!useOwnAccount) {
    const allowed = await userHasPermission(userId, 'settings')
    if (!allowed) {
      res.status(403).json({ status: false, message: 'You do not have permission to send from the system email' })
      return
    }
  }

  try {
    const data = await sendMail({
      to: req.body.to,
      subject: req.body.subject,
      text: req.body.text,
      html: req.body.html,
      userId: useOwnAccount ? userId : undefined,
    })
    res.status(200).json({ status: true, message: 'Email sent', data })
  } catch (error) {
    if (error instanceof MailError) {
      res.status(error.statusCode).json({ status: false, message: error.message })
      return
    }
    throw error
  }
}
