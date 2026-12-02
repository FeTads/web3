const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { autenticar } = require('../middlewares/authMiddleware');
const { autorizar } = require('../middlewares/autorizacaoMiddleware');
const { uploadFoto } = require('../middlewares/uploadMiddleware');
const { PAPEIS } = require('../config/papeis');

router.use(autenticar, autorizar(PAPEIS.ADMIN));

router.get('/', usuarioController.buscarUsuarios);
router.get('/:id', usuarioController.buscarUsuario);
router.post('/', usuarioController.criarUsuario);
router.put('/:id', usuarioController.atualizarUsuario);
router.put('/:id/senha', usuarioController.redefinirSenha);
router.put('/:id/foto', uploadFoto, usuarioController.enviarFoto);
router.delete('/:id/foto', usuarioController.removerFoto);
router.delete('/:id', usuarioController.deletarUsuario);

module.exports = router;
