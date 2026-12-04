import { Request, Response } from 'express'
import { fn, Op, where } from 'sequelize'
import { actorId, logActivity } from '../activity/logActivity'
import ModelHasRole, { USER_MODEL_TYPE } from '../models/modelHasRole'
import Permission from '../models/permission'
import Role from '../models/role'
import RolePermission from '../models/rolePermission'
import { User } from '../models'
import {
  ensureCatalogPermissions,
  getUserPermissionNames,
  getUserRoles,
  toPublicPermission,
} from '../rbac/access'
import { isProtectedRole, permissionModule, RBAC_PERMISSIONS } from '../rbac/catalog'

const rolePermissions = async (roleId: number): Promise<Permission[]> => {
  const links = await RolePermission.findAll({ where: { role_id: roleId } })
  if (links.length === 0) return []

  return Permission.findAll({
    where: {
      id: { [Op.in]: links.map((link) => link.permission_id) },
      name: { [Op.in]: RBAC_PERMISSIONS.map((item) => item.name) },
    },
    order: [['name', 'ASC']],
  })
}

const toPublicRole = async (role: Role) => ({
  id: role.id,
  name: role.name,
  guardName: role.guard_name,
  createdBy: role.created_by,
  permissions: (await rolePermissions(role.id)).map(toPublicPermission),
})

export const listModules = async (_req: Request, res: Response): Promise<void> => {
  const stored = await ensureCatalogPermissions()
  const byName = new Map(stored.map((permission) => [permission.name, permission]))
  const modules = ['dashboard', 'leads', 'orders', 'tickets', 'users', 'settings'].map((key) => ({
    key,
    permissions: RBAC_PERMISSIONS.filter((item) => item.module === key).map((item) =>
      toPublicPermission(byName.get(item.name) as Permission)
    ),
  }))

  res.status(200).json({ status: true, message: 'Modules fetched', data: modules })
}

export const myAccess = async (_req: Request, res: Response): Promise<void> => {
  const userId = Number(res.locals.userId)
  const roles = await getUserRoles(userId)
  const permissions = await getUserPermissionNames(userId)
  const modules = ['dashboard', 'leads', 'orders', 'tickets', 'users', 'settings'].filter((key) =>
    permissions.some((name) => permissionModule(name) === key && name.startsWith('menu_'))
  )

  res.status(200).json({
    status: true,
    message: 'Access fetched',
    data: {
      roles: roles.map((role) => ({ id: role.id, name: role.name })),
      permissions,
      modules,
    },
  })
}

export const listRoles = async (_req: Request, res: Response): Promise<void> => {
  const roles = await Role.findAll({ order: [['id', 'ASC']] })
  const data = []
  for (const role of roles) data.push(await toPublicRole(role))

  res.status(200).json({ status: true, message: 'Roles fetched', data })
}

export const createRole = async (req: Request, res: Response): Promise<void> => {
  const name = String(req.body.name).trim().toLowerCase()
  const existing = await Role.findOne({ where: where(fn('LOWER', Role.sequelize!.col('name')), name) })
  if (existing) {
    res.status(409).json({ status: false, message: 'Role name is already in use' })
    return
  }

  const createdBy = actorId(res)
  const role = await Role.create({ name, guard_name: 'web', created_by: createdBy })
  const data = await toPublicRole(role)
  await logActivity({
    createdBy,
    action: 'create',
    module: 'rbac',
    subjectType: 'role',
    subjectId: role.id,
    description: `Created role ${role.name}`,
    changes: { after: data },
  })
  res.status(201).json({ status: true, message: 'Role created', data })
}

export const updateRole = async (req: Request, res: Response): Promise<void> => {
  const role = await Role.findByPk(Number(req.params.id))
  if (!role) {
    res.status(404).json({ status: false, message: 'Role not found' })
    return
  }
  if (isProtectedRole(role.name)) {
    res.status(403).json({ status: false, message: 'Super admin, admin, and client roles cannot be changed' })
    return
  }

  const name = String(req.body.name).trim().toLowerCase()
  const existing = await Role.findOne({
    where: {
      id: { [Op.ne]: role.id },
      [Op.and]: where(fn('LOWER', Role.sequelize!.col('name')), name),
    },
  })
  if (existing) {
    res.status(409).json({ status: false, message: 'Role name is already in use' })
    return
  }

  const before = await toPublicRole(role)
  await role.update({ name })
  const data = await toPublicRole(role)
  await logActivity({
    createdBy: actorId(res),
    action: 'update',
    module: 'rbac',
    subjectType: 'role',
    subjectId: role.id,
    description: `Updated role ${role.name}`,
    changes: { before, after: data },
  })
  res.status(200).json({ status: true, message: 'Role updated', data })
}

