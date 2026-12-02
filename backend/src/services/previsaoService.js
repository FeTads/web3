const { fn, col } = require('sequelize');
const Previsao = require('../models/Previsao');
const openMeteoService = require('./openMeteoService');
const geolocalizacaoService = require('./geolocalizacaoService');

const obterPrevisoes = async (usuarioId) => {
    return await Previsao.findAll({
        where: { usuarioId },
        order: [['id', 'DESC']]
    });
};

const criarPrevisao = async (cidade, usuarioId) => {
    const local = await openMeteoService.buscarCidade(cidade);
    const clima = await openMeteoService.buscarClima(local.latitude, local.longitude);
    return await Previsao.create({ ...local, ...clima, usuarioId });
};

const criarPrevisaoPorCoordenadas = async (latitude, longitude, usuarioId) => {
    const [local, clima] = await Promise.all([
        geolocalizacaoService.buscarLocal(latitude, longitude),
        openMeteoService.buscarClima(latitude, longitude),
    ]);
    return await Previsao.create({ ...local, ...clima, usuarioId });
};

const deletarPrevisao = async (id, usuarioId) => {
    const previsao = await Previsao.findOne({ where: { id, usuarioId } });
    if (!previsao) {
        return null;
    }
    await previsao.destroy();
    return previsao;
};

const obterRecentes = async (usuarioId, limite) => {
    return await Previsao.findAll({
        where: { usuarioId },
        order: [['id', 'DESC']],
        limit: limite
    });
};

const obterEstatisticas = async (usuarioId) => {
    const [totalPrevisoes, cidadesConsultadas, maisQuente, maisFria, media] = await Promise.all([
        Previsao.count({ where: { usuarioId } }),
        Previsao.count({ where: { usuarioId }, distinct: true, col: 'cidade' }),
        Previsao.findOne({ where: { usuarioId }, order: [['temperatura', 'DESC']] }),
        Previsao.findOne({ where: { usuarioId }, order: [['temperatura', 'ASC']] }),
        Previsao.findOne({ where: { usuarioId }, attributes: [[fn('AVG', col('temperatura')), 'media']], raw: true }),
    ]);
    return {
        totalPrevisoes,
        cidadesConsultadas,
        maisQuente,
        maisFria,
        temperaturaMedia: media?.media == null ? null : Number(media.media),
    };
};

module.exports = { obterPrevisoes, criarPrevisao, criarPrevisaoPorCoordenadas, deletarPrevisao, obterRecentes, obterEstatisticas };
