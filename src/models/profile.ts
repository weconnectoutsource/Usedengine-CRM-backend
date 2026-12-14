import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Profile extends Model {
  declare id: number
  declare user_id: number
  declare company: number | null
  declare job_title: string
  declare phone: string | null
  declare mobile: string | null
  declare city: string | null
  declare country: string | null
  declare address: string
  declare state: string | null
  declare zip_code: string | null
  declare skype: string | null
  declare website: string | null
  declare twitter: string | null
  declare hourly_rate: string | number
  declare channels: string
  declare created_by: number | null
}

Profile.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    company: { type: DataTypes.INTEGER, allowNull: true },
    job_title: { type: DataTypes.STRING(191), allowNull: false, defaultValue: 'N/A' },
    phone: {
      type: DataTypes.STRING(32),
      allowNull: false,
      defaultValue: '-',
    },
    mobile: DataTypes.STRING(32),
    city: DataTypes.STRING(40),
    country: DataTypes.STRING(100),
    address: { type: DataTypes.STRING(64), allowNull: false, defaultValue: '-' },
    state: DataTypes.STRING(32),
    zip_code: DataTypes.STRING(32),
    skype: DataTypes.STRING(100),
    website: DataTypes.STRING(100),
    twitter: DataTypes.STRING(64),
    hourly_rate: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    channels: {
      type: DataTypes.STRING(191),
      allowNull: false,
      defaultValue: '["slack","mail","database","sms","whatsapp"]',
    },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    tableName: 'profiles',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
  }
)

export default Profile
