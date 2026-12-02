import api from './api';

export const buscarCep = async (cep) => {
    const response = await api.get(`/enderecos/cep/${cep}`);
    return response.data;
};
