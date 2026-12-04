export type RbacModuleKey = 'dashboard' | 'leads' | 'orders' | 'tickets' | 'users' | 'settings'

export interface CatalogPermission {
  name: string
  description: string
  module: RbacModuleKey
}

export const RBAC_PERMISSIONS: CatalogPermission[] = [
  { module: 'dashboard', name: 'menu_home', description: 'Allow user to view the dashboard' },

  { module: 'leads', name: 'menu_leads', description: 'Allow user to view the leads menu' },
  { module: 'leads', name: 'leads_create', description: 'Allow user to create leads' },
  { module: 'leads', name: 'leads_update', description: 'Allow user to update leads' },
  { module: 'leads', name: 'leads_delete', description: 'Allow user to delete leads' },

  { module: 'orders', name: 'menu_clients', description: 'Allow user to view the orders menu' },
  { module: 'orders', name: 'clients_create', description: 'Allow user to create orders' },
  { module: 'orders', name: 'clients_update', description: 'Allow user to update orders' },
  { module: 'orders', name: 'clients_delete', description: 'Allow user to delete orders' },

  { module: 'tickets', name: 'menu_tickets', description: 'Allow user to view the tickets menu' },
  { module: 'tickets', name: 'tickets_create', description: 'Allow user to create tickets' },
  { module: 'tickets', name: 'tickets_update', description: 'Allow user to update tickets' },
  { module: 'tickets', name: 'tickets_delete', description: 'Allow user to delete tickets' },

  { module: 'users', name: 'menu_users', description: 'Allow user to view the users menu' },
  { module: 'users', name: 'users_create', description: 'Allow user to create users' },
  { module: 'users', name: 'users_update', description: 'Allow user to update users' },
  { module: 'users', name: 'users_delete', description: 'Allow user to delete users' },
  { module: 'users', name: 'roles_view_all', description: 'Allow user to view roles' },
  { module: 'users', name: 'roles_create', description: 'Allow user to create roles' },
  { module: 'users', name: 'roles_update', description: 'Allow user to update roles' },
  { module: 'users', name: 'roles_delete', description: 'Allow user to delete roles' },

  { module: 'settings', name: 'menu_settings', description: 'Allow user to view the settings menu' },
  { module: 'settings', name: 'settings', description: 'Allow user to modify settings' },
  { module: 'settings', name: 'settings_update', description: 'Allow user to update settings' },
]

export const RBAC_PERMISSION_NAMES = RBAC_PERMISSIONS.map((permission) => permission.name)

export const permissionModule = (name: string): RbacModuleKey | null =>
  RBAC_PERMISSIONS.find((permission) => permission.name === name)?.module ?? null

export const isProtectedRole = (name: string): boolean => {
  const normalized = name.toLowerCase()
  return normalized === 'super admin' || normalized === 'admin' || normalized === 'client'
}
