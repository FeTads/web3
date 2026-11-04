const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Previsao extends Model {}

Previsao.init (
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        cidade: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        estado: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        pais: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        latitude: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        longitude: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        temperatura: {
            type: DataTypes.FLOAT,
            allowNull: false,
        },
        temperaturaMaxima: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        temperaturaMinima: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        umidade: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        vento: {
            type: DataTypes.FLOAT,
            allowNull: true,
        },
        chanceChuva: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        codigoTempo: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        usuarioId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'Previsao',
        tableName: 'previsoes',
        timestamps: true,
    }
);

module.exports = Previsao;
