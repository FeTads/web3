const bcrypt = require('bcrypt');
const { Usuario, Publicacao } = require('../models');
const storageService = require('./storageService');
const { senha: configSenha } = require('../config/app');

const PASTA_FOTOS = 'usuarios';
const CAMPOS_PUBLICOS = ['id', 'nome', 'foto', 'papel', 'bio', 'cidade', 'uf', 'createdAt'];

const gerarHash = (senha) => bcrypt.hash(senha, configSenha.rodadasHash);

const formatarUsuario = async (usuario) => {
    if (!usuario) return null;
    const dados = usuario.toJSON();
    delete dados.senha;
    dados.foto = await storageService.urlDoArquivo(dados.foto);
    return dados;
};

const formatarAutor = async (usuario) => {
    if (!usuario) return null;
    return {
        id: usuario.id,
        nome: usuario.nome,
        papel: usuario.papel,
        foto: await storageService.urlDoArquivo(usuario.foto),
    };
};

const obterIdentidade = async (id) => {
    const usuario = await Usuario.findByPk(id, { attributes: ['id', 'nome', 'papel', 'ativo'] });
    return usuario ? usuario.toJSON() : null;
};

const obterTodosUsuarios = async () => {
    const usuarios = await Usuario.findAll({ order: [['nome', 'ASC']] });
    return await Promise.all(usuarios.map(formatarUsuario));
};

const obterUsuarioPorId = async (id) => {
    return await formatarUsuario(await Usuario.findByPk(id));
};

const obterRecentes = async (limite) => {
    const usuarios = await Usuario.findAll({ order: [['id', 'DESC']], limit: limite });
    return await Promise.all(usuarios.map(formatarUsuario));
};

const obterPerfilPublico = async (id, incluirDadosPrivados) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    const completo = await formatarUsuario(usuario);
    const perfil = incluirDadosPrivados
        ? completo
        : Object.fromEntries(CAMPOS_PUBLICOS.map((campo) => [campo, completo[campo]]));
    perfil.totalPublicacoes = await Publicacao.count({ where: { usuarioId: id } });
    return perfil;
};

const criarUsuario = async ({ senha, ...dados }) => {
    const usuario = await Usuario.create({
        ...dados,
        senha: senha ? await gerarHash(senha) : null,
    });
    return await obterUsuarioPorId(usuario.id);
};

const encontrarOuCriarPorEmail = async ({ email, nome }) => {
    const [usuario] = await Usuario.findOrCreate({
        where: { email },
        defaults: { nome: nome || email, senha: null },
    });
    return usuario;
};

const atualizarUsuario = async (id, dados) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    return await formatarUsuario(await usuario.update(dados));
};

const deletarUsuario = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    const imagens = await Publicacao.findAll({ where: { usuarioId: id }, attributes: ['imagem'] });
    await usuario.destroy();
    await storageService.removerArquivo(usuario.foto);
    await Promise.all(imagens.map((publicacao) => storageService.removerArquivo(publicacao.imagem)));
    return usuario;
};

const obterPerfil = async (id) => {
    const usuario = await Usuario.scope('comSenha').findByPk(id);
    if (!usuario) {
        return null;
    }
    const dados = await formatarUsuario(usuario);
    dados.temSenha = Boolean(usuario.senha);
    return dados;
};

const conferirCredenciais = async (email, senha) => {
    const usuario = await Usuario.scope('comSenha').findOne({ where: { email } });
    if (!usuario || !usuario.senha) {
        return null;
    }
    const confere = await bcrypt.compare(senha, usuario.senha);
    return confere ? usuario : null;
};

const alterarSenha = async (id, senhaAtual, novaSenha) => {
    const usuario = await Usuario.scope('comSenha').findByPk(id);
    if (!usuario) {
        return null;
    }
    if (usuario.senha) {
        const confere = await bcrypt.compare(senhaAtual || '', usuario.senha);
        if (!confere) {
            throw new Error('SENHA_ATUAL_INCORRETA');
        }
    }
    await usuario.update({ senha: await gerarHash(novaSenha) });
    return true;
};

const redefinirSenha = async (id, novaSenha) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    await usuario.update({ senha: await gerarHash(novaSenha) });
    return true;
};

const atualizarFoto = async (id, arquivo) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    const fotoAntiga = usuario.foto;
    const chave = await storageService.salvarArquivo(arquivo, `${PASTA_FOTOS}/${id}`);
    await usuario.update({ foto: chave });
    await storageService.removerArquivo(fotoAntiga);
    return await obterPerfil(id);
};

const removerFoto = async (id) => {
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
        return null;
    }
    await storageService.removerArquivo(usuario.foto);
    await usuario.update({ foto: null });
    return await obterPerfil(id);
};

const contarUsuarios = (filtro = {}) => Usuario.count({ where: filtro });

module.exports = {
    formatarUsuario,
    formatarAutor,
    obterIdentidade,
    obterTodosUsuarios,
    obterUsuarioPorId,
    obterRecentes,
    obterPerfilPublico,
    criarUsuario,
    encontrarOuCriarPorEmail,
    atualizarUsuario,
    deletarUsuario,
    obterPerfil,
    conferirCredenciais,
    alterarSenha,
    redefinirSenha,
    atualizarFoto,
    removerFoto,
    contarUsuarios,
};
