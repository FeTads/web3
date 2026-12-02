const usuarioService = require('../services/usuarioService');
const { normalizarPerfil, validarPerfil, validarSenha } = require('../validators/usuarioValidator');

const buscarPerfil = async (req, res) => {
    try {
        const usuario = await usuarioService.obterPerfil(req.usuario.id);
        if (!usuario) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(usuario);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao buscar perfil' });
    }
};

const atualizarPerfil = async (req, res) => {
    const dados = normalizarPerfil(req.body);
    const erroValidacao = validarPerfil(dados);
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }
    try {
        const usuario = await usuarioService.atualizarUsuario(req.usuario.id, dados);
        if (!usuario) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(await usuarioService.obterPerfil(req.usuario.id));
    } catch(err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ err: 'Já existe um usuario com esse email' });
        }
        res.status(500).json({ err: 'Erro interno ao atualizar perfil' });
    }
};

const alterarSenha = async (req, res) => {
    const { senhaAtual, novaSenha } = req.body;
    const erroValidacao = validarSenha(novaSenha);
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }
    try {
        const alterou = await usuarioService.alterarSenha(req.usuario.id, senhaAtual, novaSenha);
        if (!alterou) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json({ message: 'Senha alterada com sucesso' });
    } catch(err) {
        if (err.message === 'SENHA_ATUAL_INCORRETA') {
            return res.status(400).json({ err: 'Senha atual incorreta' });
        }
        res.status(500).json({ err: 'Erro interno ao alterar senha' });
    }
};

const enviarFoto = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ err: 'Envie a foto no campo "foto"' });
    }
    try {
        const usuario = await usuarioService.atualizarFoto(req.usuario.id, req.file);
        if (!usuario) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(usuario);
    } catch(err) {
        console.error(err);
        res.status(500).json({ err: 'Erro ao enviar a foto para o armazenamento' });
    }
};

const removerFoto = async (req, res) => {
    try {
        const usuario = await usuarioService.removerFoto(req.usuario.id);
        if (!usuario) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(usuario);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao remover a foto' });
    }
};

module.exports = { buscarPerfil, atualizarPerfil, alterarSenha, enviarFoto, removerFoto };
