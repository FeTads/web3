const { urlPublica, upload, senha, perfil, social, apis, storage } = require('../config/app');
const { LISTA_PAPEIS } = require('../config/papeis');
const { LIMITE_LATITUDE, LIMITE_LONGITUDE } = require('../validators/previsaoValidator');

const erro = (descricao) => ({
    description: descricao,
    content: { 'application/json': { schema: { $ref: '#/components/schemas/Erro' } } },
});

const json = (schema) => ({ 'application/json': { schema } });
const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const idPath = { name: 'id', in: 'path', required: true, schema: { type: 'integer' }, example: 1 };
const protegida = [{ bearerAuth: [] }];
const tamanhoMaximoMb = upload.tamanhoMaximoBytes / (1024 * 1024);
const tiposFoto = Object.values(upload.tiposPermitidos).map((ext) => ext.toUpperCase()).join(', ');
const codigo = (texto) => '`' + texto + '`';

const APIS_EXTERNAS = {
    openMeteo: {
        nome: 'Open-Meteo',
        finalidade: 'busca da cidade pelo nome e clima atual e do dia',
        enderecos: [apis.openMeteoGeocodingUrl, apis.openMeteoForecastUrl],
        documentacao: 'https://open-meteo.com/en/docs',
        rotas: ['POST /previsoes', 'POST /previsoes/localizacao'],
    },
    bigDataCloud: {
        nome: 'BigDataCloud',
        finalidade: 'identificação da cidade a partir da latitude e longitude (geocodificação reversa)',
        enderecos: [apis.reverseGeocodingUrl],
        documentacao: 'https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api',
        rotas: ['POST /previsoes/localizacao'],
    },
    viaCep: {
        nome: 'ViaCEP',
        finalidade: 'endereço completo a partir do CEP',
        enderecos: [apis.viaCepUrl],
        documentacao: 'https://viacep.com.br',
        rotas: ['GET /enderecos/cep/{cep}'],
    },
    google: {
        nome: 'Google Identity',
        finalidade: 'validação do token do login com Google',
        enderecos: ['google-auth-library (verifyIdToken)'],
        documentacao: 'https://developers.google.com/identity/gsi/web/guides/verify-google-id-token',
        rotas: ['POST /login/google'],
    },
    armazenamento: {
        nome: storage.endpoint ? 'Cloudflare R2' : 'AWS S3',
        finalidade: storage.bucket
            ? `fotos de perfil e imagens das publicações no bucket privado ${codigo(storage.bucket)}, exibidas por URL assinada`
            : 'fotos de perfil e imagens das publicações (sem bucket configurado no momento: salvas em disco local)',
        enderecos: ['@aws-sdk/client-s3'],
        documentacao: storage.endpoint ? 'https://developers.cloudflare.com/r2/api/s3/api/' : 'https://docs.aws.amazon.com/s3/',
        rotas: ['PUT /perfil/foto', 'PUT /usuarios/{id}/foto', 'POST /publicacoes'],
    },
};

const tabelaApisExternas = () => [
    '| API | Para quê | Endereço chamado pelo back | Rotas |',
    '|---|---|---|---|',
    ...Object.values(APIS_EXTERNAS).map((api) =>
        `| [${api.nome}](${api.documentacao}) | ${api.finalidade} | ${api.enderecos.map(codigo).join('<br>')} | ${api.rotas.map(codigo).join('<br>')} |`
    ),
].join('\n');

const chamaApiExterna = (...chaves) =>
    '**Chama API externa:** ' +
    chaves.map((chave) => `[${APIS_EXTERNAS[chave].nome}](${APIS_EXTERNAS[chave].documentacao})`).join(' + ') +
    '\n\n';

const documentacaoExterna = (chave) => ({
    description: `Documentação oficial da ${APIS_EXTERNAS[chave].nome}`,
    url: APIS_EXTERNAS[chave].documentacao,
});

const somenteAdmin = {
    401: erro('Não autenticado'),
    403: erro('Apenas administradores'),
};

