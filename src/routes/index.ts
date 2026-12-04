import express, { Request, Response } from 'express'
import { authRouter } from './authRouter'
import { leadRouter } from './leadRouter'
import { mailRouter } from './mailRouter'
import { rbacRouter } from './rbacRouter'
import { registerRoute } from './registerRoute'
import { settingRouter } from './settingRouter'
import { userRouter } from './userRouter'

const router = express.Router()

registerRoute(router, {
  method: 'get',
  path: '/health-check',
  swaggerPath: '/health-check',
  handler: (_req: Request, res: Response) => {
    res.status(200).json({ status: true, message: 'Working Fine!' })
  },
  summary: 'Health check',
  tags: ['Health-check'],
  responses: { 200: { description: 'Service is running' } },
})

router.use('/auth', authRouter)
router.use('/users', userRouter)
router.use('/leads', leadRouter)
router.use('/rbac', rbacRouter)
router.use('/settings', settingRouter)
router.use('/mail', mailRouter)

export default router
