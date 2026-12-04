'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'created_by', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addIndex('users', ['created_by'], {
      name: 'users_created_by',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('users', 'users_created_by');
    await queryInterface.removeColumn('users', 'created_by');
  },
};