const spec = {
    openapi: '3.0.3',
    info: {
        title: 'WEB III — API',
        version: '1.0.0',
        description:
            'API do trabalho de WEB III: autenticação (email/senha e Google), CRUD de usuários, ' +
            'timeline com publicações, curtidas e comentários, fotos em armazenamento S3 (AWS S3 / Cloudflare R2) e previsão do tempo.\n\n' +
            '## APIs externas consumidas\n\n' +
            'O back-end chama as APIs abaixo. As rotas que dependem delas estão marcadas com **Chama API externa**.\n\n' +
            tabelaApisExternas() + '\n\n' +
            'Para testar as rotas protegidas: faça `POST /login`, copie o `token` e clique em **Authorize**.\n\n' +
            '**Papéis:** `admin` gerencia usuários e vê os dados do sistema no dashboard; `usuario` acessa apenas o próprio perfil e as próprias previsões.',
    },
    servers: [{ url: urlPublica }],
    tags: [
        { name: 'Autenticação', description: 'Email/senha ou Google (API externa Google Identity)', externalDocs: documentacaoExterna('google') },
        { name: 'Usuários', description: 'Somente administradores' },
        { name: 'Perfil', description: 'Dados, senha e foto do usuário logado' },
        { name: 'Dashboard' },
        { name: 'Timeline', description: 'Publicações, curtidas e comentários' },
        { name: 'Pessoas', description: 'Perfil público dos usuários' },
        { name: 'Endereços', description: 'Consulta de CEP via ViaCEP (API externa)', externalDocs: documentacaoExterna('viaCep') },
        { name: 'Previsões', description: 'Clima via Open-Meteo e cidade pela localização via BigDataCloud (APIs externas)', externalDocs: documentacaoExterna('openMeteo') },
    ],
    components: {
        securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
        schemas: {
            Erro: {
                type: 'object',
                properties: { err: { type: 'string', example: 'Token inválido ou expirado' } },
            },
            Usuario: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    nome: { type: 'string', example: 'Administrador' },
                    email: { type: 'string', format: 'email' },
                    foto: { type: 'string', nullable: true, description: 'URL temporária da foto (assinada quando vem do S3/R2)' },
                    papel: { type: 'string', enum: LISTA_PAPEIS, example: LISTA_PAPEIS[0] },
                    ativo: { type: 'boolean' },
                    telefone: { type: 'string', nullable: true, example: '41999998888' },
                    dataNascimento: { type: 'string', format: 'date', nullable: true },
                    cep: { type: 'string', nullable: true, example: '80010000' },
                    logradouro: { type: 'string', nullable: true },
                    bairro: { type: 'string', nullable: true },
                    cidade: { type: 'string', nullable: true },
                    uf: { type: 'string', nullable: true, example: 'PR' },
                    bio: { type: 'string', nullable: true, maxLength: perfil.bioTamanhoMaximo },
                    temSenha: { type: 'boolean', description: 'Só em /perfil — false para quem só entrou pelo Google' },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                },
            },
            UsuarioEntrada: {
                type: 'object',
                required: ['nome', 'email'],
                properties: {
                    nome: { type: 'string', example: 'Maria Silva' },
                    email: { type: 'string', format: 'email', example: 'maria@email.com' },
                    senha: { type: 'string', minLength: senha.tamanhoMinimo, description: 'Opcional: sem senha, o usuário só entra pelo Google' },
                    papel: { type: 'string', enum: LISTA_PAPEIS },
                    ativo: { type: 'boolean' },
                    telefone: { type: 'string' },
                    dataNascimento: { type: 'string', format: 'date' },
                    cep: { type: 'string' },
                    logradouro: { type: 'string' },
                    bairro: { type: 'string' },
                    cidade: { type: 'string' },
                    uf: { type: 'string' },
                    bio: { type: 'string', maxLength: perfil.bioTamanhoMaximo },
                },
            },
            Autor: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    nome: { type: 'string' },
                    papel: { type: 'string', enum: LISTA_PAPEIS },
                    foto: { type: 'string', nullable: true },
                },
            },
            Publicacao: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    texto: { type: 'string', nullable: true },
                    imagem: { type: 'string', nullable: true },
                    previsao: { allOf: [{ $ref: '#/components/schemas/Previsao' }], nullable: true },
                    autor: { $ref: '#/components/schemas/Autor' },
                    totalCurtidas: { type: 'integer' },
                    totalComentarios: { type: 'integer' },
                    curtidaPorMim: { type: 'boolean' },
                    podeExcluir: { type: 'boolean', description: 'Calculado pela policy: autor ou admin' },
                    createdAt: { type: 'string', format: 'date-time' },
                },
            },
            Comentario: {
                type: 'object',
                properties: {
                    id: { type: 'integer' },
                    texto: { type: 'string' },
                    publicacaoId: { type: 'integer' },
                    autor: { $ref: '#/components/schemas/Autor' },
                    podeExcluir: { type: 'boolean' },
                    createdAt: { type: 'string', format: 'date-time' },
                },
            },
            LoginResposta: {
                type: 'object',
                properties: {
                    token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                    usuario: ref('Usuario'),
                },
            },
            Previsao: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    cidade: { type: 'string', example: 'Curitiba' },
                    estado: { type: 'string', example: 'Paraná' },
                    pais: { type: 'string', example: 'Brasil' },
                    latitude: { type: 'number', example: -25.42 },
                    longitude: { type: 'number', example: -49.27 },
                    temperatura: { type: 'number', example: 21.4 },
                    temperaturaMaxima: { type: 'number', example: 25.1 },
                    temperaturaMinima: { type: 'number', example: 15.8 },
                    umidade: { type: 'integer', example: 72 },
                    vento: { type: 'number', example: 9.3 },
                    chanceChuva: { type: 'integer', example: 40 },
                    codigoTempo: { type: 'integer', example: 2, description: 'Código WMO do tempo' },
                    usuarioId: { type: 'integer', example: 1 },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                },
            },
        },
    },
    paths: {
        '/login': {
            post: {
                tags: ['Autenticação'],
                summary: 'Login com email e senha',
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['email', 'senha'],
                        properties: {
                            email: { type: 'string', format: 'email' },
                            senha: { type: 'string' },
                        },
                    }),
                },
                responses: {
                    200: { description: 'Login realizado', content: json(ref('LoginResposta')) },
                    401: erro('Email ou senha inválidos'),
                    403: erro('Conta desativada'),
                    429: erro('Muitas tentativas de login'),
                },
            },
        },
        '/login/google': {
            post: {
                tags: ['Autenticação'],
                summary: 'Login com Google',
                externalDocs: documentacaoExterna('google'),
                description:
                    chamaApiExterna('google') +
                    'Recebe o `credential` (ID token) gerado pelo botão "Entrar com Google" no front. ' +
                    'O servidor valida o token com o Google e cria o usuário no primeiro acesso.',
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['credential'],
                        properties: { credential: { type: 'string', description: 'ID token JWT emitido pelo Google' } },
                    }),
                },
                responses: {
                    200: { description: 'Login realizado', content: json(ref('LoginResposta')) },
                    400: erro('Credencial não enviada'),
                    401: erro('Token do Google inválido'),
                    403: erro('Conta desativada'),
                    429: erro('Muitas tentativas de login'),
                    503: erro('GOOGLE_CLIENT_ID não configurado no servidor'),
                },
            },
        },
        '/usuarios': {
            get: {
                tags: ['Usuários'],
                summary: 'Lista todos os usuários',
                security: protegida,
                responses: {
                    200: { description: 'Lista de usuários', content: json({ type: 'array', items: ref('Usuario') }) },
                    ...somenteAdmin,
                },
            },
            post: {
                tags: ['Usuários'],
                summary: 'Cria um usuário',
                security: protegida,
                requestBody: { required: true, content: json(ref('UsuarioEntrada')) },
                responses: {
                    201: { description: 'Usuário criado', content: json(ref('Usuario')) },
                    400: erro('Dados inválidos'),
                    ...somenteAdmin,
                    409: erro('Email já cadastrado'),
                },
            },
        },
        '/usuarios/{id}': {
            parameters: [idPath],
            get: {
                tags: ['Usuários'],
                summary: 'Busca um usuário pelo id',
                security: protegida,
                responses: {
                    200: { description: 'Usuário encontrado', content: json(ref('Usuario')) },
                    ...somenteAdmin,
                    404: erro('Usuário não encontrado'),
                },
            },
            put: {
                tags: ['Usuários'],
                summary: 'Atualiza nome, email e papel',
                description: 'O administrador não pode remover o próprio papel de admin.',
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['nome', 'email'],
                        properties: {
                            nome: { type: 'string', example: 'Maria Souza' },
                            email: { type: 'string', format: 'email', example: 'maria@email.com' },
                            papel: { type: 'string', enum: LISTA_PAPEIS },
                        },
                    }),
                },
                responses: {
                    200: { description: 'Usuário atualizado', content: json(ref('Usuario')) },
                    400: erro('Dados inválidos'),
                    ...somenteAdmin,
                    404: erro('Usuário não encontrado'),
                    409: erro('Email já cadastrado'),
                },
            },
            delete: {
                tags: ['Usuários'],
                summary: 'Exclui um usuário e a foto dele no armazenamento',
                description: 'O administrador não pode excluir a própria conta.',
                security: protegida,
                responses: {
                    200: { description: 'Usuário excluído' },
                    ...somenteAdmin,
                    404: erro('Usuário não encontrado'),
                },
            },
        },
        '/perfil': {
            get: {
                tags: ['Perfil'],
                summary: 'Dados do usuário logado',
                security: protegida,
                responses: {
                    200: { description: 'Perfil', content: json(ref('Usuario')) },
                    401: erro('Não autenticado'),
                },
            },
            put: {
                tags: ['Perfil'],
                summary: 'Atualiza nome e email do usuário logado',
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['nome', 'email'],
                        properties: {
                            nome: { type: 'string', example: 'Maria Souza' },
                            email: { type: 'string', format: 'email', example: 'maria@email.com' },
                        },
                    }),
                },
                responses: {
                    200: { description: 'Perfil atualizado', content: json(ref('Usuario')) },
                    400: erro('Nome ou email inválido'),
                    409: erro('Email já cadastrado'),
                },
            },
        },
        '/perfil/senha': {
            put: {
                tags: ['Perfil'],
                summary: 'Altera (ou define) a senha do usuário logado',
                description: 'Quem entrou pelo Google e ainda não tem senha pode definir uma sem informar `senhaAtual`.',
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['novaSenha'],
                        properties: {
                            senhaAtual: { type: 'string' },
                            novaSenha: { type: 'string', minLength: senha.tamanhoMinimo },
                        },
                    }),
                },
                responses: {
                    200: { description: 'Senha alterada' },
                    400: erro('Senha atual incorreta ou nova senha curta demais'),
                },
            },
        },
        '/dashboard': {
            get: {
                tags: ['Dashboard'],
                summary: 'Resumo para a tela inicial',
                description: 'Estatísticas das previsões do usuário logado. Para administradores inclui também o objeto `sistema`.',
                security: protegida,
                responses: {
                    200: {
                        description: 'Resumo',
                        content: json({
                            type: 'object',
                            properties: {
                                totalPrevisoes: { type: 'integer', example: 8 },
                                cidadesConsultadas: { type: 'integer', example: 5 },
                                temperaturaMedia: { type: 'number', nullable: true, example: 22.7 },
                                maisQuente: { allOf: [ref('Previsao')], nullable: true },
                                maisFria: { allOf: [ref('Previsao')], nullable: true },
                                previsoesRecentes: { type: 'array', items: ref('Previsao') },
                                sistema: {
                                    type: 'object',
                                    description: 'Somente para administradores',
                                    properties: {
                                        totalUsuarios: { type: 'integer', example: 12 },
                                        novosUsuarios: { type: 'integer', example: 3 },
                                        diasNovosUsuarios: { type: 'integer', example: 7 },
                                        usuariosRecentes: { type: 'array', items: ref('Usuario') },
                                    },
                                },
                            },
                        }),
                    },
                },
            },
        },
        '/perfil/foto': {
            put: {
                tags: ['Perfil'],
                summary: 'Envia/troca a foto de perfil',
                externalDocs: documentacaoExterna('armazenamento'),
                description: chamaApiExterna('armazenamento') + `Upload \`multipart/form-data\` no campo \`foto\` (${tiposFoto}, até ${tamanhoMaximoMb} MB). A foto vai para o bucket S3/R2 e a anterior é apagada.`,
                security: protegida,
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['foto'],
                                properties: { foto: { type: 'string', format: 'binary' } },
                            },
                        },
                    },
                },
                responses: {
                    200: { description: 'Foto atualizada', content: json(ref('Usuario')) },
                    400: erro('Arquivo ausente, grande demais ou de tipo inválido'),
                    500: erro('Falha ao enviar para o armazenamento'),
                },
            },
            delete: {
                tags: ['Perfil'],
                summary: 'Remove a foto de perfil',
                security: protegida,
                responses: { 200: { description: 'Foto removida', content: json(ref('Usuario')) } },
            },
        },
        '/previsoes': {
            get: {
                tags: ['Previsões'],
                summary: 'Lista as previsões consultadas pelo usuário logado',
                security: protegida,
                responses: {
                    200: { description: 'Previsões', content: json({ type: 'array', items: ref('Previsao') }) },
                },
            },
            post: {
                tags: ['Previsões'],
                summary: 'Consulta o clima de uma cidade na Open-Meteo e salva',
                description:
                    chamaApiExterna('openMeteo') +
                    'Usa a Geocoding API da Open-Meteo para achar a cidade e a Forecast API para o clima atual e do dia.',
                externalDocs: documentacaoExterna('openMeteo'),
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['cidade'],
                        properties: { cidade: { type: 'string', example: 'Curitiba' } },
                    }),
                },
                responses: {
                    201: { description: 'Previsão criada', content: json(ref('Previsao')) },
                    400: erro('Cidade não informada'),
                    404: erro('Cidade não encontrada'),
                    500: erro('Erro de comunicação com a Open-Meteo'),
                },
            },
        },
        '/previsoes/localizacao': {
            post: {
                tags: ['Previsões'],
                summary: 'Consulta o clima pela localização do usuário',
                externalDocs: documentacaoExterna('bigDataCloud'),
                description:
                    chamaApiExterna('bigDataCloud', 'openMeteo') +
                    'Recebe as coordenadas obtidas pela geolocalização do navegador. A cidade é identificada pela API ' +
                    'de geocodificação reversa da BigDataCloud e o clima vem da Open-Meteo.',
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['latitude', 'longitude'],
                        properties: {
                            latitude: { type: 'number', minimum: -LIMITE_LATITUDE, maximum: LIMITE_LATITUDE, example: -25.4284 },
                            longitude: { type: 'number', minimum: -LIMITE_LONGITUDE, maximum: LIMITE_LONGITUDE, example: -49.2733 },
                        },
                    }),
                },
                responses: {
                    201: { description: 'Previsão criada', content: json(ref('Previsao')) },
                    400: erro('Coordenadas inválidas'),
                    404: erro('Cidade não identificada'),
                    502: erro('Erro de comunicação com a BigDataCloud ou a Open-Meteo'),
                },
            },
        },
        '/previsoes/{id}': {
            parameters: [idPath],
            delete: {
                tags: ['Previsões'],
                summary: 'Exclui uma previsão do usuário logado',
                security: protegida,
                responses: {
                    200: { description: 'Previsão excluída' },
                    404: erro('Previsão não encontrada'),
                },
            },
        },
        '/usuarios/{id}/senha': {
            parameters: [idPath],
            put: {
                tags: ['Usuários'],
                summary: 'Redefine a senha de um usuário',
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['novaSenha'],
                        properties: { novaSenha: { type: 'string', minLength: senha.tamanhoMinimo } },
                    }),
                },
                responses: {
                    200: { description: 'Senha redefinida' },
                    400: erro('Senha curta demais'),
                    ...somenteAdmin,
                    404: erro('Usuário não encontrado'),
                },
            },
        },
        '/usuarios/{id}/foto': {
            parameters: [idPath],
            put: {
                tags: ['Usuários'],
                summary: 'Envia a foto de um usuário',
                description: chamaApiExterna('armazenamento') + 'Mesmo comportamento de `PUT /perfil/foto`, para qualquer usuário.',
                externalDocs: documentacaoExterna('armazenamento'),
                security: protegida,
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: { type: 'object', required: ['foto'], properties: { foto: { type: 'string', format: 'binary' } } },
                        },
                    },
                },
                responses: {
                    200: { description: 'Foto atualizada', content: json(ref('Usuario')) },
                    400: erro('Arquivo ausente, grande demais ou de tipo inválido'),
                    ...somenteAdmin,
                    404: erro('Usuário não encontrado'),
                },
            },
            delete: {
                tags: ['Usuários'],
                summary: 'Remove a foto de um usuário',
                security: protegida,
                responses: {
                    200: { description: 'Foto removida', content: json(ref('Usuario')) },
                    ...somenteAdmin,
                    404: erro('Usuário não encontrado'),
                },
            },
        },
        '/publicacoes': {
            get: {
                tags: ['Timeline'],
                summary: 'Feed de publicações (paginado por cursor)',
                security: protegida,
                parameters: [
                    { name: 'antesDe', in: 'query', schema: { type: 'integer' }, description: 'Valor de `proximoCursor` da página anterior' },
                    { name: 'autorId', in: 'query', schema: { type: 'integer' }, description: 'Filtra as publicações de um usuário' },
                ],
                responses: {
                    200: {
                        description: `Até ${social.feedLimitePorPagina} publicações por página`,
                        content: json({
                            type: 'object',
                            properties: {
                                itens: { type: 'array', items: ref('Publicacao') },
                                proximoCursor: { type: 'integer', nullable: true },
                            },
                        }),
                    },
                },
            },
            post: {
                tags: ['Timeline'],
                summary: 'Cria uma publicação',
                externalDocs: documentacaoExterna('armazenamento'),
                description: chamaApiExterna('armazenamento') + 'Texto, imagem (salva no S3/R2) e/ou uma previsão do próprio usuário. Pelo menos um dos três é obrigatório.',
                security: protegida,
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                properties: {
                                    texto: { type: 'string', maxLength: social.publicacaoTamanhoMaximo },
                                    imagem: { type: 'string', format: 'binary' },
                                    previsaoId: { type: 'integer' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    201: { description: 'Publicação criada', content: json(ref('Publicacao')) },
                    400: erro('Publicação vazia ou grande demais'),
                    404: erro('Previsão não encontrada'),
                },
            },
        },
        '/publicacoes/{id}': {
            parameters: [idPath],
            delete: {
                tags: ['Timeline'],
                summary: 'Exclui uma publicação',
                description: 'Permitido para o autor ou um administrador.',
                security: protegida,
                responses: {
                    200: { description: 'Publicação excluída' },
                    403: erro('Sem permissão'),
                    404: erro('Publicação não encontrada'),
                },
            },
        },
        '/publicacoes/{id}/curtida': {
            parameters: [idPath],
            post: {
                tags: ['Timeline'],
                summary: 'Curte ou descurte uma publicação',
                security: protegida,
                responses: {
                    200: {
                        description: 'Novo estado',
                        content: json({
                            type: 'object',
                            properties: { curtidaPorMim: { type: 'boolean' }, totalCurtidas: { type: 'integer' } },
                        }),
                    },
                    404: erro('Publicação não encontrada'),
                },
            },
        },
        '/publicacoes/{id}/comentarios': {
            parameters: [idPath],
            get: {
                tags: ['Timeline'],
                summary: 'Lista os comentários de uma publicação',
                security: protegida,
                responses: {
                    200: { description: 'Comentários', content: json({ type: 'array', items: ref('Comentario') }) },
                    404: erro('Publicação não encontrada'),
                },
            },
            post: {
                tags: ['Timeline'],
                summary: 'Comenta uma publicação',
                security: protegida,
                requestBody: {
                    required: true,
                    content: json({
                        type: 'object',
                        required: ['texto'],
                        properties: { texto: { type: 'string', maxLength: social.comentarioTamanhoMaximo } },
                    }),
                },
                responses: {
                    201: { description: 'Comentário criado', content: json(ref('Comentario')) },
                    400: erro('Comentário vazio ou grande demais'),
                    404: erro('Publicação não encontrada'),
                },
            },
        },
        '/publicacoes/{id}/comentarios/{comentarioId}': {
            parameters: [idPath, { name: 'comentarioId', in: 'path', required: true, schema: { type: 'integer' } }],
            delete: {
                tags: ['Timeline'],
                summary: 'Exclui um comentário',
                description: 'Permitido para o autor do comentário, o autor da publicação ou um administrador.',
                security: protegida,
                responses: {
                    200: { description: 'Comentário excluído' },
                    403: erro('Sem permissão'),
                    404: erro('Comentário não encontrado'),
                },
            },
        },
        '/pessoas/{id}': {
            parameters: [idPath],
            get: {
                tags: ['Pessoas'],
                summary: 'Perfil público de um usuário',
                description: 'Email, telefone e endereço só aparecem para o próprio usuário ou para administradores.',
                security: protegida,
                responses: {
                    200: { description: 'Perfil', content: json(ref('Usuario')) },
                    404: erro('Usuário não encontrado'),
                },
            },
        },
        '/enderecos/cep/{cep}': {
            parameters: [{ name: 'cep', in: 'path', required: true, schema: { type: 'string' }, example: '01001000' }],
            get: {
                tags: ['Endereços'],
                summary: 'Busca um endereço pelo CEP no ViaCEP',
                description: chamaApiExterna('viaCep') + 'Usado no cadastro e na edição de perfil para preencher o endereço automaticamente.',
                externalDocs: documentacaoExterna('viaCep'),
                security: protegida,
                responses: {
                    200: {
                        description: 'Endereço',
                        content: json({
                            type: 'object',
                            properties: {
                                cep: { type: 'string' },
                                logradouro: { type: 'string' },
                                bairro: { type: 'string' },
                                cidade: { type: 'string' },
                                uf: { type: 'string' },
                            },
                        }),
                    },
                    400: erro('CEP inválido'),
                    404: erro('CEP não encontrado'),
                    502: erro('Erro de comunicação com o ViaCEP'),
                },
            },
        },
    },
};

const METODOS_HTTP = ['get', 'post', 'put', 'patch', 'delete'];

const completarRespostas = (especificacao) => {
    for (const operacoes of Object.values(especificacao.paths)) {
        for (const metodo of METODOS_HTTP) {
            const operacao = operacoes[metodo];
            if (!operacao) continue;
            if (operacao.security && !operacao.responses[401]) {
                operacao.responses[401] = erro('Token ausente, inválido, expirado ou conta desativada');
            }
            if (!operacao.responses[500]) {
                operacao.responses[500] = erro('Erro interno');
            }
        }
    }
    return especificacao;
};

module.exports = completarRespostas(spec);
