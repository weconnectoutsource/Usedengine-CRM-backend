import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Category extends Model {
  declare id: number
  declare name: string | null
  declare module: string
  declare color: string
  declare active: number
  declare sortOrder: number | null
  declare description: string | null
  declare pipeline: number | null
  declare created_by: number | null
  declare deletedAt: Date | null
}

Category.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: DataTypes.STRING(191),
    module: {
      type: DataTypes.STRING(32),
      allowNull: false,
      defaultValue: 'leads',
    },
    color: {
      type: DataTypes.STRING(32),
      allowNull: false,
      defaultValue: 'info',
    },
    active: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'order',
    },
    description: DataTypes.TEXT,
    pipeline: DataTypes.INTEGER,
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    tableName: 'categories',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
  }
)

export default Category
