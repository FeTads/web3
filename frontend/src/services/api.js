import axios from 'axios';
import config from '../config/app';
import { limparSessao, obterToken } from '../utils/sessao';

const api = axios.create({
    baseURL: config.apiUrl,
    timeout: config.timeouts.padraoMs,
});

api.interceptors.request.use((requisicao) => {
    const token = obterToken();
    if (token) {
        requisicao.headers.Authorization = `Bearer ${token}`;
    }
    return requisicao;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const ehLogin = error.config?.url?.startsWith('/login');
        if (error.response?.status === 401 && !ehLogin) {
            limparSessao();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
