const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../instances/mysql');
const { PAPEIS, LISTA_PAPEIS } = require('../config/papeis');

class Usuario extends Model {}

Usuario.init (
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        senha: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        foto: {
            type: DataTypes.TEXT('long'),
            allowNull: true,
        },
        papel: {
            type: DataTypes.ENUM(...LISTA_PAPEIS),
            allowNull: false,
            defaultValue: PAPEIS.USUARIO,
        },
        bio: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        telefone: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        dataNascimento: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        cep: {
            type: DataTypes.STRING(8),
            allowNull: true,
        },
        logradouro: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        bairro: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        cidade: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        uf: {
            type: DataTypes.STRING(2),
            allowNull: true,
        },
        ativo: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    },
    {
        sequelize,
        modelName: 'Usuario',
        tableName: 'usuarios',
        timestamps: true,
        defaultScope: {
            attributes: { exclude: ['senha'] }
        },
        scopes: {
            comSenha: {
                attributes: { include: ['senha'] }
            }
        }
    }
);

module.exports = Usuario;