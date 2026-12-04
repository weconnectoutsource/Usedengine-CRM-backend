import { Op } from 'sequelize'
import ModelHasRole, { USER_MODEL_TYPE } from '../models/modelHasRole'
import Permission from '../models/permission'
import Role from '../models/role'
import RolePermission from '../models/rolePermission'
import { permissionModule, RBAC_PERMISSION_NAMES, RBAC_PERMISSIONS } from './catalog'

export const ensureCatalogPermissions = async (): Promise<Permission[]> => {
  const existing = await Permission.findAll({
    where: { name: { [Op.in]: RBAC_PERMISSION_NAMES }, guard_name: 'web' },
    paranoid: false,
  })
  const byName = new Map(existing.map((permission) => [permission.name, permission]))

  for (const item of RBAC_PERMISSIONS) {
    const found = byName.get(item.name)
    if (found) {
      if (found.deletedAt) await found.restore()
      continue
    }
    const created = await Permission.create({
      name: item.name,
      guard_name: 'web',
      description: item.description,
    })
    byName.set(item.name, created)
  }

  return RBAC_PERMISSIONS.map((item) => byName.get(item.name) as Permission)
}

export const getUserPermissionNames = async (userId: number): Promise<string[]> => {
  const assignments = await ModelHasRole.findAll({
    where: { model_id: userId, model_type: USER_MODEL_TYPE },
  })
  if (assignments.length === 0) return []

  const links = await RolePermission.findAll({
    where: { role_id: { [Op.in]: assignments.map((assignment) => assignment.role_id) } },
  })
  if (links.length === 0) return []

  const permissions = await Permission.findAll({
    where: {
      id: { [Op.in]: links.map((link) => link.permission_id) },
      name: { [Op.in]: RBAC_PERMISSION_NAMES },
    },
  })

  return permissions.map((permission) => permission.name)
}

export const userHasPermission = async (userId: number, permission: string): Promise<boolean> => {
  const names = await getUserPermissionNames(userId)
  return names.includes(permission)
}

export const getUserRoles = async (userId: number): Promise<Role[]> => {
  const assignments = await ModelHasRole.findAll({
    where: { model_id: userId, model_type: USER_MODEL_TYPE },
  })
  if (assignments.length === 0) return []

  return Role.findAll({
    where: { id: { [Op.in]: assignments.map((assignment) => assignment.role_id) } },
    order: [['id', 'ASC']],
  })
}

export const toPublicPermission = (permission: Permission) => ({
  id: permission.id,
  name: permission.name,
  description: permission.description,
  module: permissionModule(permission.name),
})
