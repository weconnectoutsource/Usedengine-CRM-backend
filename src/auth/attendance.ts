import { logActivity } from '../activity/logActivity'
import { User } from '../models'
import Attendance from '../models/attendance'

const localDate = (value: Date): string => {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const secondsBetween = (start: Date, end: Date): number =>
  Math.max(0, Math.floor((end.getTime() - new Date(start).getTime()) / 1000))

export const toPublicAttendance = (attendance: Attendance) => ({
  id: attendance.id,
  userId: attendance.user_id,
  entryType: attendance.entry_type,
  date: attendance.date,
  loginTime: attendance.login_time,
  logoutTime: attendance.logout_time,
  totalTime: attendance.total_time,
})

const closeAttendance = async (attendance: Attendance, logoutTime: Date): Promise<Attendance> => {
  const before = toPublicAttendance(attendance)
  await attendance.update({
    logout_time: logoutTime,
    total_time: secondsBetween(attendance.login_time, logoutTime),
  })
  await logActivity({
    createdBy: attendance.user_id,
    action: 'update',
    module: 'attendance',
    subjectType: 'attendance',
    subjectId: attendance.id,
    description: `Closed ${attendance.entry_type} attendance`,
    changes: { before, after: toPublicAttendance(attendance) },
  })
  return attendance
}

const findOpenEntry = (userId: number, entryType: 'session' | 'break') =>
  Attendance.findOne({
    where: { user_id: userId, logout_time: null, entry_type: entryType },
    order: [['id', 'DESC']],
  })

export const openAttendance = async (user: User): Promise<Attendance> => {
  const now = new Date()
  const openEntries = await Attendance.findAll({
    where: { user_id: user.id, logout_time: null },
  })

  for (const entry of openEntries) {
    await closeAttendance(entry, now)
  }

  const attendance = await Attendance.create({
    user_id: user.id,
    entry_type: 'session',
    date: localDate(now),
    login_time: now,
    created_by: user.id,
  })
  await logActivity({
    createdBy: user.id,
    action: 'create',
    module: 'attendance',
    subjectType: 'attendance',
    subjectId: attendance.id,
    description: 'Opened attendance session',
    changes: { after: toPublicAttendance(attendance) },
  })
  return attendance
}

export const closeOpenAttendance = async (user: User): Promise<Attendance | null> => {
  const attendance = await findOpenEntry(user.id, 'session')
  if (!attendance) return null
  return closeAttendance(attendance, new Date())
}

export const findOpenBreak = (user: User): Promise<Attendance | null> => findOpenEntry(user.id, 'break')

export const startBreak = async (user: User): Promise<Attendance> => {
  const now = new Date()
  const openBreak = await findOpenEntry(user.id, 'break')
  if (openBreak) {
    return openBreak
  }

  const attendance = await Attendance.create({
    user_id: user.id,
    entry_type: 'break',
    date: localDate(now),
    login_time: now,
    created_by: user.id,
  })
  await logActivity({
    createdBy: user.id,
    action: 'create',
    module: 'attendance',
    subjectType: 'attendance',
    subjectId: attendance.id,
    description: 'Started a break',
    changes: { after: toPublicAttendance(attendance) },
  })
  return attendance
}

export const endBreak = async (user: User): Promise<Attendance | null> => {
  const attendance = await findOpenEntry(user.id, 'break')
  if (!attendance) return null
  return closeAttendance(attendance, new Date())
}
