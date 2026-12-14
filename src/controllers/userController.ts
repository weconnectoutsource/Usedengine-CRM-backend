import bcrypt from 'bcrypt'
import { Request, Response } from 'express'
import { Op, UniqueConstraintError, WhereOptions } from 'sequelize'
import { actorId, logActivity } from '../activity/logActivity'
import ModelHasRole, { USER_MODEL_TYPE } from '../models/modelHasRole'
import Profile from '../models/profile'
import Role from '../models/role'
import { User } from '../models'

const SALT_ROUNDS = 10
const HIDDEN_ATTRIBUTES = ['password', 'refresh_token', 'smtp_password', 'login_otp_hash']

type PublicRole = { id: number; name: string }

const blank = (value: unknown): string => {
  if (value === undefined || value === null) return ''
  return String(value).trim()
}

const nullableText = (value: unknown): string | null => {
  const text = blank(value)
  return text === '' ? null : text
}

const parseChannels = (value: string | null | undefined): string[] => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value) as unknown
    return Array.isArray(parsed) ? parsed.map((item) => String(item)) : []
  } catch {
    return []
  }
}

const money = (value: string | number | null | undefined): number => {
  const amount = Number(value ?? 0)
  return Number.isFinite(amount) ? amount : 0
}

const toPublicProfile = (profile: Profile | null) => ({
  company: profile?.company ?? null,
  jobTitle: profile?.job_title ?? 'N/A',
  phone: profile?.phone ?? '-',
  mobile: profile?.mobile ?? null,
  address: profile?.address ?? '-',
  city: profile?.city ?? null,
  state: profile?.state ?? null,
  zipCode: profile?.zip_code ?? null,
  country: profile?.country ?? null,
  skype: profile?.skype ?? null,
  website: profile?.website ?? null,
  twitter: profile?.twitter ?? null,
  hourlyRate: money(profile?.hourly_rate),
  channels: parseChannels(profile?.channels),
})

const toPublicUser = (user: User, profile: Profile | null, roles: PublicRole[]) => ({
  id: user.id,
  username: user.username,
  name: user.name,
  email: user.email,
  locale: user.locale,
  banned: user.banned,
  banReason: user.ban_reason,
  active: user.active,
  ipStatus: user.ip_status,
  dailyTarget: user.daily_target,
  monthlyTarget: user.monthly_target,
  dailyLeadsQuota: user.daily_leads_quota,
  shiftTime: user.shiftTime,
  ringcentralExtensionId: user.ringcentral_extension_id,
  ringcentralStatus: user.ringcentral_status,
  isOnCall: user.is_on_call,
  imapHost: user.getDataValue('imap_host') ?? '',
  imapUsername: user.getDataValue('imap_username') ?? '',
  imapPasswordSet: Boolean(user.getDataValue('imap_password')),
  mailPort: user.getDataValue('mail_port') ?? '',
  mailDriver: user.getDataValue('mail_driver') ?? '',
  sendMailPort: user.getDataValue('send_mail_port') ?? '',
  inmailHost: user.inmail_host,
  inMailPort: user.in_mail_port,
  inmailEncryption: user.inmail_encryption,
  createdBy: user.created_by,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
  profile: toPublicProfile(profile),
  roles,
})

const readableUsers = () => User.unscoped()

const loadUser = (id: number) =>
  readableUsers().findByPk(id, { attributes: { exclude: HIDDEN_ATTRIBUTES } })

const loadProfiles = async (userIds: number[]): Promise<Map<number, Profile>> => {
  const map = new Map<number, Profile>()
  if (userIds.length === 0) return map
  const profiles = await Profile.findAll({ where: { user_id: { [Op.in]: userIds } } })
  for (const profile of profiles) map.set(profile.user_id, profile)
  return map
}

const loadRoles = async (userIds: number[]): Promise<Map<number, PublicRole[]>> => {
  const map = new Map<number, PublicRole[]>()
  for (const id of userIds) map.set(id, [])
  if (userIds.length === 0) return map

  const assignments = await ModelHasRole.findAll({
    where: { model_id: { [Op.in]: userIds }, model_type: USER_MODEL_TYPE },
  })
  const roleIds = [...new Set(assignments.map((assignment) => assignment.role_id))]
  const roles = roleIds.length ? await Role.findAll({ where: { id: { [Op.in]: roleIds } } }) : []
  const byId = new Map(roles.map((role) => [role.id, role]))

  for (const assignment of assignments) {
    const role = byId.get(assignment.role_id)
    if (!role) continue
    map.get(Number(assignment.model_id))?.push({ id: role.id, name: role.name })
  }
  return map
}

