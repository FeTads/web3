const express = require('express');
const router = express.Router();
const enderecoController = require('../controllers/enderecoController');
const { autenticar } = require('../middlewares/authMiddleware');

router.get('/cep/:cep', autenticar, enderecoController.buscarPorCep);

module.exports = router;
