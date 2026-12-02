const express = require('express');
const router = express.Router();
const pessoaController = require('../controllers/pessoaController');
const { autenticar } = require('../middlewares/authMiddleware');

router.get('/:id', autenticar, pessoaController.buscarPessoa);

module.exports = router;
