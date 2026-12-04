import { RequestHandler } from 'express'
import { userHasPermission } from '../rbac/access'

export const requirePermission = (permission: string): RequestHandler => {
  return async (_req, res, next) => {
    const userId = Number(res.locals.userId)
    if (!userId) {
      res.status(401).json({ status: false, message: 'Access token is required' })
      return
    }

    const allowed = await userHasPermission(userId, permission)
    if (!allowed) {
      res.status(403).json({ status: false, message: 'You do not have permission to perform this action' })
      return
    }

    next()
  }
}
