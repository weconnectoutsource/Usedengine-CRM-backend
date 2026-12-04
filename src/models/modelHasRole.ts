import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

export const USER_MODEL_TYPE = 'Modules\\Users\\Entities\\User'

class ModelHasRole extends Model {
  declare role_id: number
  declare model_type: string
  declare model_id: number
}

ModelHasRole.init(
  {
    role_id: { type: DataTypes.INTEGER, primaryKey: true },
    model_type: { type: DataTypes.STRING(191), primaryKey: true },
    model_id: { type: DataTypes.BIGINT, primaryKey: true },
  },
  {
    sequelize,
    tableName: 'model_has_roles',
    freezeTableName: true,
    timestamps: false,
  }
)

export default ModelHasRole