export const deleteRole = async (req: Request, res: Response): Promise<void> => {
  const role = await Role.findByPk(Number(req.params.id))
  if (!role) {
    res.status(404).json({ status: false, message: 'Role not found' })
    return
  }
  if (isProtectedRole(role.name)) {
    res.status(403).json({ status: false, message: 'Super admin, admin, and client roles cannot be changed' })
    return
  }

  const assigned = await ModelHasRole.count({ where: { role_id: role.id } })
  if (assigned > 0) {
    res.status(409).json({ status: false, message: 'Role is already assigned to a user' })
    return
  }

  const before = await toPublicRole(role)
  await RolePermission.destroy({ where: { role_id: role.id } })
  await role.destroy()
  await logActivity({
    createdBy: actorId(res),
    action: 'delete',
    module: 'rbac',
    subjectType: 'role',
    subjectId: role.id,
    description: `Deleted role ${role.name}`,
    changes: { before },
  })
  res.status(200).json({ status: true, message: 'Role deleted' })
}

export const syncRolePermissions = async (req: Request, res: Response): Promise<void> => {
  const role = await Role.findByPk(Number(req.params.id))
  if (!role) {
    res.status(404).json({ status: false, message: 'Role not found' })
    return
  }
  if (isProtectedRole(role.name)) {
    res.status(403).json({ status: false, message: 'Super admin, admin, and client roles cannot be changed' })
    return
  }

  const catalog = await ensureCatalogPermissions()
  const selected = new Set<string>(req.body.permissions)
  const catalogIds = catalog.map((permission) => permission.id)

  await RolePermission.destroy({
    where: { role_id: role.id, permission_id: { [Op.in]: catalogIds } },
  })
  await RolePermission.bulkCreate(
    catalog
      .filter((permission) => selected.has(permission.name))
      .map((permission) => ({ role_id: role.id, permission_id: permission.id }))
  )

  const data = await toPublicRole(role)
  await logActivity({
    createdBy: actorId(res),
    action: 'update',
    module: 'rbac',
    subjectType: 'role_permissions',
    subjectId: role.id,
    description: `Updated permissions for role ${role.name}`,
    changes: { permissions: data.permissions.map((permission) => permission.name) },
  })

  res.status(200).json({ status: true, message: 'Role permissions updated', data })
}

export const assignUserRoles = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(Number(req.params.userId))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  const roleIds = [...new Set<number>(req.body.roleIds.map((id: number) => Number(id)))]
  const roles = await Role.findAll({ where: { id: { [Op.in]: roleIds.length ? roleIds : [0] } } })
  if (roles.length !== roleIds.length) {
    res.status(400).json({ status: false, message: 'One or more roles were not found' })
    return
  }

  await ModelHasRole.destroy({
    where: { model_id: user.id, model_type: USER_MODEL_TYPE },
  })
  if (roleIds.length > 0) {
    await ModelHasRole.bulkCreate(
      roleIds.map((roleId) => ({
        role_id: roleId,
        model_type: USER_MODEL_TYPE,
        model_id: user.id,
      }))
    )
  }

  const assigned = await getUserRoles(user.id)
  await logActivity({
    createdBy: actorId(res),
    action: 'update',
    module: 'rbac',
    subjectType: 'user_roles',
    subjectId: user.id,
    description: `Updated roles for user ${user.email}`,
    changes: { roles: assigned.map((role) => ({ id: role.id, name: role.name })) },
  })
  res.status(200).json({
    status: true,
    message: 'User roles updated',
    data: {
      userId: user.id,
      roles: assigned.map((role) => ({ id: role.id, name: role.name })),
    },
  })
}
