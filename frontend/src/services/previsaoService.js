import api from './api';

export const getPrevisoes = async () => {
    const response = await api.get('/previsoes');
    return response.data;
};

export const createPrevisao = async (cidade) => {
    const response = await api.post('/previsoes', { cidade });
    return response.data;
};

export const deletePrevisao = async (id) => {
    const response = await api.delete(`/previsoes/${id}`);
    return response.data;
};

export const createPrevisaoPorLocalizacao = async ({ latitude, longitude }) => {
    const response = await api.post('/previsoes/localizacao', { latitude, longitude });
    return response.data;
};
