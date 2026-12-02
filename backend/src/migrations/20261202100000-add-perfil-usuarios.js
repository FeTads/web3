'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('usuarios', 'bio', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('usuarios', 'telefone', { type: Sequelize.STRING(20), allowNull: true });
    await queryInterface.addColumn('usuarios', 'dataNascimento', { type: Sequelize.DATEONLY, allowNull: true });
    await queryInterface.addColumn('usuarios', 'cep', { type: Sequelize.STRING(8), allowNull: true });
    await queryInterface.addColumn('usuarios', 'logradouro', { type: Sequelize.STRING, allowNull: true });
    await queryInterface.addColumn('usuarios', 'bairro', { type: Sequelize.STRING, allowNull: true });
    await queryInterface.addColumn('usuarios', 'cidade', { type: Sequelize.STRING, allowNull: true });
    await queryInterface.addColumn('usuarios', 'uf', { type: Sequelize.STRING(2), allowNull: true });
    await queryInterface.addColumn('usuarios', 'ativo', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true });
  },

  async down (queryInterface, Sequelize) {
    for (const coluna of ['bio', 'telefone', 'dataNascimento', 'cep', 'logradouro', 'bairro', 'cidade', 'uf', 'ativo']) {
      await queryInterface.removeColumn('usuarios', coluna);
    }
  }
};
