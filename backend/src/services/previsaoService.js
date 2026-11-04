const Previsao = require('../models/Previsao');
const openMeteoService = require('./openMeteoService');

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

const deletarPrevisao = async (id, usuarioId) => {
    const previsao = await Previsao.findOne({ where: { id, usuarioId } });
    if (!previsao) {
        return null;
    }
    await previsao.destroy();
    return previsao;
};

module.exports = { obterPrevisoes, criarPrevisao, deletarPrevisao };
