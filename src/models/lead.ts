import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Lead extends Model {
  declare id: number
  declare name: string
  declare source: number | null
  declare stage_id: number | null
  declare company: string | null
  declare phone: string | null
  declare mobile: string | null
  declare email: string
  declare city: string | null
  declare state: string | null
  declare sales_rep: number | null
  declare created_by: number | null
  declare lead_value: string
  declare rating_status: string
  declare year: string
  declare make: string
  declare model: string
  declare partnew: string
  declare createdAt: Date
  declare updatedAt: Date
}

Lead.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: { type: DataTypes.STRING(100), allowNull: false },
    source: DataTypes.INTEGER,
    stage_id: DataTypes.INTEGER,
    company: DataTypes.STRING(191),
    phone: DataTypes.STRING(150),
    mobile: DataTypes.STRING(150),
    email: { type: DataTypes.STRING(191), allowNull: false },
    city: DataTypes.STRING(150),
    state: DataTypes.STRING(100),
    sales_rep: DataTypes.INTEGER,
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    lead_value: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
    rating_status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: 'cold' },
    year: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    make: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    model: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
    partnew: { type: DataTypes.STRING(50), allowNull: false, defaultValue: '' },
  },
  {
    sequelize,
    tableName: 'leads',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
  }
)

export default Lead
