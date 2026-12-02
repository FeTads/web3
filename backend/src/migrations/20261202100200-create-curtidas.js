'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('curtidas', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      usuarioId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      publicacaoId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'publicacoes', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      }
    });
    await queryInterface.addIndex('curtidas', ['usuarioId', 'publicacaoId'], { unique: true });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('curtidas');
  }
};
