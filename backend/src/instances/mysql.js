const { Sequelize } = require('sequelize');
const { banco } = require('../config/app');

const sequelize = new Sequelize(
    banco.nome,
    banco.usuario,
    banco.senha,
    {
        host: banco.host,
        port: banco.porta,
        dialect: banco.dialeto,
        logging: false
    }
);

module.exports = { sequelize }
