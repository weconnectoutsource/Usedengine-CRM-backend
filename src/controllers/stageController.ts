import { Request, Response } from 'express'
import { col, fn, Op, QueryTypes, where } from 'sequelize'
import { actorId, logActivity } from '../activity/logActivity'
import { sequelize } from '../config/database'
import { Category, Lead } from '../models'

const LEAD_STAGE_MODULE = 'leads'

const toPublicStage = (stage: Category) => ({
  id: stage.id,
  name: stage.name,
  color: stage.color,
  active: stage.active === 1,
  order: stage.sortOrder,
  description: stage.description,
  pipeline: stage.pipeline,
  createdBy: stage.created_by,
})

const findLeadStage = (id: number) =>
  Category.findOne({ where: { id, module: LEAD_STAGE_MODULE } })

const nameTaken = async (name: string, ignoreId?: number): Promise<boolean> => {
  const existing = await Category.findOne({
    where: {
      module: LEAD_STAGE_MODULE,
      ...(ignoreId ? { id: { [Op.ne]: ignoreId } } : {}),
      [Op.and]: where(fn('LOWER', col('name')), name.toLowerCase()),
    },
  })
  return Boolean(existing)
}

const nextOrder = async (): Promise<number> => {
  const maxOrder = await Category.max('sortOrder', { where: { module: LEAD_STAGE_MODULE } })
  return typeof maxOrder === 'number' ? maxOrder + 1 : 0
}

const stageUsage = async (id: number): Promise<{ leads: number; clients: number }> => {
  const leads = await Lead.count({ where: { stage_id: id } })
  const rows = await sequelize.query<{ clients: number }>(
    'SELECT COUNT(*)::int AS clients FROM clients WHERE stage_id = :id AND deleted_at IS NULL',
    { replacements: { id }, type: QueryTypes.SELECT }
  )
  return { leads, clients: rows[0]?.clients ?? 0 }
}

export const listLeadStages = async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const stages = await Category.findAll({
    where: {
      module: LEAD_STAGE_MODULE,
      ...(req.query.active === undefined ? {} : { active: req.query.active ? 1 : 0 }),
      ...(search ? { name: { [Op.iLike]: `%${search}%` } } : {}),
    },
    order: [
      ['sortOrder', 'ASC'],
      ['id', 'ASC'],
    ],
  })

  res.status(200).json({
    status: true,
    message: 'Lead stages fetched',
    data: stages.map(toPublicStage),
  })
}

export const getLeadStage = async (req: Request, res: Response): Promise<void> => {
  const stage = await findLeadStage(Number(req.params.id))
  if (!stage) {
    res.status(404).json({ status: false, message: 'Lead stage not found' })
    return
  }

  res.status(200).json({ status: true, message: 'Lead stage fetched', data: toPublicStage(stage) })
}

export const createLeadStage = async (req: Request, res: Response): Promise<void> => {
  const name = String(req.body.name).trim()
  if (await nameTaken(name)) {
    res.status(409).json({ status: false, message: 'Lead stage name is already in use' })
    return
  }

  const createdBy = actorId(res)
  const stage = await Category.create({
    name,
    module: LEAD_STAGE_MODULE,
    color: req.body.color || 'info',
    active: req.body.active === false ? 0 : 1,
    sortOrder: req.body.order === undefined || req.body.order === null ? await nextOrder() : req.body.order,
    description: req.body.description || null,
    pipeline: req.body.pipeline ?? null,
    created_by: createdBy,
  })

  await logActivity({
    createdBy,
    action: 'create',
    module: 'settings',
    subjectType: 'lead_stage',
    subjectId: stage.id,
    description: `Created lead stage ${stage.name}`,
    changes: { after: toPublicStage(stage) },
  })

  res.status(201).json({ status: true, message: 'Lead stage created', data: toPublicStage(stage) })
}

export const updateLeadStage = async (req: Request, res: Response): Promise<void> => {
  const stage = await findLeadStage(Number(req.params.id))
  if (!stage) {
    res.status(404).json({ status: false, message: 'Lead stage not found' })
    return
  }

  const name = req.body.name === undefined ? stage.name : String(req.body.name).trim()
  if (name && name.toLowerCase() !== (stage.name || '').toLowerCase() && (await nameTaken(name, stage.id))) {
    res.status(409).json({ status: false, message: 'Lead stage name is already in use' })
    return
  }

  const before = toPublicStage(stage)
  await stage.update({
    name,
    color: req.body.color ?? stage.color,
    active: req.body.active === undefined ? stage.active : req.body.active ? 1 : 0,
    sortOrder: req.body.order === undefined ? stage.sortOrder : req.body.order,
    description: req.body.description === undefined ? stage.description : req.body.description || null,
    pipeline: req.body.pipeline === undefined ? stage.pipeline : req.body.pipeline,
  })

  await logActivity({
    createdBy: actorId(res),
    action: 'update',
    module: 'settings',
    subjectType: 'lead_stage',
    subjectId: stage.id,
    description: `Updated lead stage ${stage.name}`,
    changes: { before, after: toPublicStage(stage) },
  })

  res.status(200).json({ status: true, message: 'Lead stage updated', data: toPublicStage(stage) })
}

export const deleteLeadStage = async (req: Request, res: Response): Promise<void> => {
  const stage = await findLeadStage(Number(req.params.id))
  if (!stage) {
    res.status(404).json({ status: false, message: 'Lead stage not found' })
    return
  }

  const usage = await stageUsage(stage.id)
  if (usage.leads > 0 || usage.clients > 0) {
    res.status(409).json({
      status: false,
      message: 'Lead stage is already assigned and cannot be deleted',
    })
    return
  }

  const before = toPublicStage(stage)
  await stage.destroy()
  await logActivity({
    createdBy: actorId(res),
    action: 'delete',
    module: 'settings',
    subjectType: 'lead_stage',
    subjectId: stage.id,
    description: `Deleted lead stage ${before.name}`,
    changes: { before },
  })
  res.status(200).json({ status: true, message: 'Lead stage deleted' })
}
