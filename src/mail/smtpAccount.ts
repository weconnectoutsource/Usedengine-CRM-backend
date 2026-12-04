import User from '../models/user'
import { readSection, writeSection } from '../settings/store'
import { MailError } from './errors'
import { decryptSecret, encryptSecret } from './secret'

const SMTP_SECTION = 'smtp'

export interface SmtpAccount {
  host: string
  port: number
  secure: boolean
  email: string
  password: string
}

export interface PublicSmtpSettings {
  host: string
  port: number
  secure: boolean
  email: string
  passwordSet: boolean
}

export interface PublicUserSmtpSettings {
  email: string
  passwordSet: boolean
  host: string
  port: number
  secure: boolean
  usesSystemServer: boolean
}

export interface SystemSmtpInput {
  host: string
  port: number
  secure?: boolean
  email: string
  password?: string
}

export interface UserSmtpInput {
  email: string
  password?: string
  host?: string | null
  port?: number | null
  secure?: boolean | null
}

const storedFlag = (value: string | null | undefined): boolean | null => {
  if (value === 'true') return true
  if (value === 'false') return false
  return null
}

export const getPublicSystemSmtp = async (): Promise<PublicSmtpSettings> => {
  const stored = await readSection(SMTP_SECTION)
  const port = Number(stored.get('port')) || 587
  const secure = storedFlag(stored.get('secure'))
  return {
    host: stored.get('host') || '',
    port,
    secure: secure ?? port === 465,
    email: stored.get('email') || '',
    passwordSet: Boolean(stored.get('password')),
  }
}

export const saveSystemSmtp = async (
  input: SystemSmtpInput,
  createdBy?: number | null
): Promise<PublicSmtpSettings> => {
  const stored = await readSection(SMTP_SECTION)
  const password = input.password?.trim()
  if (!password && !stored.get('password')) {
    throw new MailError('SMTP password is required')
  }

  const port = input.port
  const secure = input.secure ?? port === 465
  const values: Record<string, string> = {
    host: input.host.trim(),
    port: String(port),
    secure: secure ? 'true' : 'false',
    email: input.email.trim().toLowerCase(),
  }
  if (password) values.password = encryptSecret(password)
  await writeSection(SMTP_SECTION, values, createdBy)
  return getPublicSystemSmtp()
}

export const getSystemSmtpAccount = async (): Promise<SmtpAccount> => {
  const stored = await readSection(SMTP_SECTION)
  const host = stored.get('host') || ''
  const email = stored.get('email') || ''
  const password = stored.get('password') || ''
  if (!host || !email || !password) {
    throw new MailError('System SMTP email and password are not configured')
  }

  const port = Number(stored.get('port')) || 587
  return {
    host,
    port,
    secure: storedFlag(stored.get('secure')) ?? port === 465,
    email,
    password: decryptSecret(password),
  }
}

const loadUser = async (userId: number): Promise<User> => {
  const user = await User.findByPk(userId, { attributes: { include: ['smtp_password'] } })
  if (!user) {
    throw new MailError('User not found', 404)
  }
  return user
}

export const getPublicUserSmtp = async (userId: number): Promise<PublicUserSmtpSettings> => {
  const user = await loadUser(userId)
  const system = await getPublicSystemSmtp()
  const usesSystemServer = !user.smtp_host
  return {
    email: user.smtp_email || '',
    passwordSet: Boolean(user.smtp_password),
    host: user.smtp_host || system.host,
    port: user.smtp_port ?? system.port,
    secure: user.smtp_secure ?? system.secure,
    usesSystemServer,
  }
}

export const saveUserSmtp = async (userId: number, input: UserSmtpInput): Promise<PublicUserSmtpSettings> => {
  const user = await loadUser(userId)
  const password = input.password?.trim()
  if (!password && !user.smtp_password) {
    throw new MailError('SMTP password is required')
  }

  const changes: Partial<User> = {
    smtp_email: input.email.trim().toLowerCase(),
  }
  if (password) changes.smtp_password = encryptSecret(password)
  if (input.host !== undefined) changes.smtp_host = input.host?.trim() || null
  if (input.port !== undefined) changes.smtp_port = input.port
  if (input.secure !== undefined) changes.smtp_secure = input.secure
  else if (input.port === 465) changes.smtp_secure = true

  await user.update(changes)
  return getPublicUserSmtp(user.id)
}

export const getUserSmtpAccount = async (userId: number): Promise<SmtpAccount> => {
  const user = await loadUser(userId)
  if (!user.smtp_email || !user.smtp_password) {
    throw new MailError('Add your SMTP email and password before sending from your email')
  }

  const system = await getPublicSystemSmtp()
  const host = user.smtp_host || system.host
  const port = user.smtp_port ?? system.port
  const secure = user.smtp_secure ?? (user.smtp_host ? port === 465 : system.secure)
  if (!host) {
    throw new MailError('SMTP host is not configured')
  }

  return {
    host,
    port,
    secure,
    email: user.smtp_email,
    password: decryptSecret(user.smtp_password),
  }
}
