import bcrypt from 'bcrypt'
import crypto from 'crypto'
import { Request, Response } from 'express'
import jwt, { SignOptions } from 'jsonwebtoken'
import { col, fn, where } from 'sequelize'
import { actorId, logActivity } from '../activity/logActivity'
import { User } from '../models'
import { closeOpenAttendance, endBreak, findOpenBreak, openAttendance, startBreak, toPublicAttendance } from './attendance'
import { LoginOtpError, OTP_TTL_MINUTES, assertLoginOtp, issueLoginOtp, sendLoginOtp } from './loginOtp'

type RefreshPayload = jwt.JwtPayload & { sub: string; type?: string }

const toPublicUser = (user: User) => ({
  id: user.id,
  username: user.username,
  name: user.name,
  email: user.email,
  banned: user.banned,
  active: user.active,
  isLogin: user.is_login === 1,
})

const signToken = (user: User): string => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not set')
  }

  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn'],
  }

  return jwt.sign({ sub: String(user.id), email: user.email, type: 'access' }, secret, options)
}

const signRefreshToken = (user: User): string => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not set')
  }

  const options: SignOptions = {
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as SignOptions['expiresIn'],
  }

  return jwt.sign({ sub: String(user.id), email: user.email, type: 'refresh' }, secret, options)
}

const hashToken = (token: string): string => crypto.createHash('sha256').update(token).digest('hex')

const findUserByEmail = (email: string) =>
  User.findOne({
    where: where(fn('LOWER', col('email')), email),
    attributes: { include: ['password', 'login_otp_hash'] },
  })

const respondOtpError = (res: Response, error: unknown): boolean => {
  if (!(error instanceof LoginOtpError)) return false
  res.status(error.statusCode).json({ status: false, message: error.message })
  return true
}

const issueSession = async (user: User) => {
  const refreshToken = signRefreshToken(user)
  await user.update({ refresh_token: hashToken(refreshToken) })

  return {
    token: signToken(user),
    refreshToken,
  }
}

const completeLogin = async (user: User, res: Response): Promise<void> => {
  await user.update({ is_login: 1 })
  const attendance = await openAttendance(user)

  res.status(200).json({
    status: true,
    message: 'Logged in',
    data: {
      ...(await issueSession(user)),
      user: toPublicUser(user),
      attendance: toPublicAttendance(attendance),
    },
  })
}

export const login = async (req: Request, res: Response): Promise<void> => {
  const email = String(req.body.email).toLowerCase()
  const user = await findUserByEmail(email)

  const passwordMatches = user?.password
    ? await bcrypt.compare(String(req.body.password), user.password)
    : false

  if (!user || !passwordMatches) {
    res.status(401).json({ status: false, message: 'Invalid email or password' })
    return
  }

  if (user.banned) {
    res.status(403).json({ status: false, message: 'Account is banned' })
    return
  }

  try {
    await sendLoginOtp(user)
  } catch (error) {
    if (respondOtpError(res, error)) return
    throw error
  }

  res.status(200).json({
    status: true,
    message: 'OTP sent to your email',
    data: {
      email: user.email,
      expiresInMinutes: OTP_TTL_MINUTES,
    },
  })
}

export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  const email = String(req.body.email).toLowerCase()
  const user = await findUserByEmail(email)
  if (!user) {
    res.status(401).json({ status: false, message: 'Invalid or expired code' })
    return
  }

  if (user.banned) {
    res.status(403).json({ status: false, message: 'Account is banned' })
    return
  }

  try {
    await assertLoginOtp(user, String(req.body.otp))
  } catch (error) {
    if (respondOtpError(res, error)) return
    throw error
  }

  await completeLogin(user, res)
}

export const generateOtp = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(Number(req.body.userId))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  if (user.banned) {
    res.status(403).json({ status: false, message: 'Account is banned' })
    return
  }

  const otp = await issueLoginOtp(user)
  await logActivity({
    createdBy: actorId(res),
    action: 'create',
    module: 'auth',
    subjectType: 'login_otp',
    subjectId: user.id,
    description: `Generated a login code for ${user.email}`,
    changes: { email: user.email },
  })

  res.status(200).json({
    status: true,
    message: 'Login code generated',
    data: {
      userId: user.id,
      email: user.email,
      otp,
      expiresInMinutes: OTP_TTL_MINUTES,
    },
  })
}

