import { Request, Response } from 'express'
import { actorId, logActivity } from '../activity/logActivity'
import { MailError } from '../mail/errors'
import { getPublicSystemSmtp, getPublicUserSmtp, saveSystemSmtp, saveUserSmtp } from '../mail/smtpAccount'
import { getPublicRingCentralSettings, saveRingCentralSettings } from '../settings/ringcentral'

const respondMailError = (res: Response, error: unknown): boolean => {
  if (!(error instanceof MailError)) return false
  res.status(error.statusCode).json({ status: false, message: error.message })
  return true
}

export const getSmtpSettings = async (_req: Request, res: Response): Promise<void> => {
  const data = await getPublicSystemSmtp()
  res.status(200).json({ status: true, message: 'SMTP settings fetched', data })
}

export const updateSmtpSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const createdBy = actorId(res)
    const data = await saveSystemSmtp(req.body, createdBy)
    await logActivity({
      createdBy,
      action: 'update',
      module: 'settings',
      subjectType: 'smtp',
      description: 'Updated system SMTP settings',
      changes: {
        host: data.host,
        port: data.port,
        secure: data.secure,
        email: data.email,
        passwordChanged: Boolean(req.body.password),
      },
    })
    res.status(200).json({ status: true, message: 'SMTP settings saved', data })
  } catch (error) {
    if (respondMailError(res, error)) return
    throw error
  }
}

export const getMySmtpSettings = async (_req: Request, res: Response): Promise<void> => {
  try {
    const data = await getPublicUserSmtp(Number(res.locals.userId))
    res.status(200).json({ status: true, message: 'Your SMTP settings fetched', data })
  } catch (error) {
    if (respondMailError(res, error)) return
    throw error
  }
}

export const getRingCentralSettings = async (_req: Request, res: Response): Promise<void> => {
  const data = await getPublicRingCentralSettings()
  res.status(200).json({ status: true, message: 'RingCentral settings fetched', data })
}

export const updateRingCentralSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const createdBy = actorId(res)
    const data = await saveRingCentralSettings(req.body, createdBy)
    await logActivity({
      createdBy,
      action: 'update',
      module: 'settings',
      subjectType: 'ringcentral',
      description: 'Updated RingCentral settings',
      changes: {
        clientId: data.clientId,
        clientSecretChanged: Boolean(req.body.clientSecret),
        jwtChanged: Boolean(req.body.jwt),
      },
    })
    res.status(200).json({ status: true, message: 'RingCentral settings saved', data })
  } catch (error) {
    if (respondMailError(res, error)) return
    throw error
  }
}

export const updateMySmtpSettings = async (req: Request, res: Response): Promise<void> => {
  try {
    const createdBy = actorId(res)
    const data = await saveUserSmtp(Number(res.locals.userId), req.body)
    await logActivity({
      createdBy,
      action: 'update',
      module: 'settings',
      subjectType: 'user_smtp',
      subjectId: createdBy,
      description: 'Updated personal SMTP settings',
      changes: {
        email: data.email,
        host: data.host,
        port: data.port,
        secure: data.secure,
        usesSystemServer: data.usesSystemServer,
        passwordChanged: Boolean(req.body.password),
      },
    })
    res.status(200).json({ status: true, message: 'Your SMTP settings saved', data })
  } catch (error) {
    if (respondMailError(res, error)) return
    throw error
  }
}
