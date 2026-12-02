import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Trash2 } from 'lucide-react';
import Avatar from '../Avatar/Avatar';
import { getComentarios, comentar, excluirComentario } from '../../services/publicacaoService';
import { tempoRelativo } from '../../utils/data';
import config from '../../config/app';

const { social } = config;

function Comentarios({ publicacaoId, onTotalAlterado }) {
    const [comentarios, setComentarios] = useState(null);
    const [texto, setTexto] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        getComentarios(publicacaoId)
            .then(setComentarios)
            .catch(() => setErro('Erro ao carregar comentários'));
    }, [publicacaoId]);

    const atualizar = (lista) => {
        setComentarios(lista);
        onTotalAlterado(lista.length);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!texto.trim()) return;
        setEnviando(true);
        setErro(null);
        try {
            const novo = await comentar(publicacaoId, texto.trim());
            atualizar([...comentarios, novo]);
            setTexto('');
        } catch (err) {
            setErro(err.response?.data?.err || 'Erro ao comentar');
        } finally {
            setEnviando(false);
        }
    };

    const handleExcluir = async (comentarioId) => {
        try {
            await excluirComentario(publicacaoId, comentarioId);
            atualizar(comentarios.filter((comentario) => comentario.id !== comentarioId));
        } catch (err) {
            setErro(err.response?.data?.err || 'Erro ao excluir comentário');
        }
    };

    return (
        <div className="comentarios">
            {comentarios === null && !erro && <span className="texto-secundario">Carregando...</span>}

            {comentarios?.map((comentario) => (
                <div key={comentario.id} className="comentario">
                    <Link to={`/pessoas/${comentario.autor.id}`}>
                        <Avatar nome={comentario.autor.nome} foto={comentario.autor.foto} tamanho={30} />
                    </Link>
                    <div className="comentario-balao">
                        <div className="comentario-topo">
                            <Link to={`/pessoas/${comentario.autor.id}`} className="link-nome">{comentario.autor.nome}</Link>
                            <span className="texto-secundario">{tempoRelativo(comentario.createdAt)}</span>
                            {comentario.podeExcluir && (
                                <button className="icone-acao" onClick={() => handleExcluir(comentario.id)} title="Excluir comentário">
                                    <Trash2 size={13} />
                                </button>
                            )}
                        </div>
                        <p>{comentario.texto}</p>
                    </div>
                </div>
            ))}

            {erro && <div className="form-erro">{erro}</div>}

            <form className="comentario-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    maxLength={social.comentarioTamanhoMaximo}
                    placeholder="Escreva um comentário..."
                />
                <button type="submit" className="btn-primary" disabled={enviando || !texto.trim()} title="Comentar">
                    <Send size={14} />
                </button>
            </form>
        </div>
    );
}

export default Comentarios;
