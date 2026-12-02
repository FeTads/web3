const enderecoService = require('../services/enderecoService');
const { validarCep, somenteDigitos } = require('../validators/usuarioValidator');

const buscarPorCep = async (req, res) => {
    const erroValidacao = validarCep(req.params.cep);
    if (erroValidacao) {
        return res.status(400).json({ err: erroValidacao });
    }
    try {
        const endereco = await enderecoService.buscarPorCep(somenteDigitos(req.params.cep));
        res.status(200).json(endereco);
    } catch(err) {
        if (err.message === 'CEP_NAO_ENCONTRADO') {
            return res.status(404).json({ err: 'CEP não encontrado' });
        }
        res.status(502).json({ err: 'Erro de comunicação com o ViaCEP' });
    }
};

module.exports = { buscarPorCep };
