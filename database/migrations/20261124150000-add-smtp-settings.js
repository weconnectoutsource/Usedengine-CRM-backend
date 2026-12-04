'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('settings', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      section: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      key: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      value: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addIndex('settings', ['section', 'key'], {
      unique: true,
      name: 'settings_section_key_unique',
    });

    await queryInterface.addColumn('users', 'smtp_email', {
      type: Sequelize.STRING(191),
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'smtp_password', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'smtp_host', {
      type: Sequelize.STRING(191),
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'smtp_port', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('users', 'smtp_secure', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'smtp_secure');
    await queryInterface.removeColumn('users', 'smtp_port');
    await queryInterface.removeColumn('users', 'smtp_host');
    await queryInterface.removeColumn('users', 'smtp_password');
    await queryInterface.removeColumn('users', 'smtp_email');
    await queryInterface.removeIndex('settings', 'settings_section_key_unique');
    await queryInterface.dropTable('settings');
  },
};
