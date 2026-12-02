import config from '../config/app';

const MENSAGENS_ERRO = {
    1: 'Permissão de localização negada. Libere o acesso à localização no navegador.',
    2: 'Não foi possível determinar a sua localização.',
    3: 'A localização demorou demais para responder. Tente novamente.',
};

export const obterPosicaoAtual = () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
        reject(new Error('Seu navegador não suporta geolocalização.'));
        return;
    }
    navigator.geolocation.getCurrentPosition(
        ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
        (erro) => reject(new Error(MENSAGENS_ERRO[erro.code] || MENSAGENS_ERRO[2])),
        {
            enableHighAccuracy: false,
            timeout: config.geolocalizacao.timeoutMs,
            maximumAge: config.geolocalizacao.idadeMaximaMs,
        }
    );
});
