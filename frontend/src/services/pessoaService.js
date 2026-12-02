import api from './api';

export const getPessoa = async (id) => {
    const response = await api.get(`/pessoas/${id}`);
    return response.data;
};
