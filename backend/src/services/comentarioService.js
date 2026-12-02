const { Comentario, Publicacao, Usuario } = require('../models');
const usuarioService = require('./usuarioService');
const publicacaoPolicy = require('../policies/publicacaoPolicy');

const ATRIBUTOS_AUTOR = ['id', 'nome', 'foto', 'papel'];

const montarComentario = async (comentario, publicacao, logado) => ({
    id: comentario.id,
    texto: comentario.texto,
    publicacaoId: comentario.publicacaoId,
    autor: await usuarioService.formatarAutor(comentario.autor),
    podeExcluir: publicacaoPolicy.podeExcluirComentario(logado, comentario, publicacao),
    createdAt: comentario.createdAt,
});

const buscarComAutor = (id) => Comentario.findByPk(id, {
    include: [{ model: Usuario, as: 'autor', attributes: ATRIBUTOS_AUTOR }],
});

const listarComentarios = async (publicacaoId, logado) => {
    const publicacao = await Publicacao.findByPk(publicacaoId);
    if (!publicacao) return null;

    const comentarios = await Comentario.findAll({
        where: { publicacaoId },
        order: [['id', 'ASC']],
        include: [{ model: Usuario, as: 'autor', attributes: ATRIBUTOS_AUTOR }],
    });
    return await Promise.all(comentarios.map((comentario) => montarComentario(comentario, publicacao, logado)));
};

const criarComentario = async (publicacaoId, texto, logado) => {
    const publicacao = await Publicacao.findByPk(publicacaoId);
    if (!publicacao) return null;

    const comentario = await Comentario.create({ publicacaoId, usuarioId: logado.id, texto });
    return await montarComentario(await buscarComAutor(comentario.id), publicacao, logado);
};

const excluirComentario = async (publicacaoId, comentarioId, logado) => {
    const comentario = await Comentario.findOne({
        where: { id: comentarioId, publicacaoId },
        include: [{ model: Publicacao, as: 'publicacao' }],
    });
    if (!comentario) return null;
    if (!publicacaoPolicy.podeExcluirComentario(logado, comentario, comentario.publicacao)) {
        throw new Error('SEM_PERMISSAO');
    }
    await comentario.destroy();
    return comentario;
};

module.exports = { listarComentarios, criarComentario, excluirComentario };
