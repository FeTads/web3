const { social } = require('../config/app');

const textoOuNulo = (valor) => (typeof valor === 'string' && valor.trim() ? valor.trim() : null);

const normalizarPublicacao = ({ texto, previsaoId }) => ({
    texto: textoOuNulo(texto),
    previsaoId: previsaoId ? Number(previsaoId) : null,
});

const validarPublicacao = ({ texto, previsaoId }, temImagem) => {
    if (!texto && !temImagem && !previsaoId) {
        return 'Escreva algo, envie uma imagem ou compartilhe uma previsão';
    }
    if (texto && texto.length > social.publicacaoTamanhoMaximo) {
        return `A publicação deve ter no máximo ${social.publicacaoTamanhoMaximo} caracteres`;
    }
    if (previsaoId !== null && !Number.isInteger(previsaoId)) {
        return 'Previsão inválida';
    }
    return null;
};

const validarComentario = (texto) => {
    if (!textoOuNulo(texto)) {
        return 'Escreva um comentário';
    }
    if (texto.trim().length > social.comentarioTamanhoMaximo) {
        return `O comentário deve ter no máximo ${social.comentarioTamanhoMaximo} caracteres`;
    }
    return null;
};

module.exports = { normalizarPublicacao, validarPublicacao, validarComentario };
