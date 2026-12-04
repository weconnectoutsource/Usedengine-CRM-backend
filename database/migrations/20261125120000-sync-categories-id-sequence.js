'use strict';

const syncCategoriesSequence = async (queryInterface) => {
  await queryInterface.sequelize.query(`
    SELECT setval(
      pg_get_serial_sequence('categories', 'id'),
      COALESCE((SELECT MAX(id) FROM categories), 1)
    )
  `);
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await syncCategoriesSequence(queryInterface);
  },

  async down(queryInterface) {
    await syncCategoriesSequence(queryInterface);
  },
};
