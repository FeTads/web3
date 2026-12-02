const { banco } = require('./app');

module.exports = {
    development: {
        username: banco.usuario,
        password: banco.senha,
        database: banco.nome,
        host: banco.host,
        port: banco.porta,
        dialect: banco.dialeto
    }
};
