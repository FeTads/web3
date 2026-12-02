const usuarioService = require('../services/usuarioService');
const usuarioPolicy = require('../policies/usuarioPolicy');

const buscarPessoa = async (req, res) => {
    const { id } = req.params;
    try {
        const incluirPrivados = usuarioPolicy.podeVerDadosPrivados(req.usuario, id);
        const pessoa = await usuarioService.obterPerfilPublico(id, incluirPrivados);
        if (!pessoa) {
            return res.status(404).json({ err: 'Usuário não encontrado' });
        }
        res.status(200).json(pessoa);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao buscar usuário' });
    }
};

module.exports = { buscarPessoa };
