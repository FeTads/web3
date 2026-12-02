const env = import.meta.env;

const config = {
    apiUrl: env.API_URL,
    timeouts: {
        padraoMs: 10000,
        uploadMs: 30000,
    },
    googleClientId: env.GOOGLE_CLIENT_ID,
    upload: {
        tamanhoMaximoMb: Number(env.UPLOAD_TAMANHO_MAXIMO_MB),
        tiposPermitidos: ['image/jpeg', 'image/png', 'image/webp'],
        extensoes: 'JPG, PNG ou WEBP',
    },
    senha: {
        tamanhoMinimo: Number(env.SENHA_TAMANHO_MINIMO),
    },
    perfil: {
        bioTamanhoMaximo: Number(env.BIO_TAMANHO_MAXIMO),
    },
    social: {
        publicacaoTamanhoMaximo: Number(env.PUBLICACAO_TAMANHO_MAXIMO),
        comentarioTamanhoMaximo: Number(env.COMENTARIO_TAMANHO_MAXIMO),
    },
    locale: 'pt-BR',
    geolocalizacao: {
        timeoutMs: 15000,
        idadeMaximaMs: 300000,
    },
    storage: {
        token: 'token',
        usuario: 'usuario',
    },
};

export default config;
