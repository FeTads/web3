const previsaoService = require('../services/previsaoService');

const buscarPrevisoes = async (req, res) => {
    try {
        const previsoes = await previsaoService.obterPrevisoes(req.usuario.id);
        res.status(200).json(previsoes);
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao buscar previsões' });
    }
};

const criarPrevisao = async (req, res) => {
    const { cidade } = req.body;
    if (typeof cidade !== 'string' || !cidade.trim()) {
        return res.status(400).json({ err: 'Informe uma cidade' });
    }
    try {
        const novaPrevisao = await previsaoService.criarPrevisao(cidade.trim(), req.usuario.id);
        res.status(201).json(novaPrevisao);
    } catch(err) {
        if (err.message === 'CIDADE_NAO_ENCONTRADA') {
            return res.status(404).json({ err: 'Cidade não encontrada' });
        }
        if (err.message === 'ERRO_OPEN_METEO') {
            return res.status(500).json({ err: 'Erro de comunicação com Open-Meteo' });
        }
        res.status(500).json({ err: 'Erro interno ao criar previsão' });
    }
};

const deletarPrevisao = async (req, res) => {
    const { id } = req.params;
    try {
        const previsaoDeletada = await previsaoService.deletarPrevisao(id, req.usuario.id);
        if (!previsaoDeletada) {
            return res.status(404).json({ err: 'Previsão não encontrada' });
        }
        res.status(200).json({ message: 'Previsão deletada com sucesso' });
    } catch(err) {
        res.status(500).json({ err: 'Erro interno ao deletar previsão' });
    }
};

module.exports = {
    buscarPrevisoes,
    criarPrevisao,
    deletarPrevisao
};
