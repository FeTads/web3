const authService = require('../services/authService');

const login = async (req, res) => {
    const { email, senha } = req.body;
    try {
        const resultado = await authService.login(email, senha);
        res.status(200).json(resultado);
    } catch(err) {
        if (err.message === 'CREDENCIAIS_INVALIDAS') {
            return res.status(401).json({ err: 'Email ou senha inválidos' });
        }
        if (err.message === 'USUARIO_INATIVO') {
            return res.status(403).json({ err: 'Sua conta está desativada. Fale com um administrador.' });
        }
        res.status(500).json({ err: 'Erro interno ao fazer login' });
    }
};

const loginGoogle = async (req, res) => {
    const { credential } = req.body;
    if (typeof credential !== 'string' || !credential) {
        return res.status(400).json({ err: 'Credencial do Google não enviada' });
    }
    try {
        const resultado = await authService.loginGoogle(credential);
        res.status(200).json(resultado);
    } catch(err) {
        if (err.message === 'TOKEN_GOOGLE_INVALIDO') {
            return res.status(401).json({ err: 'Login com Google inválido' });
        }
        if (err.message === 'USUARIO_INATIVO') {
            return res.status(403).json({ err: 'Sua conta está desativada. Fale com um administrador.' });
        }
        if (err.message === 'GOOGLE_NAO_CONFIGURADO') {
            return res.status(503).json({ err: 'Login com Google não está configurado no servidor' });
        }
        res.status(500).json({ err: 'Erro interno ao fazer login com Google' });
    }
};

module.exports = { login, loginGoogle };
