const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const config = require('../config/app');

const { storage, upload, urlPublica } = config;
const usarS3 = Boolean(storage.bucket && storage.accessKeyId && storage.secretAccessKey);
const pastaLocal = path.resolve(__dirname, '..', '..', storage.pastaLocal);

const s3 = usarS3
    ? new S3Client({
        region: storage.regiao,
        endpoint: storage.endpoint,
        requestChecksumCalculation: 'WHEN_REQUIRED',
        responseChecksumValidation: 'WHEN_REQUIRED',
        credentials: {
            accessKeyId: storage.accessKeyId,
            secretAccessKey: storage.secretAccessKey,
        },
    })
    : null;

const driver = () => (usarS3 ? 's3' : 'local');

const salvarArquivo = async (arquivo, pasta) => {
    const extensao = upload.tiposPermitidos[arquivo.mimetype];
    const chave = `${pasta}/${crypto.randomUUID()}.${extensao}`;

    if (usarS3) {
        await s3.send(new PutObjectCommand({
            Bucket: storage.bucket,
            Key: chave,
            Body: arquivo.buffer,
            ContentType: arquivo.mimetype,
        }));
        return chave;
    }

    const destino = path.join(pastaLocal, chave);
    await fs.mkdir(path.dirname(destino), { recursive: true });
    await fs.writeFile(destino, arquivo.buffer);
    return chave;
};

const removerArquivo = async (chave) => {
    if (!chave) return;
    try {
        if (usarS3) {
            await s3.send(new DeleteObjectCommand({ Bucket: storage.bucket, Key: chave }));
        } else {
            await fs.unlink(path.join(pastaLocal, chave));
        }
    } catch (err) {
        console.warn('Não foi possível remover o arquivo:', err.message);
    }
};

const urlDoArquivo = async (chave) => {
    if (!chave) return null;
    if (usarS3) {
        return await getSignedUrl(
            s3,
            new GetObjectCommand({ Bucket: storage.bucket, Key: chave }),
            { expiresIn: storage.urlExpiraEmSegundos }
        );
    }
    return `${urlPublica}/uploads/${chave}`;
};

module.exports = { driver, salvarArquivo, removerArquivo, urlDoArquivo, pastaLocal };
