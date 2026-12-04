'use strict';

const schema = require('../schema/crm-tables.json');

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

const buildType = (Sequelize, column) => {
  switch (column.type) {
    case 'INTEGER':
      return Sequelize.INTEGER;
    case 'BIGINT':
      return Sequelize.BIGINT;
    case 'STRING':
      return Sequelize.STRING(column.length || 255);
    case 'TEXT':
      return column.length === 'long' ? Sequelize.TEXT('long') : Sequelize.TEXT;
    case 'DATE':
      return Sequelize.DATE;
    case 'DATEONLY':
      return Sequelize.DATEONLY;
    case 'DECIMAL':
      return Sequelize.DECIMAL(column.precision, column.scale);
    case 'FLOAT':
      return Sequelize.FLOAT;
    case 'JSON':
      return Sequelize.JSON;
    default:
      return Sequelize.STRING;
  }
};

const buildColumn = (Sequelize, column) => {
  const definition = {
    type: buildType(Sequelize, column),
    allowNull: column.allowNull,
  };

  if (column.primaryKey) definition.primaryKey = true;
  if (column.autoIncrement) definition.autoIncrement = true;
  if (column.unique) definition.unique = true;
  if (Object.prototype.hasOwnProperty.call(column, 'defaultValue')) {
    definition.defaultValue = column.defaultValue && column.defaultValue.literal
      ? Sequelize.literal(column.defaultValue.literal)
      : column.defaultValue;
  }

  return definition;
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    for (const table of tableOrder) {
      const definition = schema[table];
      const columns = {};
      for (const column of definition.columns) {
        columns[column.name] = buildColumn(Sequelize, column);
      }

      await queryInterface.createTable(table, columns);

      for (const index of definition.indexes) {
        const coveredByColumnUnique = index.unique
          && index.fields.length === 1
          && definition.columns.some((column) => column.name === index.fields[0] && column.unique);
        if (coveredByColumnUnique) continue;

        await queryInterface.addIndex(table, {
          name: index.name,
          unique: index.unique,
          fields: index.fields,
        });
      }
    }
  },

  async down(queryInterface) {
    for (const table of [...tableOrder].reverse()) {
      await queryInterface.dropTable(table);
    }
  },
};
