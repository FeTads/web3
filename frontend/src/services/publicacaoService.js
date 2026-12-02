import api from './api';
import config from '../config/app';

export const getFeed = async ({ antesDe, autorId } = {}) => {
    const response = await api.get('/publicacoes', { params: { antesDe, autorId } });
    return response.data;
};

export const criarPublicacao = async ({ texto, imagem, previsaoId }) => {
    const formData = new FormData();
    if (texto) formData.append('texto', texto);
    if (imagem) formData.append('imagem', imagem);
    if (previsaoId) formData.append('previsaoId', previsaoId);
    const response = await api.post('/publicacoes', formData, { timeout: config.timeouts.uploadMs });
    return response.data;
};

export const excluirPublicacao = async (id) => {
    const response = await api.delete(`/publicacoes/${id}`);
    return response.data;
};

export const alternarCurtida = async (id) => {
    const response = await api.post(`/publicacoes/${id}/curtida`);
    return response.data;
};

export const getComentarios = async (id) => {
    const response = await api.get(`/publicacoes/${id}/comentarios`);
    return response.data;
};

export const comentar = async (id, texto) => {
    const response = await api.post(`/publicacoes/${id}/comentarios`, { texto });
    return response.data;
};

export const excluirComentario = async (id, comentarioId) => {
    const response = await api.delete(`/publicacoes/${id}/comentarios/${comentarioId}`);
    return response.data;
};
