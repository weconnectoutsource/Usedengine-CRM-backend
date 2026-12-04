import express from 'express'
import { listActivities } from '../controllers/activityController'
import {
  getMySmtpSettings,
  getRingCentralSettings,
  getSmtpSettings,
  updateMySmtpSettings,
  updateRingCentralSettings,
  updateSmtpSettings,
} from '../controllers/settingController'
import { createLeadSource, deleteLeadSource, getLeadSource, listLeadSources, updateLeadSource } from '../controllers/sourceController'
import { createLeadStage, deleteLeadStage, getLeadStage, listLeadStages, updateLeadStage } from '../controllers/stageController'
import { requireAccessToken } from '../middleware/auth'
import { requirePermission } from '../middleware/permission'
import { activityListQueryValidation } from '../validation/activityValidation'
import { mySmtpSettingsValidation, ringCentralSettingsValidation, smtpSettingsValidation } from '../validation/settingValidation'
import {
  sourceCreateValidation,
  sourceListQueryValidation,
  sourceParamsValidation,
  sourceUpdateValidation,
} from '../validation/sourceValidation'
import {
  stageCreateValidation,
  stageListQueryValidation,
  stageParamsValidation,
  stageUpdateValidation,
} from '../validation/stageValidation'
import { registerRoute } from './registerRoute'

const settingRouter = express.Router()

registerRoute(settingRouter, {
  method: 'get',
  path: '/smtp/me',
  swaggerPath: '/settings/smtp/me',
  handler: getMySmtpSettings,
  middlewares: [requireAccessToken],
  security: true,
  summary: 'Get the signed-in user SMTP email',
  tags: ['Settings'],
  responses: {
    200: { description: 'User SMTP settings fetched' },
    401: { description: 'Invalid access token' },
  },
})

