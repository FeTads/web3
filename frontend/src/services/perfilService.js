import api from './api';
import config from '../config/app';

export const getPerfil = async () => {
    const response = await api.get('/perfil');
    return response.data;
};

export const enviarFoto = async (arquivo) => {
    const formData = new FormData();
    formData.append('foto', arquivo);
    const response = await api.put('/perfil/foto', formData, { timeout: config.timeouts.uploadMs });
    return response.data;
};

export const removerFoto = async () => {
    const response = await api.delete('/perfil/foto');
    return response.data;
};

export const atualizarPerfil = async (dados) => {
    const response = await api.put('/perfil', dados);
    return response.data;
};

export const alterarSenha = async (senhaAtual, novaSenha) => {
    const response = await api.put('/perfil/senha', { senhaAtual, novaSenha });
    return response.data;
};
