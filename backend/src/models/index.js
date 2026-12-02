const Usuario = require('./Usuario');
const Previsao = require('./Previsao');
const Publicacao = require('./Publicacao');
const Curtida = require('./Curtida');
const Comentario = require('./Comentario');

Usuario.hasMany(Publicacao, { foreignKey: 'usuarioId', as: 'publicacoes' });
Publicacao.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'autor' });
Publicacao.belongsTo(Previsao, { foreignKey: 'previsaoId', as: 'previsao' });
Publicacao.hasMany(Curtida, { foreignKey: 'publicacaoId', as: 'curtidas' });
Publicacao.hasMany(Comentario, { foreignKey: 'publicacaoId', as: 'comentarios' });
Comentario.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'autor' });
Comentario.belongsTo(Publicacao, { foreignKey: 'publicacaoId', as: 'publicacao' });
Curtida.belongsTo(Publicacao, { foreignKey: 'publicacaoId', as: 'publicacao' });

module.exports = { Usuario, Previsao, Publicacao, Curtida, Comentario };
