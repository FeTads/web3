require('./env');

const numero = (valor) => (valor === undefined || valor === '' ? undefined : Number(valor));

module.exports = {
    porta: numero(process.env.PORT),
    banco: {
        host: process.env.DB_HOST,
        porta: numero(process.env.DB_PORT),
        usuario: process.env.DB_USER,
        senha: process.env.DB_PASSWORD,
        nome: process.env.DB_NAME,
        dialeto: 'mysql',
    },
    urlPublica: process.env.API_URL,
    jwt: {
        segredo: process.env.JWT_SECRET,
        expiraEm: process.env.JWT_EXPIRES_IN,
    },
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
    },
    storage: {
        bucket: process.env.S3_BUCKET,
        regiao: process.env.S3_REGION,
        endpoint: process.env.S3_ENDPOINT || undefined,
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
        urlExpiraEmSegundos: numero(process.env.STORAGE_URL_EXPIRA_SEGUNDOS),
        pastaLocal: process.env.STORAGE_PASTA_LOCAL,
    },
    upload: {
        tamanhoMaximoBytes: numero(process.env.UPLOAD_TAMANHO_MAXIMO_MB) * 1024 * 1024,
        tiposPermitidos: {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp',
        },
    },
    login: {
        janelaMs: numero(process.env.LOGIN_JANELA_MINUTOS) * 60 * 1000,
        maxTentativas: numero(process.env.LOGIN_MAX_TENTATIVAS),
    },
    senha: {
        tamanhoMinimo: numero(process.env.SENHA_TAMANHO_MINIMO),
        rodadasHash: numero(process.env.SENHA_RODADAS_HASH),
    },
    apis: {
        viaCepUrl: process.env.VIACEP_URL,
        openMeteoGeocodingUrl: process.env.OPEN_METEO_GEOCODING_URL,
        openMeteoForecastUrl: process.env.OPEN_METEO_FORECAST_URL,
        reverseGeocodingUrl: process.env.REVERSE_GEOCODING_URL,
        reverseGeocodingIdioma: process.env.REVERSE_GEOCODING_IDIOMA,
    },
    perfil: {
        bioTamanhoMaximo: numero(process.env.BIO_TAMANHO_MAXIMO),
    },
    social: {
        publicacaoTamanhoMaximo: numero(process.env.PUBLICACAO_TAMANHO_MAXIMO),
        comentarioTamanhoMaximo: numero(process.env.COMENTARIO_TAMANHO_MAXIMO),
        feedLimitePorPagina: numero(process.env.FEED_LIMITE_POR_PAGINA),
    },
    dashboard: {
        diasNovosUsuarios: numero(process.env.DASHBOARD_DIAS_NOVOS_USUARIOS),
        limitePrevisoes: numero(process.env.DASHBOARD_LIMITE_PREVISOES),
        limiteUsuarios: numero(process.env.DASHBOARD_LIMITE_USUARIOS),
    },
    admin: {
        nome: process.env.ADMIN_NOME,
        email: process.env.ADMIN_EMAIL,
        senha: process.env.ADMIN_SENHA,
    },
};
