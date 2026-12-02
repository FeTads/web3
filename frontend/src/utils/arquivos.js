import config from '../config/app';

const BYTES_POR_MB = 1024 * 1024;

export const validarImagem = (arquivo) => {
    const { tiposPermitidos, tamanhoMaximoMb, extensoes } = config.upload;
    if (!tiposPermitidos.includes(arquivo.type)) {
        return `Envie uma imagem ${extensoes}.`;
    }
    if (arquivo.size > tamanhoMaximoMb * BYTES_POR_MB) {
        return `A imagem deve ter no máximo ${tamanhoMaximoMb} MB.`;
    }
    return null;
};