export const resendOtp = async (req: Request, res: Response): Promise<void> => {
  const email = String(req.body.email).toLowerCase()
  const user = await findUserByEmail(email)
  const expiresAt = user?.login_otp_expires_at ? new Date(user.login_otp_expires_at).getTime() : 0
  if (!user || !user.login_otp_hash || !expiresAt || expiresAt < Date.now()) {
    res.status(400).json({ status: false, message: 'Login again to request a code' })
    return
  }

  if (user.banned) {
    res.status(403).json({ status: false, message: 'Account is banned' })
    return
  }

  try {
    await sendLoginOtp(user)
  } catch (error) {
    if (respondOtpError(res, error)) return
    throw error
  }

  res.status(200).json({
    status: true,
    message: 'OTP sent to your email',
    data: {
      email: user.email,
      expiresInMinutes: OTP_TTL_MINUTES,
    },
  })
}

export const logout = async (_req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(res.locals.userId)
  if (!user) {
    res.status(401).json({ status: false, message: 'Invalid access token' })
    return
  }

  await endBreak(user)
  const attendance = await closeOpenAttendance(user)
  await user.update({ refresh_token: null, is_login: 0 })

  res.status(200).json({
    status: true,
    message: 'Logged out',
    data: {
      attendance: attendance ? toPublicAttendance(attendance) : null,
    },
  })
}

export const breakIn = async (_req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(res.locals.userId)
  if (!user) {
    res.status(401).json({ status: false, message: 'Invalid access token' })
    return
  }

  const existingBreak = await findOpenBreak(user)
  if (existingBreak) {
    res.status(409).json({ status: false, message: 'User is already on a break' })
    return
  }

  if (user.is_login !== 1) {
    res.status(400).json({ status: false, message: 'User is not logged in' })
    return
  }

  const attendance = await startBreak(user)
  await user.update({ is_login: 0 })

  res.status(200).json({
    status: true,
    message: 'Break started',
    data: {
      isLogin: false,
      attendance: toPublicAttendance(attendance),
    },
  })
}

export const breakOut = async (_req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(res.locals.userId)
  if (!user) {
    res.status(401).json({ status: false, message: 'Invalid access token' })
    return
  }

  const attendance = await endBreak(user)
  if (!attendance) {
    res.status(404).json({ status: false, message: 'No open break found' })
    return
  }

  await user.update({ is_login: 1 })

  res.status(200).json({
    status: true,
    message: 'Break ended',
    data: {
      isLogin: true,
      attendance: toPublicAttendance(attendance),
    },
  })
}

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not set')
  }

  let payload: RefreshPayload
  try {
    const decoded = jwt.verify(String(req.body.refreshToken), secret)
    if (typeof decoded === 'string' || decoded.type !== 'refresh' || !decoded.sub) {
      res.status(401).json({ status: false, message: 'Invalid refresh token' })
      return
    }
    payload = decoded as RefreshPayload
  } catch {
    res.status(401).json({ status: false, message: 'Invalid refresh token' })
    return
  }

  const user = await User.findByPk(payload.sub, {
    attributes: { include: ['refresh_token'] },
  })
  const incomingHash = hashToken(String(req.body.refreshToken))
  const storedHash = user?.refresh_token ?? ''
  const hashMatches = storedHash.length === incomingHash.length
    && crypto.timingSafeEqual(Buffer.from(storedHash), Buffer.from(incomingHash))

  if (!user || !hashMatches) {
    res.status(401).json({ status: false, message: 'Invalid refresh token' })
    return
  }

  if (user.banned) {
    res.status(403).json({ status: false, message: 'Account is banned' })
    return
  }

  res.status(200).json({
    status: true,
    message: 'Token refreshed',
    data: await issueSession(user),
  })
}
