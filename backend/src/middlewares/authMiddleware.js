const jwt = require('jsonwebtoken');
const { jwt: configJwt } = require('../config/app');
const usuarioService = require('../services/usuarioService');

const autenticar = async (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ err: 'Token não enviado' });
    }
    const token = header.split(' ')[1];

    let payload;
    try {
        payload = jwt.verify(token, configJwt.segredo);
    } catch(err) {
        return res.status(401).json({ err: 'Token inválido ou expirado' });
    }

    try {
        const usuario = await usuarioService.obterIdentidade(payload.id);
        if (!usuario) {
            return res.status(401).json({ err: 'Usuário não existe mais' });
        }
        if (!usuario.ativo) {
            return res.status(401).json({ err: 'Sua conta está desativada' });
        }
        req.usuario = usuario;
        next();
    } catch(err) {
        return res.status(500).json({ err: 'Erro interno ao autenticar' });
    }
};

module.exports = { autenticar };
