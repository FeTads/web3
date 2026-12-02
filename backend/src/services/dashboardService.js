const { Op } = require('sequelize');
const usuarioService = require('./usuarioService');
const previsaoService = require('./previsaoService');
const publicacaoService = require('./publicacaoService');
const { dashboard } = require('../config/app');

const DIA_EM_MS = 24 * 60 * 60 * 1000;

const obterResumoDoUsuario = async (usuarioId) => {
    const [estatisticas, previsoesRecentes, minhasPublicacoes] = await Promise.all([
        previsaoService.obterEstatisticas(usuarioId),
        previsaoService.obterRecentes(usuarioId, dashboard.limitePrevisoes),
        publicacaoService.contarPublicacoes({ usuarioId }),
    ]);
    return { ...estatisticas, previsoesRecentes, minhasPublicacoes };
};

const obterResumoDoSistema = async () => {
    const inicioPeriodo = new Date(Date.now() - dashboard.diasNovosUsuarios * DIA_EM_MS);
    const [totalUsuarios, novosUsuarios, usuariosRecentes, totalPublicacoes] = await Promise.all([
        usuarioService.contarUsuarios(),
        usuarioService.contarUsuarios({ createdAt: { [Op.gte]: inicioPeriodo } }),
        usuarioService.obterRecentes(dashboard.limiteUsuarios),
        publicacaoService.contarPublicacoes(),
    ]);
    return {
        totalUsuarios,
        totalPublicacoes,
        novosUsuarios,
        diasNovosUsuarios: dashboard.diasNovosUsuarios,
        usuariosRecentes,
    };
};

const obterResumo = async (usuario, incluirSistema) => {
    const resumo = await obterResumoDoUsuario(usuario.id);
    if (!incluirSistema) {
        return resumo;
    }
    return { ...resumo, sistema: await obterResumoDoSistema() };
};

module.exports = { obterResumo };
