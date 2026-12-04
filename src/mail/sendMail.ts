import nodemailer from 'nodemailer'
import { MailError } from './errors'
import { getSystemSmtpAccount, getUserSmtpAccount, type SmtpAccount } from './smtpAccount'

export interface SendMailInput {
  to: string | string[]
  subject: string
  text?: string
  html?: string
  /** Send with this user's mailbox. Omit to use the system SMTP account from settings. */
  userId?: number
}

const failureMessage = (error: unknown, password: string): string => {
  const raw = error instanceof Error ? error.message : ''
  const redacted = password ? raw.split(password).join('[redacted]') : raw
  if (/auth|invalid login|username and password|credentials/i.test(redacted)) {
    return 'SMTP login failed. Check the email and password.'
  }
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|certificate|connect|greeting/i.test(redacted)) {
    return 'Could not connect to the SMTP server. Check the host and port.'
  }
  console.error('[mail] send failed:', redacted || 'unknown error')
  return 'Email could not be sent'
}

const deliver = async (account: SmtpAccount, input: SendMailInput): Promise<{ messageId: string }> => {
  const transport = nodemailer.createTransport({
    host: account.host,
    port: account.port,
    secure: account.secure,
    auth: {
      user: account.email,
      pass: account.password,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  })

  try {
    const info = await transport.sendMail({
      from: account.email,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    })
    return { messageId: info.messageId }
  } catch (error) {
    throw new MailError(failureMessage(error, account.password), 502)
  } finally {
    transport.close()
  }
}

export const sendMail = async (input: SendMailInput): Promise<{ messageId: string }> => {
  const account = input.userId ? await getUserSmtpAccount(input.userId) : await getSystemSmtpAccount()
  return deliver(account, input)
}
