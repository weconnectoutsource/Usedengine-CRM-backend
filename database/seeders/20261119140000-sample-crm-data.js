'use strict';

const sample = require('./data/crm-sample.json');

const tableOrder = [
  'roles',
  'permissions',
  'role_permissions',
  'departments',
  'sub_departments',
  'categories',
  'status',
  'lost_stage',
  'yards',
  'countries',
  'users',
  'profiles',
  'model_has_roles',
  'leads',
  'clients',
];

/**
 * Sample rows from the existing Used Engine CRM.
 * User passwords are not copied. Every sample user logs in with Password@123.
 * Card numbers, CVV, bank details, mail passwords, and 2FA secrets are cleared.
 */
module.exports = {
  async up(queryInterface) {
    for (const table of tableOrder) {
      const rows = sample[table];
      if (rows && rows.length > 0) {
        await queryInterface.bulkInsert(table, rows);
      }
    }

    await queryInterface.sequelize.query(`
      SELECT setval(
        pg_get_serial_sequence('roles', 'id'),
        COALESCE((SELECT MAX(id) FROM roles), 1)
      )
    `);

    await queryInterface.sequelize.query(`
      INSERT INTO roles (name, guard_name, created_at, updated_at)
      SELECT 'super admin', 'web', NOW(), NOW()
      WHERE NOT EXISTS (
        SELECT 1 FROM roles WHERE lower(name) = 'super admin'
      )
    `);

    await queryInterface.sequelize.query(`
      INSERT INTO role_permissions (permission_id, role_id)
      SELECT p.id, r.id
      FROM permissions p
      CROSS JOIN roles r
      WHERE lower(r.name) = 'super admin'
      ON CONFLICT (permission_id, role_id) DO NOTHING
    `);

    await queryInterface.sequelize.query(`
      DELETE FROM role_permissions
      WHERE role_id IN (SELECT id FROM roles WHERE lower(name) = 'admin')
        AND permission_id IN (
          SELECT id FROM permissions
          WHERE name IN ('menu_settings', 'settings', 'settings_update')
        )
    `);

    await queryInterface.sequelize.query(`
      DELETE FROM role_permissions
      WHERE role_id IN (SELECT id FROM roles WHERE lower(name) = 'support')
    `);

    await queryInterface.sequelize.query(`
      INSERT INTO role_permissions (permission_id, role_id)
      SELECT p.id, r.id
      FROM permissions p
      CROSS JOIN roles r
      WHERE lower(r.name) = 'support'
        AND p.name IN (
          'menu_leads',
          'menu_clients',
          'menu_tickets',
          'tickets_create',
          'tickets_update',
          'tickets_delete',
          'tickets_reporter'
        )
      ON CONFLICT (permission_id, role_id) DO NOTHING
    `);
  },

  async down(queryInterface) {
    for (const table of [...tableOrder].reverse()) {
      await queryInterface.bulkDelete(table, null, {});
    }
  },
};
