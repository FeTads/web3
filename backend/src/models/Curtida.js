const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');

class Curtida extends Model {}

Curtida.init (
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
    },
    {
        sequelize,
        modelName: 'Curtida',
        tableName: 'curtidas',
        timestamps: true,
    }
);

module.exports = Curtida;
