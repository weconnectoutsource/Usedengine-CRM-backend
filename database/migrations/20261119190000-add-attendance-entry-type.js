'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('attendances', 'entry_type', {
      type: Sequelize.STRING(20),
      allowNull: false,
      defaultValue: 'session',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('attendances', 'entry_type');
  },
};
