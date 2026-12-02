import config from '../config/app';

const UNIDADES = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
];

const relativo = new Intl.RelativeTimeFormat(config.locale, { numeric: 'auto' });

export const tempoRelativo = (data) => {
    const segundos = Math.round((new Date(data).getTime() - Date.now()) / 1000);
    for (const [unidade, duracao] of UNIDADES) {
        if (Math.abs(segundos) >= duracao) {
            return relativo.format(Math.round(segundos / duracao), unidade);
        }
    }
    return 'agora';
};

export const formatarData = (data) => new Date(data).toLocaleDateString(config.locale);

export const formatarDataHora = (data) => new Date(data).toLocaleString(config.locale);
