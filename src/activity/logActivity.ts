import { Response } from 'express'
import Activity from '../models/activity'

export type ActivityAction = 'create' | 'update' | 'delete'

export interface ActivityInput {
  createdBy: number | null
  action: ActivityAction
  module: string
  subjectType: string
  subjectId?: number | null
  description: string
  changes?: Record<string, unknown> | null
}

export const actorId = (res: Response): number | null => {
  const id = Number(res.locals.userId)
  return Number.isInteger(id) && id > 0 ? id : null
}

export const logActivity = async (input: ActivityInput): Promise<void> => {
  await Activity.create({
    created_by: input.createdBy,
    action: input.action,
    module: input.module,
    subject_type: input.subjectType,
    subject_id: input.subjectId ?? null,
    description: input.description,
    changes: input.changes ?? null,
  })
}
