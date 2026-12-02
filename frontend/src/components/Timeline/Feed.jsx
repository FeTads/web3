import { useEffect, useState } from 'react';
import Composer from './Composer';
import PublicacaoCard from './PublicacaoCard';
import { getFeed } from '../../services/publicacaoService';
import './Timeline.css';

function Feed({ autorId, mostrarComposer, mensagemVazia }) {
    const [itens, setItens] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    const carregar = async (antesDe) => {
        setCarregando(true);
        setErro(null);
        try {
            const pagina = await getFeed({ antesDe, autorId });
            setItens((atuais) => (antesDe ? [...atuais, ...pagina.itens] : pagina.itens));
            setCursor(pagina.proximoCursor);
        } catch (err) {
            setErro(err.response?.data?.err || 'Erro ao carregar a timeline');
        } finally {
            setCarregando(false);
        }
    };

    useEffect(() => {
        carregar(null);
    }, [autorId]);

    const adicionar = (publicacao) => setItens((atuais) => [publicacao, ...atuais]);
    const remover = (id) => setItens((atuais) => atuais.filter((publicacao) => publicacao.id !== id));

    return (
        <div className="feed">
            {mostrarComposer && <Composer onPublicado={adicionar} />}

            {itens.map((publicacao) => (
                <PublicacaoCard key={publicacao.id} publicacao={publicacao} onExcluida={remover} />
            ))}

            {erro && <div className="form-erro">{erro}</div>}
            {carregando && <div className="feed-mensagem">Carregando...</div>}
            {!carregando && !erro && itens.length === 0 && <div className="feed-mensagem">{mensagemVazia}</div>}

            {cursor && !carregando && (
                <button className="btn-secondary feed-mais" onClick={() => carregar(cursor)}>
                    Carregar mais
                </button>
            )}
        </div>
    );
}

export default Feed;
