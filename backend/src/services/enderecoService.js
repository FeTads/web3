const { apis } = require('../config/app');

const buscarPorCep = async (cep) => {
    let response;
    try {
        response = await fetch(`${apis.viaCepUrl}/${cep}/json/`);
    } catch (err) {
        throw new Error('ERRO_VIACEP');
    }
    if (!response.ok) {
        throw new Error('ERRO_VIACEP');
    }
    const data = await response.json();
    if (data.erro) {
        throw new Error('CEP_NAO_ENCONTRADO');
    }
    return {
        cep: data.cep.replace(/\D/g, ''),
        logradouro: data.logradouro,
        bairro: data.bairro,
        cidade: data.localidade,
        uf: data.uf,
    };
};

module.exports = { buscarPorCep };
