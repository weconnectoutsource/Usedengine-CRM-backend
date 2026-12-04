import crypto from 'crypto'
import { MailError } from './errors'

const encryptionKey = (): Buffer => {
  const secret = process.env.MAIL_SECRET || process.env.JWT_SECRET
  if (!secret) {
    throw new MailError('MAIL_SECRET or JWT_SECRET is not set', 500)
  }
  return crypto.createHash('sha256').update(secret).digest()
}

export const encryptSecret = (plain: string): string => {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return ['v1', iv.toString('base64url'), tag.toString('base64url'), encrypted.toString('base64url')].join('.')
}

export const decryptSecret = (payload: string): string => {
  try {
    const [version, iv, tag, data] = payload.split('.')
    if (version !== 'v1' || !iv || !tag || !data) {
      throw new Error('invalid payload')
    }
    const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'base64url'))
    decipher.setAuthTag(Buffer.from(tag, 'base64url'))
    return Buffer.concat([decipher.update(Buffer.from(data, 'base64url')), decipher.final()]).toString('utf8')
  } catch (error) {
    if (error instanceof MailError) throw error
    throw new MailError('Stored secret could not be read', 500)
  }
}
