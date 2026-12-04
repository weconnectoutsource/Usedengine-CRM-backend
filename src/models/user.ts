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
