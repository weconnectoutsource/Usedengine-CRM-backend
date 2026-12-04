import express from 'express'
import { getLead, listLeads } from '../controllers/leadController'
import { requireAccessToken } from '../middleware/auth'
import { requirePermission } from '../middleware/permission'
import { leadListQueryValidation, leadParamsValidation } from '../validation/leadValidation'
import { registerRoute } from './registerRoute'

const leadRouter = express.Router()

registerRoute(leadRouter, {
  method: 'get',
  path: '/',
  swaggerPath: '/leads',
  handler: listLeads,
  middlewares: [requireAccessToken, requirePermission('menu_leads')],
  security: true,
  schema: { query: leadListQueryValidation },
  summary: 'List CRM leads',
  tags: ['Leads'],
  responses: { 200: { description: 'Leads fetched' } },
})

registerRoute(leadRouter, {
  method: 'get',
  path: '/:id',
  swaggerPath: '/leads/:id',
  handler: getLead,
  middlewares: [requireAccessToken, requirePermission('menu_leads')],
  security: true,
  schema: { params: leadParamsValidation },
  summary: 'Get a CRM lead',
  tags: ['Leads'],
  responses: {
    200: { description: 'Lead fetched' },
    404: { description: 'Lead not found' },
  },
})

export { leadRouter }
