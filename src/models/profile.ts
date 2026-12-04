import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database'

class Profile extends Model {
  declare id: number
  declare user_id: number
  declare phone: string | null
  declare mobile: string | null
  declare city: string | null
  declare country: string | null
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
    phone: {
      type: DataTypes.STRING(32),
      allowNull: false,
      defaultValue: '-',
    },
    mobile: DataTypes.STRING(32),
    city: DataTypes.STRING(40),
    country: DataTypes.STRING(100),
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
