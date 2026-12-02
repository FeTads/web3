const usuarioService = require('../services/usuarioService');
const usuarioPolicy = require('../policies/usuarioPolicy');
const { normalizarPerfil, validarCadastro, validarAtualizacao, validarSenha } = require('../validators/usuarioValidator');

const emailDuplicado = (err) => err.name === 'SequelizeUniqueConstraintError';

const verificarPermissoes = (req, alvoId, { papel, ativo }) => {
    const verificacoes = [
        usuarioPolicy.podeDefinirPapel(req.usuario, alvoId, papel),
        usuarioPolicy.podeAlterarStatus(req.usuario, alvoId, ativo),
    ];
    return verificacoes.find((verificacao) => !verificacao.permitido) || null;
};

const buscarUsuarios = async (req, res) => {
    try {
        const usuarios = await usuarioService.obterTodosUsuarios();
        res.status(200).json(usuarios);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao buscar usuarios' });
    }
};

const buscarUsuario = async (req, res) => {
    const { id } = req.params;
    try {
        const usuario = await usuarioService.obterUsuarioPorId(id);
        if (!usuario) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(usuario);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao buscar usuario' });
    }
}

const criarUsuario = async (req, res) => {
    const { senha, papel, ativo } = req.body;
    const dados = normalizarPerfil(req.body);

    const erroValidacao = validarCadastro(dados, { senha, papel, ativo });
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }

    const negado = verificarPermissoes(req, null, { papel, ativo });
    if (negado) {
        return res.status(403).json({ err: negado.motivo });
    }

    try {
        const novoUsuario = await usuarioService.criarUsuario({ ...dados, senha, papel, ativo });
        res.status(201).json(novoUsuario);
    } catch(err) {
        if (emailDuplicado(err)) {
            return res.status(409).json({ err: 'Já existe um usuario com esse email' });
        }
        res.status(500).json({ err: 'Erro interno ao criar usuario' });
    }
};

const atualizarUsuario = async (req, res) => {
    const { id } = req.params;
    const { papel, ativo } = req.body;
    const dados = normalizarPerfil(req.body);

    const erroValidacao = validarAtualizacao(dados, { papel, ativo });
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }

    const negado = verificarPermissoes(req, id, { papel, ativo });
    if (negado) {
        return res.status(403).json({ err: negado.motivo });
    }

    if (papel !== undefined) dados.papel = papel;
    if (ativo !== undefined) dados.ativo = ativo;

    try {
        const usuarioAtualizado = await usuarioService.atualizarUsuario(id, dados);
        if (!usuarioAtualizado) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(usuarioAtualizado);
    } catch(err) {
        if (emailDuplicado(err)) {
            return res.status(409).json({ err: 'Já existe um usuario com esse email' });
        }
        res.status(500).json({ err: 'Erro interno ao atualizar usuario' });
    }
};

const redefinirSenha = async (req, res) => {
    const { novaSenha } = req.body;
    const erroValidacao = validarSenha(novaSenha);
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }
    try {
        const redefiniu = await usuarioService.redefinirSenha(req.params.id, novaSenha);
        if (!redefiniu) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json({ message: 'Senha redefinida com sucesso' });
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao redefinir senha' });
    }
};

const enviarFoto = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ err: 'Envie a foto no campo "foto"' });
    }
    try {
        const usuario = await usuarioService.atualizarFoto(req.params.id, req.file);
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
        const usuario = await usuarioService.removerFoto(req.params.id);
        if (!usuario) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json(usuario);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao remover a foto' });
    }
};

const deletarUsuario = async (req, res) => {
    const { id } = req.params;

    const permissao = usuarioPolicy.podeExcluir(req.usuario, id);
    if (!permissao.permitido) {
        return res.status(403).json({ err: permissao.motivo });
    }

    try {
        const usuarioDeletado = await usuarioService.deletarUsuario(id);
        if (!usuarioDeletado) {
            return res.status(404).json({ err: 'Usuario não encontrado' });
        }
        res.status(200).json({ message: 'Usuario deletado com sucesso' });
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao deletar usuario' });
    }
};

module.exports = {
    buscarUsuarios,
    buscarUsuario,
    criarUsuario,
    atualizarUsuario,
    redefinirSenha,
    enviarFoto,
    removerFoto,
    deletarUsuario
};
