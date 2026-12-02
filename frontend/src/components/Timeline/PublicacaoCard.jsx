import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import Avatar from '../Avatar/Avatar';
import PrevisaoAnexo from './PrevisaoAnexo';
import Comentarios from './Comentarios';
import { alternarCurtida, excluirPublicacao } from '../../services/publicacaoService';
import { PAPEIS, ROTULOS_PAPEIS } from '../../config/papeis';
import { formatarDataHora, tempoRelativo } from '../../utils/data';

function PublicacaoCard({ publicacao, onExcluida }) {
    const [curtida, setCurtida] = useState({ curtidaPorMim: publicacao.curtidaPorMim, totalCurtidas: publicacao.totalCurtidas });
    const [totalComentarios, setTotalComentarios] = useState(publicacao.totalComentarios);
    const [comentariosAbertos, setComentariosAbertos] = useState(false);
    const [erro, setErro] = useState(null);

    const { autor } = publicacao;

    const handleCurtir = async () => {
        const anterior = curtida;
        setCurtida({
            curtidaPorMim: !anterior.curtidaPorMim,
            totalCurtidas: anterior.totalCurtidas + (anterior.curtidaPorMim ? -1 : 1),
        });
        try {
            setCurtida(await alternarCurtida(publicacao.id));
        } catch {
            setCurtida(anterior);
        }
    };

    const handleExcluir = async () => {
        if (!window.confirm('Excluir esta publicação?')) return;
        try {
            await excluirPublicacao(publicacao.id);
            onExcluida(publicacao.id);
        } catch (err) {
            setErro(err.response?.data?.err || 'Erro ao excluir');
        }
    };

    return (
        <article className="card publicacao">
            <header className="publicacao-topo">
                <Link to={`/pessoas/${autor.id}`}>
                    <Avatar nome={autor.nome} foto={autor.foto} tamanho={42} />
                </Link>
                <div className="publicacao-autor">
                    <div>
                        <Link to={`/pessoas/${autor.id}`} className="link-nome">{autor.nome}</Link>
                        {autor.papel === PAPEIS.ADMIN && <span className="papel-badge">{ROTULOS_PAPEIS[autor.papel]}</span>}
                    </div>
                    <span className="texto-secundario" title={formatarDataHora(publicacao.createdAt)}>
                        {tempoRelativo(publicacao.createdAt)}
                    </span>
                </div>
                {publicacao.podeExcluir && (
                    <button className="icone-acao" onClick={handleExcluir} title="Excluir publicação">
                        <Trash2 size={16} />
                    </button>
                )}
            </header>

            {publicacao.texto && <p className="publicacao-texto">{publicacao.texto}</p>}
            {publicacao.previsao && <PrevisaoAnexo previsao={publicacao.previsao} />}
            {publicacao.imagem && <img className="publicacao-imagem" src={publicacao.imagem} alt="Imagem da publicação" />}

            {erro && <div className="form-erro">{erro}</div>}

            <footer className="publicacao-acoes">
                <button className={`acao ${curtida.curtidaPorMim ? 'acao-ativa' : ''}`} onClick={handleCurtir}>
                    <Heart size={18} fill={curtida.curtidaPorMim ? 'currentColor' : 'none'} />
                    {curtida.totalCurtidas}
                </button>
                <button className={`acao ${comentariosAbertos ? 'acao-aberta' : ''}`} onClick={() => setComentariosAbertos((aberto) => !aberto)}>
                    <MessageCircle size={18} />
                    {totalComentarios}
                </button>
            </footer>

            {comentariosAbertos && (
                <Comentarios publicacaoId={publicacao.id} onTotalAlterado={setTotalComentarios} />
            )}
        </article>
    );
}

export default PublicacaoCard;
