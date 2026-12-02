const express = require('express');
const router = express.Router();
const publicacaoController = require('../controllers/publicacaoController');
const { autenticar } = require('../middlewares/authMiddleware');
const { uploadImagem } = require('../middlewares/uploadMiddleware');

router.use(autenticar);

router.get('/', publicacaoController.listarFeed);
router.post('/', uploadImagem('imagem'), publicacaoController.criarPublicacao);
router.delete('/:id', publicacaoController.excluirPublicacao);
router.post('/:id/curtida', publicacaoController.alternarCurtida);
router.get('/:id/comentarios', publicacaoController.listarComentarios);
router.post('/:id/comentarios', publicacaoController.criarComentario);
router.delete('/:id/comentarios/:comentarioId', publicacaoController.excluirComentario);

module.exports = router;
