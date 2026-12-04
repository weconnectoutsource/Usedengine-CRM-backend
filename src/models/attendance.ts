import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Attendance extends Model {
  declare id: number
  declare user_id: number
  declare entry_type: string
  declare date: string
  declare login_time: Date
  declare logout_time: Date | null
  declare total_time: number | null
  declare created_by: number | null
  declare createdAt: Date
  declare updatedAt: Date
  declare deletedAt: Date | null
}

Attendance.init(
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
    entry_type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'session',
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    login_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    logout_time: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    total_time: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    sequelize,
    tableName: 'attendances',
    freezeTableName: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
  }
)

export default Attendance
