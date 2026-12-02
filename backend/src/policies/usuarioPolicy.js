const { PAPEIS } = require('../config/papeis');

const negar = (motivo) => ({ permitido: false, motivo });
const permitir = () => ({ permitido: true });

const ehAdmin = (usuario) => usuario?.papel === PAPEIS.ADMIN;

const podeDefinirPapel = (logado, alvoId, novoPapel) => {
    if (novoPapel === undefined) return permitir();
    if (!ehAdmin(logado)) return negar('Apenas administradores podem alterar papéis');
    if (Number(alvoId) === logado.id && novoPapel !== PAPEIS.ADMIN) {
        return negar('Você não pode remover o seu próprio acesso de administrador');
    }
    return permitir();
};

const podeExcluir = (logado, alvoId) => {
    if (!ehAdmin(logado)) return negar('Apenas administradores podem excluir usuários');
    if (Number(alvoId) === logado.id) return negar('Você não pode excluir a sua própria conta');
    return permitir();
};

const podeAlterarStatus = (logado, alvoId, ativo) => {
    if (ativo === undefined) return permitir();
    if (!ehAdmin(logado)) return negar('Apenas administradores podem ativar ou desativar contas');
    if (Number(alvoId) === logado.id && ativo === false) {
        return negar('Você não pode desativar a sua própria conta');
    }
    return permitir();
};

const podeVerDadosDoSistema = (logado) => ehAdmin(logado);

const podeVerDadosPrivados = (logado, alvoId) => ehAdmin(logado) || Number(alvoId) === logado.id;

module.exports = {
    ehAdmin,
    podeDefinirPapel,
    podeAlterarStatus,
    podeExcluir,
    podeVerDadosDoSistema,
    podeVerDadosPrivados,
};
