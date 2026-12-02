const multer = require('multer');
const { upload: configUpload } = require('../config/app');

const tamanhoMaximoMb = configUpload.tamanhoMaximoBytes / (1024 * 1024);
const extensoesAceitas = Object.values(configUpload.tiposPermitidos).map((ext) => ext.toUpperCase()).join(', ');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: configUpload.tamanhoMaximoBytes },
    fileFilter: (req, file, cb) => {
        if (!configUpload.tiposPermitidos[file.mimetype]) {
            return cb(new Error('TIPO_INVALIDO'));
        }
        cb(null, true);
    },
});

const uploadImagem = (campo) => (req, res, next) => {
    upload.single(campo)(req, res, (err) => {
        if (!err) return next();
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ err: `A imagem deve ter no máximo ${tamanhoMaximoMb} MB` });
        }
        if (err.message === 'TIPO_INVALIDO') {
            return res.status(400).json({ err: `Envie uma imagem ${extensoesAceitas}` });
        }
        return res.status(400).json({ err: 'Erro ao processar o arquivo' });
    });
};

const uploadFoto = uploadImagem('foto');

module.exports = { uploadImagem, uploadFoto };
