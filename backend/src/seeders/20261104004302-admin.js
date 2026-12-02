'use strict';

const bcrypt = require('bcrypt');
const { admin, senha } = require('../config/app');
const { PAPEIS } = require('../config/papeis');

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('usuarios', [{
      nome: admin.nome,
      email: admin.email,
      senha: await bcrypt.hash(admin.senha, senha.rodadasHash),
      papel: PAPEIS.ADMIN,
      createdAt: new Date(),
      updatedAt: new Date()
    }], { ignoreDuplicates: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('usuarios', { email: admin.email });
  }
};
