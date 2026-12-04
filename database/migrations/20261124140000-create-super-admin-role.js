'use strict';

const SETTINGS_PERMISSIONS = ['menu_settings', 'settings', 'settings_update'];

const ensureSuperAdmin = async (queryInterface) => {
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
};

const removeAdminSettings = async (queryInterface) => {
  await queryInterface.sequelize.query(
    `
    DELETE FROM role_permissions
    WHERE role_id IN (
      SELECT id FROM roles WHERE lower(name) = 'admin'
    )
    AND permission_id IN (
      SELECT id FROM permissions WHERE name IN (:names)
    )
  `,
    { replacements: { names: SETTINGS_PERMISSIONS } }
  );
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await ensureSuperAdmin(queryInterface);
    await removeAdminSettings(queryInterface);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      INSERT INTO role_permissions (permission_id, role_id)
      SELECT p.id, r.id
      FROM permissions p
      CROSS JOIN roles r
      WHERE lower(r.name) = 'admin'
        AND p.name IN ('menu_settings', 'settings', 'settings_update')
      ON CONFLICT (permission_id, role_id) DO NOTHING
    `);

    await queryInterface.sequelize.query(`
      DELETE FROM role_permissions
      WHERE role_id IN (
        SELECT id FROM roles WHERE lower(name) = 'super admin'
      )
    `);

    await queryInterface.sequelize.query(`
      DELETE FROM roles WHERE lower(name) = 'super admin'
    `);
  },
};
