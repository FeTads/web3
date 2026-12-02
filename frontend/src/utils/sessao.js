import config from '../config/app';

export const obterToken = () => localStorage.getItem(config.storage.token);

export const obterUsuarioSalvo = () => {
    try {
        return JSON.parse(localStorage.getItem(config.storage.usuario));
    } catch {
        return null;
    }
};

export const salvarToken = (token) => localStorage.setItem(config.storage.token, token);

export const salvarUsuario = (usuario) => localStorage.setItem(config.storage.usuario, JSON.stringify(usuario));

export const limparSessao = () => {
    localStorage.removeItem(config.storage.token);
    localStorage.removeItem(config.storage.usuario);
};
