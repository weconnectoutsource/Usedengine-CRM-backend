import { Request, Response } from 'express'
import { Op } from 'sequelize'
import { Category, Lead, User } from '../models'

const toPublicLead = (lead: Lead) => {
  const stage = lead.get('stage') as Category | null
  const salesRep = lead.get('salesRep') as User | null

  return {
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    mobile: lead.mobile,
    company: lead.company,
    city: lead.city,
    state: lead.state,
    source: lead.source,
    stageId: lead.stage_id,
    stage: stage ? stage.name : null,
    salesRepId: lead.sales_rep,
    salesRep: salesRep ? salesRep.name : null,
    year: lead.year,
    make: lead.make,
    model: lead.model,
    part: lead.partnew,
    leadValue: lead.lead_value,
    ratingStatus: lead.rating_status,
    createdAt: lead.createdAt,
  }
}

const leadInclude = [
  { model: Category, as: 'stage', attributes: ['id', 'name'] },
  { model: User, as: 'salesRep', attributes: ['id', 'name', 'email'] },
]

export const listLeads = async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const offset = (page - 1) * limit

  const where = search
    ? {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { phone: { [Op.iLike]: `%${search}%` } },
          { make: { [Op.iLike]: `%${search}%` } },
          { model: { [Op.iLike]: `%${search}%` } },
        ],
      }
    : undefined

  const { rows, count } = await Lead.findAndCountAll({
    where,
    include: leadInclude,
    limit,
    offset,
    order: [['id', 'DESC']],
    distinct: true,
  })

  res.status(200).json({
    status: true,
    message: 'Leads fetched',
    data: rows.map(toPublicLead),
    meta: { page, limit, total: count },
  })
}

export const getLead = async (req: Request, res: Response): Promise<void> => {
  const lead = await Lead.findByPk(Number(req.params.id), { include: leadInclude })
  if (!lead) {
    res.status(404).json({ status: false, message: 'Lead not found' })
    return
  }

  res.status(200).json({ status: true, message: 'Lead fetched', data: toPublicLead(lead) })
}
