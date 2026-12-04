'use strict';

const skipTables = new Set(['SequelizeMeta', 'sequelize_meta', 'spatial_ref_sys', 'activities']);
const keepDeletedAt = new Set(['users', 'profiles', 'leads', 'clients']);
const keepCreatedBy = new Set(['users']);

const tableName = (table) => (typeof table === 'string' ? table : table.tableName || table.table_name);

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('activities', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      action: { type: Sequelize.STRING(20), allowNull: false },
      module: { type: Sequelize.STRING(50), allowNull: false },
      subject_type: { type: Sequelize.STRING(50), allowNull: false },
      subject_id: { type: Sequelize.INTEGER, allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: false },
      changes: { type: Sequelize.JSONB, allowNull: true },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      created_at: { type: Sequelize.DATE, allowNull: true },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex('activities', ['module', 'action'], { name: 'activities_module_action' });
    await queryInterface.addIndex('activities', ['subject_type', 'subject_id'], { name: 'activities_subject' });
    await queryInterface.addIndex('activities', ['created_by'], { name: 'activities_created_by' });

    const tables = await queryInterface.showAllTables();
    for (const table of tables) {
      const name = tableName(table);
      if (!name || skipTables.has(name)) continue;

      const columns = await queryInterface.describeTable(name);
      if (!columns.created_by) {
        await queryInterface.addColumn(name, 'created_by', {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL',
        });
      }
      if (!columns.deleted_at) {
        await queryInterface.addColumn(name, 'deleted_at', {
          type: Sequelize.DATE,
          allowNull: true,
        });
      }
      if (name === 'categories') {
        if (!columns.created_at) {
          await queryInterface.addColumn(name, 'created_at', { type: Sequelize.DATE, allowNull: true });
        }
        if (!columns.updated_at) {
          await queryInterface.addColumn(name, 'updated_at', { type: Sequelize.DATE, allowNull: true });
        }
      }
    }
  },

  async down(queryInterface) {
    const tables = await queryInterface.showAllTables();
    for (const table of tables) {
      const name = tableName(table);
      if (!name || skipTables.has(name)) continue;

      const columns = await queryInterface.describeTable(name);
      if (columns.deleted_at && !keepDeletedAt.has(name)) {
        await queryInterface.removeColumn(name, 'deleted_at');
      }
      if (columns.created_by && !keepCreatedBy.has(name)) {
        await queryInterface.removeColumn(name, 'created_by');
      }
      if (name === 'categories') {
        if (columns.created_at) await queryInterface.removeColumn(name, 'created_at');
        if (columns.updated_at) await queryInterface.removeColumn(name, 'updated_at');
      }
    }

    await queryInterface.dropTable('activities');
  },
};
