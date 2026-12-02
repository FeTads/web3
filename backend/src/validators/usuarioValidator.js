const { senha: configSenha, perfil: configPerfil } = require('../config/app');
const { LISTA_PAPEIS } = require('../config/papeis');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CEP_REGEX = /^\d{8}$/;
const TELEFONE_REGEX = /^\d{10,11}$/;
const UF_REGEX = /^[A-Z]{2}$/;
const DATA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const CAMPOS_PERFIL = ['nome', 'email', 'telefone', 'dataNascimento', 'cep', 'logradouro', 'bairro', 'cidade', 'uf', 'bio'];

const textoPreenchido = (valor) => typeof valor === 'string' && valor.trim().length > 0;
const somenteDigitos = (valor) => (typeof valor === 'string' ? valor.replace(/\D/g, '') : valor);
const textoOuNulo = (valor) => (typeof valor === 'string' && valor.trim() ? valor.trim() : null);

const normalizarPerfil = (corpo) => {
    const dados = {};
    for (const campo of CAMPOS_PERFIL) {
        if (corpo[campo] !== undefined) dados[campo] = corpo[campo];
    }
    if (dados.nome !== undefined) dados.nome = typeof dados.nome === 'string' ? dados.nome.trim() : dados.nome;
    if (dados.email !== undefined) dados.email = typeof dados.email === 'string' ? dados.email.trim().toLowerCase() : dados.email;
    if (dados.telefone !== undefined) dados.telefone = textoOuNulo(somenteDigitos(dados.telefone));
    if (dados.cep !== undefined) dados.cep = textoOuNulo(somenteDigitos(dados.cep));
    if (dados.uf !== undefined) dados.uf = textoOuNulo(dados.uf)?.toUpperCase() ?? null;
    for (const campo of ['logradouro', 'bairro', 'cidade', 'bio', 'dataNascimento']) {
        if (dados[campo] !== undefined) dados[campo] = textoOuNulo(dados[campo]);
    }
    return dados;
};

const dataValida = (valor) => {
    if (!DATA_REGEX.test(valor)) return false;
    const data = new Date(`${valor}T00:00:00`);
    return !Number.isNaN(data.getTime()) && data <= new Date();
};

const validarPerfil = (dados) => {
    if (!textoPreenchido(dados.nome) || !textoPreenchido(dados.email)) {
        return 'Preencha nome e email';
    }
    if (!EMAIL_REGEX.test(dados.email)) return 'Email inválido';
    if (dados.telefone && !TELEFONE_REGEX.test(dados.telefone)) return 'Telefone deve ter DDD + número (10 ou 11 dígitos)';
    if (dados.cep && !CEP_REGEX.test(dados.cep)) return 'CEP deve ter 8 dígitos';
    if (dados.uf && !UF_REGEX.test(dados.uf)) return 'UF inválida';
    if (dados.dataNascimento && !dataValida(dados.dataNascimento)) return 'Data de nascimento inválida';
    if (dados.bio && dados.bio.length > configPerfil.bioTamanhoMaximo) {
        return `A bio deve ter no máximo ${configPerfil.bioTamanhoMaximo} caracteres`;
    }
    return null;
};

const validarSenha = (senha) => {
    if (typeof senha !== 'string' || senha.length < configSenha.tamanhoMinimo) {
        return `A senha deve ter pelo menos ${configSenha.tamanhoMinimo} caracteres`;
    }
    return null;
};

const validarPapel = (papel) => {
    if (papel !== undefined && !LISTA_PAPEIS.includes(papel)) {
        return 'Papel inválido';
    }
    return null;
};

const validarAtivo = (ativo) => {
    if (ativo !== undefined && typeof ativo !== 'boolean') {
        return 'Status inválido';
    }
    return null;
};

const validarCep = (cep) => (CEP_REGEX.test(somenteDigitos(cep) || '') ? null : 'CEP deve ter 8 dígitos');

const validarCadastro = (dados, { senha, papel, ativo }) => {
    const erro = validarPerfil(dados) || validarPapel(papel) || validarAtivo(ativo);
    if (erro) return erro;
    if (senha !== undefined && senha !== '') return validarSenha(senha);
    return null;
};

const validarAtualizacao = (dados, { papel, ativo }) => validarPerfil(dados) || validarPapel(papel) || validarAtivo(ativo);

module.exports = {
    normalizarPerfil,
    validarPerfil,
    validarSenha,
    validarPapel,
    validarCep,
    validarCadastro,
    validarAtualizacao,
    somenteDigitos,
};
