const publicacaoService = require('../services/publicacaoService');
const comentarioService = require('../services/comentarioService');
const { normalizarPublicacao, validarPublicacao, validarComentario } = require('../validators/publicacaoValidator');
const { social } = require('../config/app');

const inteiroOuNulo = (valor) => (valor && Number.isInteger(Number(valor)) ? Number(valor) : null);

const listarFeed = async (req, res) => {
    try {
        const feed = await publicacaoService.listarFeed(req.usuario, {
            antesDe: inteiroOuNulo(req.query.antesDe),
            autorId: inteiroOuNulo(req.query.autorId),
            limite: social.feedLimitePorPagina,
        });
        res.status(200).json(feed);
    } catch(err) {
        console.error(err);
        res.status(500).json({ err: 'Erro interno ao carregar o feed' });
    }
};

const criarPublicacao = async (req, res) => {
    const dados = normalizarPublicacao(req.body);
    const erroValidacao = validarPublicacao(dados, Boolean(req.file));
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }
    try {
        const publicacao = await publicacaoService.criarPublicacao(req.usuario, dados, req.file);
        res.status(201).json(publicacao);
    } catch(err) {
        if (err.message === 'PREVISAO_NAO_ENCONTRADA') {
            return res.status(404).json({ err: 'Previsão não encontrada' });
        }
        console.error(err);
        res.status(500).json({ err: 'Erro interno ao publicar' });
    }
};

const excluirPublicacao = async (req, res) => {
    try {
        const publicacao = await publicacaoService.excluirPublicacao(req.params.id, req.usuario);
        if (!publicacao) {
            return res.status(404).json({ err: 'Publicação não encontrada' });
        }
        res.status(200).json({ message: 'Publicação excluída' });
    } catch(err) {
        if (err.message === 'SEM_PERMISSAO') {
            return res.status(403).json({ err: 'Você só pode excluir as suas publicações' });
        }
        res.status(500).json({ err: 'Erro interno ao excluir publicação' });
    }
};

const alternarCurtida = async (req, res) => {
    try {
        const resultado = await publicacaoService.alternarCurtida(req.params.id, req.usuario);
        if (!resultado) {
            return res.status(404).json({ err: 'Publicação não encontrada' });
        }
        res.status(200).json(resultado);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao curtir' });
    }
};

const listarComentarios = async (req, res) => {
    try {
        const comentarios = await comentarioService.listarComentarios(req.params.id, req.usuario);
        if (!comentarios) {
            return res.status(404).json({ err: 'Publicação não encontrada' });
        }
        res.status(200).json(comentarios);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao buscar comentários' });
    }
};

const criarComentario = async (req, res) => {
    const { texto } = req.body;
    const erroValidacao = validarComentario(texto);
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }
    try {
        const comentario = await comentarioService.criarComentario(req.params.id, texto.trim(), req.usuario);
        if (!comentario) {
            return res.status(404).json({ err: 'Publicação não encontrada' });
        }
        res.status(201).json(comentario);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao comentar' });
    }
};

const excluirComentario = async (req, res) => {
    try {
        const comentario = await comentarioService.excluirComentario(req.params.id, req.params.comentarioId, req.usuario);
        if (!comentario) {
            return res.status(404).json({ err: 'Comentário não encontrado' });
        }
        res.status(200).json({ message: 'Comentário excluído' });
    } catch(err) {
        if (err.message === 'SEM_PERMISSAO') {
            return res.status(403).json({ err: 'Você não pode excluir este comentário' });
        }
        res.status(500).json({ err: 'Erro interno ao excluir comentário' });
    }
};

module.exports = {
    listarFeed,
    criarPublicacao,
    excluirPublicacao,
    alternarCurtida,
    listarComentarios,
    criarComentario,
    excluirComentario,
};
