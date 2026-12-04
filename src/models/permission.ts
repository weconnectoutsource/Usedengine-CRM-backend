import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Permission extends Model {
  declare id: number
  declare name: string
  declare guard_name: string
  declare description: string
  declare created_by: number | null
  declare createdAt: Date | null
  declare updatedAt: Date | null
  declare deletedAt: Date | null
}

Permission.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(191), allowNull: false },
    guard_name: { type: DataTypes.STRING(191), allowNull: false, defaultValue: 'web' },
    description: { type: DataTypes.STRING(191), allowNull: false, defaultValue: '' },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    tableName: 'permissions',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
  }
)

export default Permission
