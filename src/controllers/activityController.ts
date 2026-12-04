import { Request, Response } from 'express'
import { Activity, User } from '../models'

const toPublicActivity = (activity: Activity) => {
  const creator = activity.get('creator') as User | null
  return {
    id: activity.id,
    action: activity.action,
    module: activity.module,
    subjectType: activity.subject_type,
    subjectId: activity.subject_id,
    description: activity.description,
    changes: activity.changes,
    createdBy: activity.created_by,
    creator: creator ? { id: creator.id, name: creator.name, email: creator.email } : null,
    createdAt: activity.createdAt,
  }
}

export const listActivities = async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const offset = (page - 1) * limit
  const moduleName = typeof req.query.module === 'string' ? req.query.module.trim() : ''
  const action = typeof req.query.action === 'string' ? req.query.action.trim() : ''
  const subjectType = typeof req.query.subjectType === 'string' ? req.query.subjectType.trim() : ''

  const { rows, count } = await Activity.findAndCountAll({
    where: {
      ...(moduleName ? { module: moduleName } : {}),
      ...(action ? { action } : {}),
      ...(subjectType ? { subject_type: subjectType } : {}),
    },
    include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
    order: [['id', 'DESC']],
    limit,
    offset,
    distinct: true,
  })

  res.status(200).json({
    status: true,
    message: 'Activities fetched',
    data: rows.map(toPublicActivity),
    meta: { page, limit, total: count },
  })
}
