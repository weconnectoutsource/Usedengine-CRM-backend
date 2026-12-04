import { Request, Response } from 'express'
import { col, fn, Op, where } from 'sequelize'
import { actorId, logActivity } from '../activity/logActivity'
import { Category, Lead } from '../models'

const LEAD_SOURCE_MODULE = 'source'

const toPublicSource = (source: Category) => ({
  id: source.id,
  name: source.name,
  color: source.color,
  active: source.active === 1,
  order: source.sortOrder,
  description: source.description,
  pipeline: source.pipeline,
  createdBy: source.created_by,
})

const findLeadSource = (id: number) =>
  Category.findOne({ where: { id, module: LEAD_SOURCE_MODULE } })

const nameTaken = async (name: string, ignoreId?: number): Promise<boolean> => {
  const existing = await Category.findOne({
    where: {
      module: LEAD_SOURCE_MODULE,
      ...(ignoreId ? { id: { [Op.ne]: ignoreId } } : {}),
      [Op.and]: where(fn('LOWER', col('name')), name.toLowerCase()),
    },
  })
  return Boolean(existing)
}

const nextOrder = async (): Promise<number> => {
  const maxOrder = await Category.max('sortOrder', { where: { module: LEAD_SOURCE_MODULE } })
  return typeof maxOrder === 'number' ? maxOrder + 1 : 0
}

export const listLeadSources = async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const sources = await Category.findAll({
    where: {
      module: LEAD_SOURCE_MODULE,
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
    message: 'Lead sources fetched',
    data: sources.map(toPublicSource),
  })
}

export const getLeadSource = async (req: Request, res: Response): Promise<void> => {
  const source = await findLeadSource(Number(req.params.id))
  if (!source) {
    res.status(404).json({ status: false, message: 'Lead source not found' })
    return
  }

  res.status(200).json({ status: true, message: 'Lead source fetched', data: toPublicSource(source) })
}

export const createLeadSource = async (req: Request, res: Response): Promise<void> => {
  const name = String(req.body.name).trim()
  if (await nameTaken(name)) {
    res.status(409).json({ status: false, message: 'Lead source name is already in use' })
    return
  }

  const createdBy = actorId(res)
  const source = await Category.create({
    name,
    module: LEAD_SOURCE_MODULE,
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
    subjectType: 'lead_source',
    subjectId: source.id,
    description: `Created lead source ${source.name}`,
    changes: { after: toPublicSource(source) },
  })

  res.status(201).json({ status: true, message: 'Lead source created', data: toPublicSource(source) })
}

export const updateLeadSource = async (req: Request, res: Response): Promise<void> => {
  const source = await findLeadSource(Number(req.params.id))
  if (!source) {
    res.status(404).json({ status: false, message: 'Lead source not found' })
    return
  }

  const name = req.body.name === undefined ? source.name : String(req.body.name).trim()
  if (name && name.toLowerCase() !== (source.name || '').toLowerCase() && (await nameTaken(name, source.id))) {
    res.status(409).json({ status: false, message: 'Lead source name is already in use' })
    return
  }

  const before = toPublicSource(source)
  await source.update({
    name,
    color: req.body.color ?? source.color,
    active: req.body.active === undefined ? source.active : req.body.active ? 1 : 0,
    sortOrder: req.body.order === undefined ? source.sortOrder : req.body.order,
    description: req.body.description === undefined ? source.description : req.body.description || null,
    pipeline: req.body.pipeline === undefined ? source.pipeline : req.body.pipeline,
  })

  await logActivity({
    createdBy: actorId(res),
    action: 'update',
    module: 'settings',
    subjectType: 'lead_source',
    subjectId: source.id,
    description: `Updated lead source ${source.name}`,
    changes: { before, after: toPublicSource(source) },
  })

  res.status(200).json({ status: true, message: 'Lead source updated', data: toPublicSource(source) })
}

export const deleteLeadSource = async (req: Request, res: Response): Promise<void> => {
  const source = await findLeadSource(Number(req.params.id))
  if (!source) {
    res.status(404).json({ status: false, message: 'Lead source not found' })
    return
  }

  const leads = await Lead.count({ where: { source: source.id } })
  if (leads > 0) {
    res.status(409).json({
      status: false,
      message: 'Lead source is already assigned and cannot be deleted',
    })
    return
  }

  const before = toPublicSource(source)
  await source.destroy()
  await logActivity({
    createdBy: actorId(res),
    action: 'delete',
    module: 'settings',
    subjectType: 'lead_source',
    subjectId: source.id,
    description: `Deleted lead source ${before.name}`,
    changes: { before },
  })
  res.status(200).json({ status: true, message: 'Lead source deleted' })
}