const present = async (user: User) => {
  const profiles = await loadProfiles([user.id])
  const roles = await loadRoles([user.id])
  return toPublicUser(user, profiles.get(user.id) ?? null, roles.get(user.id) ?? [])
}

const findRoles = async (names: string[]): Promise<{ roles: Role[] } | { error: string }> => {
  const normalized = [...new Set(names.map((name) => name.trim().toLowerCase()).filter(Boolean))]
  if (normalized.length === 0) return { roles: [] }

  const stored = await Role.findAll()
  const byName = new Map(stored.map((role) => [role.name.toLowerCase(), role]))
  const missing = normalized.filter((name) => !byName.has(name))
  if (missing.length > 0) return { error: `Role not found: ${missing.join(', ')}` }
  return { roles: normalized.map((name) => byName.get(name) as Role) }
}

const replaceRoles = async (userId: number, roles: Role[]): Promise<void> => {
  await ModelHasRole.destroy({ where: { model_id: userId, model_type: USER_MODEL_TYPE } })
  if (roles.length === 0) return
  await ModelHasRole.bulkCreate(
    roles.map((role) => ({
      role_id: role.id,
      model_type: USER_MODEL_TYPE,
      model_id: userId,
    }))
  )
}

const profileValues = (body: Request['body']): Record<string, unknown> => {
  const values: Record<string, unknown> = {}
  if (body.jobTitle !== undefined) values.job_title = blank(body.jobTitle) || 'N/A'
  if (body.mobile !== undefined) values.mobile = nullableText(body.mobile)
  if (body.phone !== undefined) values.phone = blank(body.phone) || '-'
  if (body.company !== undefined) values.company = body.company
  if (body.address !== undefined) values.address = blank(body.address) || '-'
  if (body.country !== undefined) values.country = nullableText(body.country)
  if (body.city !== undefined) values.city = nullableText(body.city)
  if (body.state !== undefined) values.state = nullableText(body.state)
  if (body.zipCode !== undefined) values.zip_code = nullableText(body.zipCode)
  if (body.website !== undefined) values.website = nullableText(body.website)
  if (body.twitter !== undefined) values.twitter = nullableText(body.twitter)
  if (body.skype !== undefined) values.skype = nullableText(body.skype)
  if (body.hourlyRate !== undefined) values.hourly_rate = body.hourlyRate
  if (body.channels !== undefined) values.channels = JSON.stringify(body.channels)
  return values
}

const saveProfile = async (user: User, body: Request['body']): Promise<void> => {
  const values = profileValues(body)
  if (Object.keys(values).length === 0) return

  const profile = await Profile.findOne({ where: { user_id: user.id } })
  if (profile) {
    await profile.update(values)
    return
  }
  await Profile.create({ user_id: user.id, created_by: user.created_by ?? user.id, ...values })
}

const userValues = (body: Request['body'], passwordHash?: string): Record<string, unknown> => {
  const values: Record<string, unknown> = {}
  if (body.username !== undefined) values.username = blank(body.username)
  if (body.name !== undefined) values.name = nullableText(body.name)
  if (body.email !== undefined) values.email = blank(body.email).toLowerCase()
  if (passwordHash) values.password = passwordHash
  if (body.locale !== undefined) values.locale = blank(body.locale) || 'en'
  if (body.imapHost !== undefined) values.imap_host = blank(body.imapHost)
  if (body.imapUsername !== undefined) values.imap_username = blank(body.imapUsername)
  if (body.imapPassword) values.imap_password = String(body.imapPassword)
  if (body.mailPort !== undefined) values.mail_port = blank(body.mailPort)
  if (body.mailDriver !== undefined) values.mail_driver = blank(body.mailDriver)
  if (body.sendMailPort !== undefined) values.send_mail_port = blank(body.sendMailPort)
  if (body.inmailHost !== undefined) values.inmail_host = nullableText(body.inmailHost)
  if (body.inMailPort !== undefined) values.in_mail_port = nullableText(body.inMailPort)
  if (body.inmailEncryption !== undefined) values.inmail_encryption = nullableText(body.inmailEncryption)
  if (body.dailyTarget !== undefined) values.daily_target = body.dailyTarget
  if (body.monthlyTarget !== undefined) values.monthly_target = body.monthlyTarget
  if (body.dailyLeadsQuota !== undefined) values.daily_leads_quota = body.dailyLeadsQuota
  if (body.ringcentralExtensionId !== undefined) values.ringcentral_extension_id = nullableText(body.ringcentralExtensionId)
  if (body.shiftTime !== undefined) values.shiftTime = body.shiftTime
  if (body.ipStatus !== undefined) values.ip_status = body.ipStatus
  if (body.active !== undefined) values.active = body.active
  if (body.banned !== undefined) values.banned = body.banned
  if (body.banReason !== undefined) values.ban_reason = nullableText(body.banReason)
  return values
}

