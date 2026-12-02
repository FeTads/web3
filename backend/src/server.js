const config = require('./config/app');
require('./models');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const router = require('./routes/routes');
const swaggerSpec = require('./docs/swagger');
const storageService = require('./services/storageService');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: swaggerSpec.info.title }));
app.get('/docs.json', (req, res) => res.json(swaggerSpec));
app.use('/uploads', express.static(storageService.pastaLocal));

app.use(router);

app.listen(config.porta, () => {
    console.log(`Servidor rodando na porta ${config.porta}`);
    console.log(`Documentação em ${config.urlPublica}/docs`);
    console.log(`Fotos armazenadas em: ${storageService.driver() === 's3' ? `bucket "${config.storage.bucket}"` : 'disco local'}`);
});
