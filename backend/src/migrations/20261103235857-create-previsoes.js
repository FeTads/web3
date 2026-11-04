'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('previsoes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      cidade: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      estado: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pais: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      latitude: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      longitude: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      temperatura: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      temperaturaMaxima: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      temperaturaMinima: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      umidade: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      vento: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      chanceChuva: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      codigoTempo: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      usuarioId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'usuarios',
          key: 'id',
        },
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
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('previsoes');
  }
};
