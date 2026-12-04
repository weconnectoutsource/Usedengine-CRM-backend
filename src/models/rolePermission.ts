import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class RolePermission extends Model {
  declare permission_id: number
  declare role_id: number
}

RolePermission.init(
  {
    permission_id: { type: DataTypes.INTEGER, primaryKey: true },
    role_id: { type: DataTypes.INTEGER, primaryKey: true },
  },
  {
    sequelize,
    tableName: 'role_permissions',
    freezeTableName: true,
    timestamps: false,
  }
)

export default RolePermission
