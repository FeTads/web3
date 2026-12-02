const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Publicacao extends Model {}

Publicacao.init (
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        usuarioId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        texto: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        imagem: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        previsaoId: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    {
        sequelize,
        modelName: 'Publicacao',
        tableName: 'publicacoes',
        timestamps: true,
    }
);

module.exports = Publicacao;
