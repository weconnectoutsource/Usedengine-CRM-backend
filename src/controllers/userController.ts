import bcrypt from 'bcrypt'
import { Request, Response } from 'express'
import { Op, UniqueConstraintError } from 'sequelize'
import { actorId, logActivity } from '../activity/logActivity'
import { User } from '../models'

const SALT_ROUNDS = 10

const toPublicUser = (user: User) => ({
  id: user.id,
  username: user.username,
  name: user.name,
  email: user.email,
  banned: user.banned,
  active: user.active,
  createdBy: user.created_by,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

export const listUsers = async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const offset = (page - 1) * limit

  const where = search
    ? {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { username: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
        ],
      }
    : undefined

  const { rows, count } = await User.findAndCountAll({
    where,
    limit,
    offset,
    order: [['id', 'ASC']],
  })

  res.status(200).json({
    status: true,
    message: 'Users fetched',
    data: rows.map(toPublicUser),
    meta: { page, limit, total: count },
  })
}

export const getUser = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(Number(req.params.id))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  res.status(200).json({ status: true, message: 'User fetched', data: toPublicUser(user) })
}

export const createUser = async (req: Request, res: Response): Promise<void> => {
  const creator = await User.findByPk(Number(res.locals.userId))
  if (!creator) {
    res.status(401).json({ status: false, message: 'Invalid access token' })
    return
  }

  try {
    const user = await User.create({
      username: String(req.body.username).trim(),
      name: req.body.name,
      email: String(req.body.email).toLowerCase(),
      password: await bcrypt.hash(String(req.body.password), SALT_ROUNDS),
      created_by: creator.id,
    })

    await logActivity({
      createdBy: creator.id,
      action: 'create',
      module: 'users',
      subjectType: 'user',
      subjectId: user.id,
      description: `Created user ${user.email}`,
      changes: { after: toPublicUser(user) },
    })

    res.status(201).json({ status: true, message: 'User created', data: toPublicUser(user) })
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      res.status(409).json({ status: false, message: 'Username or email is already in use' })
      return
    }
    throw error
  }
}

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(Number(req.params.id))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  try {
    const before = toPublicUser(user)
    await user.update({
      username: req.body.username ?? user.username,
      name: req.body.name === undefined ? user.name : req.body.name,
      email: req.body.email ? String(req.body.email).toLowerCase() : user.email,
      ...(req.body.password ? { password: await bcrypt.hash(String(req.body.password), SALT_ROUNDS) } : {}),
    })

    await logActivity({
      createdBy: actorId(res),
      action: 'update',
      module: 'users',
      subjectType: 'user',
      subjectId: user.id,
      description: `Updated user ${user.email}`,
      changes: { before, after: toPublicUser(user), passwordChanged: Boolean(req.body.password) },
    })

    res.status(200).json({ status: true, message: 'User updated', data: toPublicUser(user) })
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      res.status(409).json({ status: false, message: 'Username or email is already in use' })
      return
    }
    throw error
  }
}

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  const user = await User.findByPk(Number(req.params.id))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  const before = toPublicUser(user)
  await user.destroy()
  await logActivity({
    createdBy: actorId(res),
    action: 'delete',
    module: 'users',
    subjectType: 'user',
    subjectId: user.id,
    description: `Deleted user ${before.email}`,
    changes: { before },
  })

  res.status(200).json({ status: true, message: 'User deleted' })
}
