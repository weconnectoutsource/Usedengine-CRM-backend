import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Activity extends Model {
  declare id: number
  declare action: string
  declare module: string
  declare subject_type: string
  declare subject_id: number | null
  declare description: string
  declare changes: Record<string, unknown> | null
  declare created_by: number | null
  declare createdAt: Date
  declare updatedAt: Date
  declare deletedAt: Date | null
}

Activity.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    action: { type: DataTypes.STRING(20), allowNull: false },
    module: { type: DataTypes.STRING(50), allowNull: false },
    subject_type: { type: DataTypes.STRING(50), allowNull: false },
    subject_id: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    changes: { type: DataTypes.JSONB, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    tableName: 'activities',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
  }
)

export default Activity
