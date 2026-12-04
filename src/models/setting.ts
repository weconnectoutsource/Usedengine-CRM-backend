import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Setting extends Model {
  declare id: number
  declare section: string
  declare key: string
  declare value: string | null
  declare created_by: number | null
  declare createdAt: Date | null
  declare updatedAt: Date | null
  declare deletedAt: Date | null
}

Setting.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    section: { type: DataTypes.STRING(50), allowNull: false },
    key: { type: DataTypes.STRING(50), allowNull: false },
    value: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    tableName: 'settings',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
    indexes: [{ unique: true, fields: ['section', 'key'] }],
  }
)

export default Setting
