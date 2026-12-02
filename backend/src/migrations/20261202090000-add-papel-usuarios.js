'use strict';

const { admin } = require('../config/app');
const { PAPEIS, LISTA_PAPEIS } = require('../config/papeis');

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('usuarios', 'papel', {
      type: Sequelize.ENUM(...LISTA_PAPEIS),
      allowNull: false,
      defaultValue: PAPEIS.USUARIO,
    });
    await queryInterface.bulkUpdate('usuarios', { papel: PAPEIS.ADMIN }, { email: admin.email });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('usuarios', 'papel');
  }
};
