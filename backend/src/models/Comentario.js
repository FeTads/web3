const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Comentario extends Model {}

Comentario.init (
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
        publicacaoId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        texto: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'Comentario',
        tableName: 'comentarios',
        timestamps: true,
    }
);

module.exports = Comentario;
