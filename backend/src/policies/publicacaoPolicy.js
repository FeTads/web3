const { ehAdmin } = require('./usuarioPolicy');

const podeExcluirPublicacao = (logado, publicacao) =>
    ehAdmin(logado) || publicacao.usuarioId === logado.id;

const podeExcluirComentario = (logado, comentario, publicacao) =>
    ehAdmin(logado) || comentario.usuarioId === logado.id || publicacao.usuarioId === logado.id;

module.exports = { podeExcluirPublicacao, podeExcluirComentario };