registerRoute(settingRouter, {
  method: 'put',
  path: '/smtp/me',
  swaggerPath: '/settings/smtp/me',
  handler: updateMySmtpSettings,
  middlewares: [requireAccessToken],
  security: true,
  schema: { body: mySmtpSettingsValidation },
  summary: 'Save the signed-in user SMTP email and password',
  description: 'Password is stored encrypted and is not returned. Leave the host empty to send through the system SMTP server.',
  tags: ['Settings'],
  responses: {
    200: { description: 'User SMTP settings saved' },
    400: { description: 'SMTP password is required' },
    401: { description: 'Invalid access token' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/smtp',
  swaggerPath: '/settings/smtp',
  handler: getSmtpSettings,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  summary: 'Get the system SMTP account used by controllers',
  tags: ['Settings'],
  responses: {
    200: { description: 'System SMTP settings fetched' },
    403: { description: 'Missing menu_settings permission' },
  },
})

registerRoute(settingRouter, {
  method: 'put',
  path: '/smtp',
  swaggerPath: '/settings/smtp',
  handler: updateSmtpSettings,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { body: smtpSettingsValidation },
  summary: 'Save the system SMTP email and password',
  description: 'Controllers call sendMail without a user id to send from this account. The password is encrypted and is not returned.',
  tags: ['Settings'],
  responses: {
    200: { description: 'System SMTP settings saved' },
    400: { description: 'SMTP password is required' },
    403: { description: 'Missing settings_update permission' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/ringcentral',
  swaggerPath: '/settings/ringcentral',
  handler: getRingCentralSettings,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  summary: 'Get the RingCentral client id',
  description: 'The client secret and JWT are stored encrypted and are not returned.',
  tags: ['Settings'],
  responses: {
    200: { description: 'RingCentral settings fetched' },
    403: { description: 'Missing menu_settings permission' },
  },
})

registerRoute(settingRouter, {
  method: 'put',
  path: '/ringcentral',
  swaggerPath: '/settings/ringcentral',
  handler: updateRingCentralSettings,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { body: ringCentralSettingsValidation },
  summary: 'Save the RingCentral client id, client secret, and JWT',
  description: 'Leave the client secret or JWT empty to keep the saved value. Both are required the first time.',
  tags: ['Settings'],
  responses: {
    200: { description: 'RingCentral settings saved' },
    400: { description: 'RingCentral client secret or JWT is required' },
    403: { description: 'Missing settings_update permission' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/activities',
  swaggerPath: '/settings/activities',
  handler: listActivities,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  schema: { query: activityListQueryValidation },
  summary: 'List create, update, and delete activity',
  tags: ['Settings'],
  responses: {
    200: { description: 'Activities fetched' },
    403: { description: 'Missing menu_settings permission' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/lead-stages',
  swaggerPath: '/settings/lead-stages',
  handler: listLeadStages,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  schema: { query: stageListQueryValidation },
  summary: 'List lead stages',
  description: 'Lead stages are the categories stored with module leads, ordered the way they appear in the CRM.',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead stages fetched' },
    403: { description: 'Missing menu_settings permission' },
  },
})

registerRoute(settingRouter, {
  method: 'post',
  path: '/lead-stages',
  swaggerPath: '/settings/lead-stages',
  handler: createLeadStage,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { body: stageCreateValidation },
  summary: 'Create a lead stage',
  tags: ['Settings'],
  responses: {
    201: { description: 'Lead stage created' },
    403: { description: 'Missing settings_update permission' },
    409: { description: 'Lead stage name is already in use' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/lead-stages/:id',
  swaggerPath: '/settings/lead-stages/:id',
  handler: getLeadStage,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  schema: { params: stageParamsValidation },
  summary: 'Get a lead stage',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead stage fetched' },
    403: { description: 'Missing menu_settings permission' },
    404: { description: 'Lead stage not found' },
  },
})

registerRoute(settingRouter, {
  method: 'patch',
  path: '/lead-stages/:id',
  swaggerPath: '/settings/lead-stages/:id',
  handler: updateLeadStage,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { params: stageParamsValidation, body: stageUpdateValidation },
  summary: 'Update a lead stage',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead stage updated' },
    403: { description: 'Missing settings_update permission' },
    404: { description: 'Lead stage not found' },
    409: { description: 'Lead stage name is already in use' },
  },
})

registerRoute(settingRouter, {
  method: 'delete',
  path: '/lead-stages/:id',
  swaggerPath: '/settings/lead-stages/:id',
  handler: deleteLeadStage,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { params: stageParamsValidation },
  summary: 'Delete a lead stage that is not assigned',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead stage deleted' },
    403: { description: 'Missing settings_update permission' },
    404: { description: 'Lead stage not found' },
    409: { description: 'Lead stage is already assigned' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/lead-sources',
  swaggerPath: '/settings/lead-sources',
  handler: listLeadSources,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  schema: { query: sourceListQueryValidation },
  summary: 'List lead sources',
  description: 'Lead sources are the categories stored with module source, ordered the way they appear in the CRM.',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead sources fetched' },
    403: { description: 'Missing menu_settings permission' },
  },
})

registerRoute(settingRouter, {
  method: 'post',
  path: '/lead-sources',
  swaggerPath: '/settings/lead-sources',
  handler: createLeadSource,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { body: sourceCreateValidation },
  summary: 'Create a lead source',
  tags: ['Settings'],
  responses: {
    201: { description: 'Lead source created' },
    403: { description: 'Missing settings_update permission' },
    409: { description: 'Lead source name is already in use' },
  },
})

registerRoute(settingRouter, {
  method: 'get',
  path: '/lead-sources/:id',
  swaggerPath: '/settings/lead-sources/:id',
  handler: getLeadSource,
  middlewares: [requireAccessToken, requirePermission('menu_settings')],
  security: true,
  schema: { params: sourceParamsValidation },
  summary: 'Get a lead source',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead source fetched' },
    403: { description: 'Missing menu_settings permission' },
    404: { description: 'Lead source not found' },
  },
})

registerRoute(settingRouter, {
  method: 'patch',
  path: '/lead-sources/:id',
  swaggerPath: '/settings/lead-sources/:id',
  handler: updateLeadSource,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { params: sourceParamsValidation, body: sourceUpdateValidation },
  summary: 'Update a lead source',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead source updated' },
    403: { description: 'Missing settings_update permission' },
    404: { description: 'Lead source not found' },
    409: { description: 'Lead source name is already in use' },
  },
})

registerRoute(settingRouter, {
  method: 'delete',
  path: '/lead-sources/:id',
  swaggerPath: '/settings/lead-sources/:id',
  handler: deleteLeadSource,
  middlewares: [requireAccessToken, requirePermission('settings_update')],
  security: true,
  schema: { params: sourceParamsValidation },
  summary: 'Delete a lead source that is not assigned',
  tags: ['Settings'],
  responses: {
    200: { description: 'Lead source deleted' },
    403: { description: 'Missing settings_update permission' },
    404: { description: 'Lead source not found' },
    409: { description: 'Lead source is already assigned' },
  },
})

export { settingRouter }
