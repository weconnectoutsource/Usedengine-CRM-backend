'use strict';

const SUPPORT_PERMISSIONS = [
  'menu_leads',
  'menu_clients',
  'menu_tickets',
  'tickets_create',
  'tickets_update',
  'tickets_delete',
  'tickets_reporter',
];

const PREVIOUS_SUPPORT_PERMISSIONS = [
  'leads_create',
  'leads_delete',
  'leads_update',
  'menu_leads',
  'menu_tickets',
  'tickets_create',
  'tickets_delete',
  'tickets_reporter',
  'tickets_update',
];

const replaceSupportPermissions = async (queryInterface, names) => {
  await queryInterface.sequelize.query(`
    DELETE FROM role_permissions
    WHERE role_id IN (SELECT id FROM roles WHERE lower(name) = 'support')
  `);

  await queryInterface.sequelize.query(
    `
    INSERT INTO role_permissions (permission_id, role_id)
    SELECT p.id, r.id
    FROM permissions p
    CROSS JOIN roles r
    WHERE lower(r.name) = 'support'
      AND p.name IN (:names)
    ON CONFLICT (permission_id, role_id) DO NOTHING
  `,
    { replacements: { names } }
  );
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await replaceSupportPermissions(queryInterface, SUPPORT_PERMISSIONS);
  },

  async down(queryInterface) {
    await replaceSupportPermissions(queryInterface, PREVIOUS_SUPPORT_PERMISSIONS);
  },
};
