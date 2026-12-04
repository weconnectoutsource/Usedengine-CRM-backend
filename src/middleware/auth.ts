import { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'

export const requireAccessToken: RequestHandler = (req, res, next) => {
  const secret = process.env.JWT_SECRET
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''

  if (!secret || !token) {
    res.status(401).json({ status: false, message: 'Access token is required' })
    return
  }

  try {
    const decoded = jwt.verify(token, secret)
    if (typeof decoded === 'string' || decoded.type !== 'access' || !decoded.sub) {
      res.status(401).json({ status: false, message: 'Invalid access token' })
      return
    }
    res.locals.userId = Number(decoded.sub)
    next()
  } catch {
    res.status(401).json({ status: false, message: 'Invalid access token' })
  }
}
