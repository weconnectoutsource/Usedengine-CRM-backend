import Activity from './activity'
import Attendance from './attendance'
import Category from './category'
import Lead from './lead'
import ModelHasRole from './modelHasRole'
import Permission from './permission'
import Profile from './profile'
import Role from './role'
import RolePermission from './rolePermission'
import Setting from './setting'
import User from './user'

User.belongsTo(User, { foreignKey: 'created_by', as: 'creator' })
User.hasMany(User, { foreignKey: 'created_by', as: 'createdUsers' })

Activity.belongsTo(User, { foreignKey: 'created_by', as: 'creator' })
User.hasMany(Activity, { foreignKey: 'created_by', as: 'activities' })

User.hasOne(Profile, { foreignKey: 'user_id', as: 'profile' })
Profile.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

User.hasMany(Attendance, { foreignKey: 'user_id', as: 'attendances' })
Attendance.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

Lead.belongsTo(Category, { foreignKey: 'stage_id', as: 'stage' })
Lead.belongsTo(User, { foreignKey: 'sales_rep', as: 'salesRep' })

Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  as: 'permissions',
})
Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  as: 'roles',
})

export { Activity, Attendance, Category, Lead, ModelHasRole, Permission, Profile, Role, RolePermission, Setting, User }
