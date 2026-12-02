const express = require('express');
const usuarioRoutes = require('./usuarioRoutes.js');
const authRoutes = require('./authRoutes.js');
const previsaoRoutes = require('./previsaoRoutes.js');
const perfilRoutes = require('./perfilRoutes.js');
const dashboardRoutes = require('./dashboardRoutes.js');
const publicacaoRoutes = require('./publicacaoRoutes.js');
const enderecoRoutes = require('./enderecoRoutes.js');
const pessoaRoutes = require('./pessoaRoutes.js');

const router = express.Router();

router.use('/usuarios', usuarioRoutes);
router.use('/login', authRoutes);
router.use('/previsoes', previsaoRoutes);
router.use('/perfil', perfilRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/publicacoes', publicacaoRoutes);
router.use('/enderecos', enderecoRoutes);
router.use('/pessoas', pessoaRoutes);

module.exports = router;