const conflict = (res: Response): void => {
  res.status(409).json({ status: false, message: 'Username or email is already in use' })
}

export const listUsers = async (req: Request, res: Response): Promise<void> => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const active = req.query.active === undefined ? undefined : Number(req.query.active)
  const offset = (page - 1) * limit

  const where: WhereOptions = {}
  if (search) {
    Object.assign(where, {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { username: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ],
    })
  }
  if (active === 100 || active === 200) Object.assign(where, { active })

  const { rows, count } = await readableUsers().findAndCountAll({
    where,
    attributes: { exclude: HIDDEN_ATTRIBUTES },
    limit,
    offset,
    order: [['id', 'DESC']],
  })

  const userIds = rows.map((user) => user.id)
  const profiles = await loadProfiles(userIds)
  const roles = await loadRoles(userIds)

  res.status(200).json({
    status: true,
    message: 'Users fetched',
    data: rows.map((user) => toPublicUser(user, profiles.get(user.id) ?? null, roles.get(user.id) ?? [])),
    meta: { page, limit, total: count },
  })
}

export const getUser = async (req: Request, res: Response): Promise<void> => {
  const user = await loadUser(Number(req.params.id))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  res.status(200).json({ status: true, message: 'User fetched', data: await present(user) })
}

export const createUser = async (req: Request, res: Response): Promise<void> => {
  const creator = await User.findByPk(Number(res.locals.userId))
  if (!creator) {
    res.status(401).json({ status: false, message: 'Invalid access token' })
    return
  }

  const selected = Array.isArray(req.body.roles) ? await findRoles(req.body.roles) : { roles: [] as Role[] }
  if ('error' in selected) {
    res.status(400).json({ status: false, message: selected.error })
    return
  }

  try {
    const user = await User.create({
      ...userValues(req.body, await bcrypt.hash(String(req.body.password), SALT_ROUNDS)),
      created_by: creator.id,
    })
    await saveProfile(user, req.body)
    await replaceRoles(user.id, selected.roles)

    const data = await present(user)
    await logActivity({
      createdBy: creator.id,
      action: 'create',
      module: 'users',
      subjectType: 'user',
      subjectId: user.id,
      description: `Created user ${user.email}`,
      changes: { after: data },
    })

    res.status(201).json({ status: true, message: 'User created', data })
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      conflict(res)
      return
    }
    throw error
  }
}

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  const user = await loadUser(Number(req.params.id))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }

  const selected = Array.isArray(req.body.roles) ? await findRoles(req.body.roles) : null
  if (selected && 'error' in selected) {
    res.status(400).json({ status: false, message: selected.error })
    return
  }

  const passwordChanged = Boolean(req.body.password)
  const imapPasswordChanged = Boolean(req.body.imapPassword)

  try {
    const before = await present(user)
    const passwordHash = passwordChanged ? await bcrypt.hash(String(req.body.password), SALT_ROUNDS) : undefined
    await user.update(userValues(req.body, passwordHash))
    await saveProfile(user, req.body)
    if (selected && !('error' in selected)) await replaceRoles(user.id, selected.roles)

    const after = await present(user)
    await logActivity({
      createdBy: actorId(res),
      action: 'update',
      module: 'users',
      subjectType: 'user',
      subjectId: user.id,
      description: `Updated user ${user.email}`,
      changes: {
        before,
        after,
        ...(passwordChanged ? { passwordChanged: true } : {}),
        ...(imapPasswordChanged ? { imapPasswordChanged: true } : {}),
      },
    })

    res.status(200).json({ status: true, message: 'User updated', data: after })
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      conflict(res)
      return
    }
    throw error
  }
}

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  const user = await loadUser(Number(req.params.id))
  if (!user) {
    res.status(404).json({ status: false, message: 'User not found' })
    return
  }
  if (user.id === Number(res.locals.userId)) {
    res.status(403).json({ status: false, message: 'You cannot delete your own account' })
    return
  }

  const before = await present(user)
  const profile = await Profile.findOne({ where: { user_id: user.id } })
  if (profile) await profile.destroy()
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
