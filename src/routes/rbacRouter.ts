import express from 'express'
import {
  assignUserRoles,
  createRole,
  deleteRole,
  listModules,
  listRoles,
  myAccess,
  syncRolePermissions,
  updateRole,
} from '../controllers/rbacController'
import { requireAccessToken } from '../middleware/auth'
import { requirePermission } from '../middleware/permission'
import {
  roleCreateValidation,
  roleParamsValidation,
  rolePermissionsValidation,
  roleUpdateValidation,
  userRoleParamsValidation,
  userRolesValidation,
} from '../validation/rbacValidation'
import { registerRoute } from './registerRoute'

const rbacRouter = express.Router()

registerRoute(rbacRouter, {
  method: 'get',
  path: '/modules',
  swaggerPath: '/rbac/modules',
  handler: listModules,
  middlewares: [requireAccessToken],
  security: true,
  summary: 'List dashboard, leads, orders, tickets, users, and settings permissions',
  tags: ['RBAC'],
  responses: { 200: { description: 'Modules fetched' }, 401: { description: 'Access token is required' } },
})

registerRoute(rbacRouter, {
  method: 'get',
  path: '/me',
  swaggerPath: '/rbac/me',
  handler: myAccess,
  middlewares: [requireAccessToken],
  security: true,
  summary: 'Get the signed-in user roles and module access',
  tags: ['RBAC'],
  responses: { 200: { description: 'Access fetched' }, 401: { description: 'Access token is required' } },
})

registerRoute(rbacRouter, {
  method: 'get',
  path: '/roles',
  swaggerPath: '/rbac/roles',
  handler: listRoles,
  middlewares: [requireAccessToken, requirePermission('roles_view_all')],
  security: true,
  summary: 'List roles and their permissions for the allowed modules',
  tags: ['RBAC'],
  responses: {
    200: { description: 'Roles fetched' },
    403: { description: 'Missing roles_view_all permission' },
  },
})

registerRoute(rbacRouter, {
  method: 'post',
  path: '/roles',
  swaggerPath: '/rbac/roles',
  handler: createRole,
  middlewares: [requireAccessToken, requirePermission('roles_create')],
  security: true,
  schema: { body: roleCreateValidation },
  summary: 'Create a role',
  tags: ['RBAC'],
  responses: {
    201: { description: 'Role created' },
    403: { description: 'Missing roles_create permission' },
    409: { description: 'Role name is already in use' },
  },
})

registerRoute(rbacRouter, {
  method: 'patch',
  path: '/roles/:id',
  swaggerPath: '/rbac/roles/:id',
  handler: updateRole,
  middlewares: [requireAccessToken, requirePermission('roles_update')],
  security: true,
  schema: { params: roleParamsValidation, body: roleUpdateValidation },
  summary: 'Rename a role',
  tags: ['RBAC'],
  responses: {
    200: { description: 'Role updated' },
    403: { description: 'Super admin, admin, and client roles cannot be changed' },
    404: { description: 'Role not found' },
  },
})

registerRoute(rbacRouter, {
  method: 'put',
  path: '/roles/:id/permissions',
  swaggerPath: '/rbac/roles/:id/permissions',
  handler: syncRolePermissions,
  middlewares: [requireAccessToken, requirePermission('roles_update')],
  security: true,
  schema: { params: roleParamsValidation, body: rolePermissionsValidation },
  summary: 'Replace a role permissions for the six modules',
  tags: ['RBAC'],
  responses: {
    200: { description: 'Role permissions updated' },
    403: { description: 'Super admin, admin, and client roles cannot be changed' },
    404: { description: 'Role not found' },
  },
})

registerRoute(rbacRouter, {
  method: 'delete',
  path: '/roles/:id',
  swaggerPath: '/rbac/roles/:id',
  handler: deleteRole,
  middlewares: [requireAccessToken, requirePermission('roles_delete')],
  security: true,
  schema: { params: roleParamsValidation },
  summary: 'Delete a role that is not assigned',
  tags: ['RBAC'],
  responses: {
    200: { description: 'Role deleted' },
    403: { description: 'Super admin, admin, and client roles cannot be changed' },
    409: { description: 'Role is already assigned to a user' },
  },
})

registerRoute(rbacRouter, {
  method: 'put',
  path: '/users/:userId/roles',
  swaggerPath: '/rbac/users/:userId/roles',
  handler: assignUserRoles,
  middlewares: [requireAccessToken, requirePermission('users_update')],
  security: true,
  schema: { params: userRoleParamsValidation, body: userRolesValidation },
  summary: 'Replace the roles assigned to a user',
  tags: ['RBAC'],
  responses: {
    200: { description: 'User roles updated' },
    404: { description: 'User not found' },
  },
})

export { rbacRouter }
