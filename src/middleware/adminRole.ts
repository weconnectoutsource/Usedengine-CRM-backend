import { RequestHandler } from 'express'
import { getUserRoles } from '../rbac/access'

const ADMIN_ROLES = new Set(['admin', 'super admin'])

export const requireAdminRoleFor = (message: string): RequestHandler => async (_req, res, next) => {
  const userId = Number(res.locals.userId)
  if (!userId) {
    res.status(401).json({ status: false, message: 'Access token is required' })
    return
  }

  const roles = await getUserRoles(userId)
  const allowed = roles.some((role) => ADMIN_ROLES.has(role.name.toLowerCase()))
  if (!allowed) {
    res.status(403).json({ status: false, message })
    return
  }

  next()
}

export const requireAdminRole = requireAdminRoleFor('Only admin and super admin can generate a login code')

export const requireUserAdmin = requireAdminRoleFor('Only admin and super admin can manage users')
