const { Op, fn, col } = require('sequelize');
const { Publicacao, Previsao, Curtida, Comentario, Usuario } = require('../models');
const storageService = require('./storageService');
const usuarioService = require('./usuarioService');
const publicacaoPolicy = require('../policies/publicacaoPolicy');

const PASTA_IMAGENS = 'publicacoes';
const ATRIBUTOS_AUTOR = ['id', 'nome', 'foto', 'papel'];

const contarPorPublicacao = async (Modelo, ids) => {
    const linhas = await Modelo.findAll({
        where: { publicacaoId: ids },
        attributes: ['publicacaoId', [fn('COUNT', col('id')), 'total']],
        group: ['publicacaoId'],
        raw: true,
    });
    return Object.fromEntries(linhas.map((linha) => [linha.publicacaoId, Number(linha.total)]));
};

const montarPublicacoes = async (publicacoes, logado) => {
    if (publicacoes.length === 0) return [];
    const ids = publicacoes.map((publicacao) => publicacao.id);

    const [curtidas, comentarios, minhasCurtidas] = await Promise.all([
        contarPorPublicacao(Curtida, ids),
        contarPorPublicacao(Comentario, ids),
        Curtida.findAll({ where: { publicacaoId: ids, usuarioId: logado.id }, attributes: ['publicacaoId'], raw: true }),
    ]);
    const curtidasDoLogado = new Set(minhasCurtidas.map((curtida) => curtida.publicacaoId));

    return await Promise.all(publicacoes.map(async (publicacao) => ({
        id: publicacao.id,
        texto: publicacao.texto,
        imagem: await storageService.urlDoArquivo(publicacao.imagem),
        previsao: publicacao.previsao,
        autor: await usuarioService.formatarAutor(publicacao.autor),
        totalCurtidas: curtidas[publicacao.id] || 0,
        totalComentarios: comentarios[publicacao.id] || 0,
        curtidaPorMim: curtidasDoLogado.has(publicacao.id),
        podeExcluir: publicacaoPolicy.podeExcluirPublicacao(logado, publicacao),
        createdAt: publicacao.createdAt,
    })));
};

const buscarComRelacoes = (opcoes) => Publicacao.findAll({
    ...opcoes,
    include: [
        { model: Usuario, as: 'autor', attributes: ATRIBUTOS_AUTOR },
        { model: Previsao, as: 'previsao' },
    ],
});

const listarFeed = async (logado, { antesDe, autorId, limite }) => {
    const filtro = {};
    if (antesDe) filtro.id = { [Op.lt]: antesDe };
    if (autorId) filtro.usuarioId = autorId;

    const publicacoes = await buscarComRelacoes({
        where: filtro,
        order: [['id', 'DESC']],
        limit: limite + 1,
    });

    const temMais = publicacoes.length > limite;
    const pagina = publicacoes.slice(0, limite);
    return {
        itens: await montarPublicacoes(pagina, logado),
        proximoCursor: temMais ? pagina[pagina.length - 1].id : null,
    };
};

const obterPublicacao = async (id, logado) => {
    const [publicacao] = await buscarComRelacoes({ where: { id } });
    if (!publicacao) return null;
    const [montada] = await montarPublicacoes([publicacao], logado);
    return montada;
};

const criarPublicacao = async (logado, { texto, previsaoId }, arquivo) => {
    if (previsaoId) {
        const previsao = await Previsao.findOne({ where: { id: previsaoId, usuarioId: logado.id } });
        if (!previsao) {
            throw new Error('PREVISAO_NAO_ENCONTRADA');
        }
    }
    const imagem = arquivo ? await storageService.salvarArquivo(arquivo, `${PASTA_IMAGENS}/${logado.id}`) : null;
    const publicacao = await Publicacao.create({ usuarioId: logado.id, texto, previsaoId, imagem });
    return await obterPublicacao(publicacao.id, logado);
};

const excluirPublicacao = async (id, logado) => {
    const publicacao = await Publicacao.findByPk(id);
    if (!publicacao) return null;
    if (!publicacaoPolicy.podeExcluirPublicacao(logado, publicacao)) {
        throw new Error('SEM_PERMISSAO');
    }
    await publicacao.destroy();
    await storageService.removerArquivo(publicacao.imagem);
    return publicacao;
};

const alternarCurtida = async (publicacaoId, logado) => {
    const publicacao = await Publicacao.findByPk(publicacaoId);
    if (!publicacao) return null;

    const existente = await Curtida.findOne({ where: { publicacaoId, usuarioId: logado.id } });
    if (existente) {
        await existente.destroy();
    } else {
        await Curtida.create({ publicacaoId, usuarioId: logado.id });
    }

    return {
        curtidaPorMim: !existente,
        totalCurtidas: await Curtida.count({ where: { publicacaoId } }),
    };
};

const contarPublicacoes = (filtro = {}) => Publicacao.count({ where: filtro });

module.exports = {
    listarFeed,
    obterPublicacao,
    criarPublicacao,
    excluirPublicacao,
    alternarCurtida,
    contarPublicacoes,
};
