const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const usuarioService = require('./usuarioService');
const { jwt: configJwt, google } = require('../config/app');

const googleClient = new OAuth2Client();

const gerarToken = (usuario) => jwt.sign(
    { id: usuario.id },
    configJwt.segredo,
    { expiresIn: configJwt.expiraEm }
);

const montarSessao = async (usuario) => {
    if (!usuario.ativo) {
        throw new Error('USUARIO_INATIVO');
    }
    return {
        token: gerarToken(usuario),
        usuario: await usuarioService.obterPerfil(usuario.id),
    };
};

const login = async (email, senha) => {
    const usuario = await usuarioService.conferirCredenciais(email, senha);
    if (!usuario) {
        throw new Error('CREDENCIAIS_INVALIDAS');
    }
    return await montarSessao(usuario);
};

const validarTokenGoogle = async (credential) => {
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: google.clientId,
        });
        return ticket.getPayload();
    } catch (err) {
        throw new Error('TOKEN_GOOGLE_INVALIDO');
    }
};

const loginGoogle = async (credential) => {
    if (!google.clientId) {
        throw new Error('GOOGLE_NAO_CONFIGURADO');
    }

    const payload = await validarTokenGoogle(credential);
    if (!payload.email || !payload.email_verified) {
        throw new Error('TOKEN_GOOGLE_INVALIDO');
    }

    const usuario = await usuarioService.encontrarOuCriarPorEmail({ email: payload.email, nome: payload.name });
    return await montarSessao(usuario);
};

module.exports = { login, loginGoogle };
