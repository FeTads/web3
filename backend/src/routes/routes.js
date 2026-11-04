const express = require('express');
const usuarioRoutes = require('./usuarioRoutes.js');
const authRoutes = require('./authRoutes.js');
const previsaoRoutes = require('./previsaoRoutes.js');

const router = express.Router();

router.use('/usuarios', usuarioRoutes);
router.use('/login', authRoutes);
router.use('/previsoes', previsaoRoutes);

module.exports = router;