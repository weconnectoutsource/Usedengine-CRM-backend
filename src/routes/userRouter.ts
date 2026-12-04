import express from 'express'
import { createUser, deleteUser, getUser, listUsers, updateUser } from '../controllers/userController'
import { requireAccessToken } from '../middleware/auth'
import { requirePermission } from '../middleware/permission'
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
  middlewares: [requireAccessToken, requirePermission('menu_users')],
  security: true,
  schema: { query: userListQueryValidation },
  summary: 'List CRM users',
  tags: ['Users'],
  responses: { 200: { description: 'Users fetched' } },
})

registerRoute(userRouter, {
  method: 'post',
  path: '/',
  swaggerPath: '/users',
  handler: createUser,
  middlewares: [requireAccessToken, requirePermission('users_create')],
  security: true,
  schema: { body: userCreateValidation },
  summary: 'Create a CRM user and store the creator id',
  tags: ['Users'],
  responses: {
    201: { description: 'User created' },
    401: { description: 'Invalid access token' },
    409: { description: 'Username or email is already in use' },
  },
})

registerRoute(userRouter, {
  method: 'get',
  path: '/:id',
  swaggerPath: '/users/:id',
  handler: getUser,
  middlewares: [requireAccessToken, requirePermission('menu_users')],
  security: true,
  schema: { params: userParamsValidation },
  summary: 'Get a CRM user',
  tags: ['Users'],
  responses: {
    200: { description: 'User fetched' },
    404: { description: 'User not found' },
  },
})

registerRoute(userRouter, {
  method: 'patch',
  path: '/:id',
  swaggerPath: '/users/:id',
  handler: updateUser,
  middlewares: [requireAccessToken, requirePermission('users_update')],
  security: true,
  schema: { params: userParamsValidation, body: userUpdateValidation },
  summary: 'Update a CRM user',
  tags: ['Users'],
  responses: {
    200: { description: 'User updated' },
    404: { description: 'User not found' },
    409: { description: 'Username or email is already in use' },
  },
})

registerRoute(userRouter, {
  method: 'delete',
  path: '/:id',
  swaggerPath: '/users/:id',
  handler: deleteUser,
  middlewares: [requireAccessToken, requirePermission('users_delete')],
  security: true,
  schema: { params: userParamsValidation },
  summary: 'Delete a CRM user',
  tags: ['Users'],
  responses: {
    200: { description: 'User deleted' },
    404: { description: 'User not found' },
  },
})

export { userRouter }
