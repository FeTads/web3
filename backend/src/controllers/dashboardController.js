const dashboardService = require('../services/dashboardService');
const usuarioPolicy = require('../policies/usuarioPolicy');

const buscarResumo = async (req, res) => {
    try {
        const incluirSistema = usuarioPolicy.podeVerDadosDoSistema(req.usuario);
        const resumo = await dashboardService.obterResumo(req.usuario, incluirSistema);
        res.status(200).json(resumo);
    } catch(err) {
        console.error(err);
        res.status(500).json({ err: 'Erro interno ao montar o dashboard' });
    }
};

module.exports = { buscarResumo };
