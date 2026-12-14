import express from 'express'
import { createUser, deleteUser, getUser, listUsers, updateUser } from '../controllers/userController'
import { requireAccessToken } from '../middleware/auth'
import { requireUserAdmin } from '../middleware/adminRole'
import {
  userCreateValidation,
  userListQueryValidation,
  userParamsValidation,
  userUpdateValidation,
} from '../validation/userValidation'
import { registerRoute } from './registerRoute'

const userRouter = express.Router()

registerRoute(userRouter, {
  method: 'get',
  path: '/',
  swaggerPath: '/users',
  handler: listUsers,
  middlewares: [requireAccessToken, requireUserAdmin],
  security: true,
  schema: { query: userListQueryValidation },
  summary: 'List CRM users',
  description: 'Admin and super admin only. Pass active 100 for active staff or 200 for inactive staff. Omit active to list every user.',
  tags: ['Users'],
  responses: {
    200: { description: 'Users fetched' },
    403: { description: 'Only admin and super admin can manage users' },
  },
})

registerRoute(userRouter, {
  method: 'post',
  path: '/',
  swaggerPath: '/users',
  handler: createUser,
  middlewares: [requireAccessToken, requireUserAdmin],
  security: true,
  schema: { body: userCreateValidation },
  summary: 'Create a CRM user',
  description:
    'Admin and super admin only. Stores the creator, profile, mail settings, targets, shift, and roles from the CRM user form. Passwords are hashed and left out of the activity log.',
  tags: ['Users'],
  responses: {
    201: { description: 'User created' },
    400: { description: 'Role not found' },
    401: { description: 'Invalid access token' },
    403: { description: 'Only admin and super admin can manage users' },
    409: { description: 'Username or email is already in use' },
  },
})

registerRoute(userRouter, {
  method: 'get',
  path: '/:id',
  swaggerPath: '/users/:id',
  handler: getUser,
  middlewares: [requireAccessToken, requireUserAdmin],
  security: true,
  schema: { params: userParamsValidation },
  summary: 'Get a CRM user',
  description: 'Admin and super admin only.',
  tags: ['Users'],
  responses: {
    200: { description: 'User fetched' },
    403: { description: 'Only admin and super admin can manage users' },
    404: { description: 'User not found' },
  },
})

registerRoute(userRouter, {
  method: 'patch',
  path: '/:id',
  swaggerPath: '/users/:id',
  handler: updateUser,
  middlewares: [requireAccessToken, requireUserAdmin],
  security: true,
  schema: { params: userParamsValidation, body: userUpdateValidation },
  summary: 'Update a CRM user',
  description:
    'Admin and super admin only. Omit password or IMAP password to keep the stored secret. Sending roles replaces the user roles. Shift time is 1 (7PM–4AM), 2 (8PM–5AM), 3 (9PM–6AM), or 4 (10PM–7AM). Active is 100 or 200.',
  tags: ['Users'],
  responses: {
    200: { description: 'User updated' },
    400: { description: 'Role not found' },
    403: { description: 'Only admin and super admin can manage users' },
    404: { description: 'User not found' },
    409: { description: 'Username or email is already in use' },
  },
})

registerRoute(userRouter, {
  method: 'delete',
  path: '/:id',
  swaggerPath: '/users/:id',
  handler: deleteUser,
  middlewares: [requireAccessToken, requireUserAdmin],
  security: true,
  schema: { params: userParamsValidation },
  summary: 'Delete a CRM user',
  description: 'Admin and super admin only. Soft-deletes the user and profile. An admin cannot delete their own account.',
  tags: ['Users'],
  responses: {
    200: { description: 'User deleted' },
    403: { description: 'Only admin and super admin can manage users, or the account is your own' },
    404: { description: 'User not found' },
  },
})

export { userRouter }
