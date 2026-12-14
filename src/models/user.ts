import crypto from 'crypto'
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'
import Profile from './profile'

class User extends Model {
  declare id: number
  declare username: string
  declare email: string
  declare name: string | null
  declare password: string
  declare refresh_token: string | null
  declare banned: number
  declare active: number
  declare is_login: number
  declare created_by: number | null
  declare calendar_token: string
  declare locale: string
  declare ban_reason: string | null
  declare daily_target: number | null
  declare monthly_target: number | null
  declare daily_leads_quota: number | null
  declare shiftTime: number | null
  declare ip_status: number
  declare ringcentral_extension_id: string | null
  declare ringcentral_status: string | null
  declare is_on_call: number
  declare inmail_host: string | null
  declare in_mail_port: string | null
  declare inmail_encryption: string | null
  declare smtp_email: string | null
  declare smtp_password: string | null
  declare smtp_host: string | null
  declare smtp_port: number | null
  declare smtp_secure: boolean | null
  declare login_otp_hash: string | null
  declare login_otp_expires_at: Date | null
  declare login_otp_sent_at: Date | null
  declare login_otp_attempts: number
  declare createdAt: Date
  declare updatedAt: Date
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING(191),
      allowNull: false,
      unique: true,
    },
    email: {
      type: DataTypes.STRING(191),
      allowNull: false,
      unique: true,
    },
    name: {
      type: DataTypes.STRING(191),
      allowNull: true,
    },
    password: {
      type: DataTypes.STRING(191),
      allowNull: false,
    },
    refresh_token: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    banned: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    active: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 100,
    },
    is_login: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    calendar_token: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
    },
    locale: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'en',
    },
    ban_reason: { type: DataTypes.STRING(191), allowNull: true },
    daily_target: { type: DataTypes.INTEGER, allowNull: true },
    monthly_target: { type: DataTypes.INTEGER, allowNull: true },
    daily_leads_quota: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
    shiftTime: { type: DataTypes.INTEGER, allowNull: true },
    ip_status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    ringcentral_extension_id: { type: DataTypes.STRING(64), allowNull: true },
    ringcentral_status: { type: DataTypes.STRING(64), allowNull: true },
    is_on_call: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    inmail_host: { type: DataTypes.STRING(50), allowNull: true },
    in_mail_port: { type: DataTypes.STRING(50), allowNull: true },
    inmail_encryption: { type: DataTypes.STRING(50), allowNull: true },
    imap_host: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    imap_username: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    imap_password: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    mail_port: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    mail_driver: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    send_mail_port: { type: DataTypes.STRING(10), allowNull: false, defaultValue: '' },
    smtp_email: { type: DataTypes.STRING(191), allowNull: true },
    smtp_password: { type: DataTypes.TEXT, allowNull: true },
    smtp_host: { type: DataTypes.STRING(191), allowNull: true },
    smtp_port: { type: DataTypes.INTEGER, allowNull: true },
    smtp_secure: { type: DataTypes.BOOLEAN, allowNull: true },
    login_otp_hash: { type: DataTypes.STRING(64), allowNull: true },
    login_otp_expires_at: { type: DataTypes.DATE, allowNull: true },
    login_otp_sent_at: { type: DataTypes.DATE, allowNull: true },
    login_otp_attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  {
    sequelize,
    tableName: 'users',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
    defaultScope: {
      attributes: { exclude: ['password', 'imap_password', 'refresh_token', 'smtp_password', 'login_otp_hash'] },
    },
  }
)

User.beforeValidate((user) => {
  if (!user.calendar_token) {
    user.calendar_token = crypto.randomBytes(20).toString('hex').slice(0, 60)
  }
})

User.afterCreate(async (user) => {
  await Profile.create({ user_id: user.id, created_by: user.created_by ?? user.id })
})

export default User
