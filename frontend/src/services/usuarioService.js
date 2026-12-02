import api from './api';
import config from '../config/app';

export const getUsuarios = async () => {
    const response = await api.get('/usuarios');
    return response;
};

export const getUsuario = async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
};


export const createUsuario = async (data) => {
    const response = await api.post('/usuarios', data);
    return response.data;
};


export const updateUsuario = async (id, data) => {
    const response = await api.put(`/usuarios/${id}`, data);
    return response.data;
};

export const deleteUsuario = async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
};
export const redefinirSenhaUsuario = async (id, novaSenha) => {
    const response = await api.put(`/usuarios/${id}/senha`, { novaSenha });
    return response.data;
};

export const enviarFotoUsuario = async (id, arquivo) => {
    const formData = new FormData();
    formData.append('foto', arquivo);
    const response = await api.put(`/usuarios/${id}/foto`, formData, { timeout: config.timeouts.uploadMs });
    return response.data;
};

export const removerFotoUsuario = async (id) => {
    const response = await api.delete(`/usuarios/${id}/foto`);
    return response.data;
};
