const { rateLimit } = require('express-rate-limit');
const { login } = require('../config/app');

const limiteLogin = rateLimit({
    windowMs: login.janelaMs,
    limit: login.maxTentativas,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: { err: 'Muitas tentativas de login. Tente novamente em alguns minutos.' },
});

module.exports = { limiteLogin };
