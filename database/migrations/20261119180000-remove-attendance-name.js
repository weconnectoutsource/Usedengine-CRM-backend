'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.removeColumn('attendances', 'name');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('attendances', 'name', {
      type: Sequelize.STRING(191),
      allowNull: true,
    });
  },
};
