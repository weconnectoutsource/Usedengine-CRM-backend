import crypto from 'crypto'
import { MailError } from '../mail/errors'
import { sendMail } from '../mail/sendMail'
import { User } from '../models'

export const OTP_TTL_MINUTES = 10
const RESEND_COOLDOWN_MS = 60 * 1000
const MAX_ATTEMPTS = 5

export class LoginOtpError extends Error {
  readonly statusCode: number

  constructor(message: string, statusCode = 400) {
    super(message)
    this.name = 'LoginOtpError'
    this.statusCode = statusCode
  }
}

const otpSecret = (): string => process.env.JWT_SECRET || ''

export const createLoginOtp = (): string => crypto.randomInt(0, 1000000).toString().padStart(6, '0')

export const hashLoginOtp = (userId: number, otp: string): string =>
  crypto.createHash('sha256').update(`${otpSecret()}:${userId}:${otp}`).digest('hex')

export const otpMatches = (userId: number, otp: string, hash: string | null): boolean => {
  if (!hash) return false
  const next = hashLoginOtp(userId, otp)
  if (next.length !== hash.length) return false
  return crypto.timingSafeEqual(Buffer.from(next), Buffer.from(hash))
}

const clearLoginOtp = async (user: User): Promise<void> => {
  await user.update({
    login_otp_hash: null,
    login_otp_expires_at: null,
    login_otp_sent_at: null,
    login_otp_attempts: 0,
  })
}

export const issueLoginOtp = async (user: User): Promise<string> => {
  const otp = createLoginOtp()
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000)
  await user.update({
    login_otp_hash: hashLoginOtp(user.id, otp),
    login_otp_expires_at: expiresAt,
    login_otp_sent_at: new Date(),
    login_otp_attempts: 0,
  })
  return otp
}

export const sendLoginOtp = async (user: User): Promise<void> => {
  const sentAt = user.login_otp_sent_at ? new Date(user.login_otp_sent_at).getTime() : 0
  if (sentAt && Date.now() - sentAt < RESEND_COOLDOWN_MS) {
    throw new LoginOtpError('Wait a minute before requesting another code', 429)
  }

  const otp = await issueLoginOtp(user)

  try {
    await sendMail({
      to: user.email,
      subject: 'Your Used Engine CRM login code',
      text: `Your login code is ${otp}. It expires in ${OTP_TTL_MINUTES} minutes.`,
      html: `<p>Your login code is <strong>${otp}</strong>.</p><p>It expires in ${OTP_TTL_MINUTES} minutes.</p>`,
    })
  } catch (error) {
    await clearLoginOtp(user)
    if (error instanceof MailError) throw new LoginOtpError(error.message, error.statusCode)
    throw error
  }
}

export const assertLoginOtp = async (user: User, otp: string): Promise<void> => {
  const expiresAt = user.login_otp_expires_at ? new Date(user.login_otp_expires_at).getTime() : 0
  if (!user.login_otp_hash || !expiresAt || expiresAt < Date.now()) {
    throw new LoginOtpError('Invalid or expired code', 401)
  }

  if (user.login_otp_attempts >= MAX_ATTEMPTS) {
    await clearLoginOtp(user)
    throw new LoginOtpError('Too many attempts. Request a new code', 401)
  }

  if (!otpMatches(user.id, otp, user.login_otp_hash)) {
    const attempts = user.login_otp_attempts + 1
    await user.update({ login_otp_attempts: attempts })
    if (attempts >= MAX_ATTEMPTS) {
      await clearLoginOtp(user)
      throw new LoginOtpError('Too many attempts. Request a new code', 401)
    }
    throw new LoginOtpError('Invalid or expired code', 401)
  }

  await clearLoginOtp(user)
}
