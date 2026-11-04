const express = require('express');
const router = express.Router();
const previsaoController = require('../controllers/previsaoController');
const { autenticar } = require('../middlewares/authMiddleware');

router.get('/', autenticar, previsaoController.buscarPrevisoes);
router.post('/', autenticar, previsaoController.criarPrevisao);
router.delete('/:id', autenticar, previsaoController.deletarPrevisao);

module.exports = router;
