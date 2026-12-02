const express = require('express');
const router = express.Router();
const perfilController = require('../controllers/perfilController');
const { autenticar } = require('../middlewares/authMiddleware');
const { uploadFoto } = require('../middlewares/uploadMiddleware');

router.get('/', autenticar, perfilController.buscarPerfil);
router.put('/', autenticar, perfilController.atualizarPerfil);
router.put('/senha', autenticar, perfilController.alterarSenha);
router.put('/foto', autenticar, uploadFoto, perfilController.enviarFoto);
router.delete('/foto', autenticar, perfilController.removerFoto);

module.exports = router;
