const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { limiteLogin } = require('../middlewares/rateLimitMiddleware');

router.use(limiteLogin);

router.post('/', authController.login);
router.post('/google', authController.loginGoogle);

module.exports = router;
