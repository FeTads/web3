import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, CalendarDays, Mail, Phone, Pencil, MessageSquareText } from 'lucide-react';
import Avatar from '../../components/Avatar/Avatar';
import Feed from '../../components/Timeline/Feed';
import { useAuth } from '../../contexts/AuthContext';
import { getPessoa } from '../../services/pessoaService';
import { PAPEIS, ROTULOS_PAPEIS } from '../../config/papeis';
import { formatarData } from '../../utils/data';
import { mascararTelefone } from '../../utils/mascaras';
import './Pessoa.css';

function Pessoa() {
    const { id } = useParams();
    const { usuario: logado, ehAdmin } = useAuth();
    const [pessoa, setPessoa] = useState(null);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        setPessoa(null);
        setErro(null);
        getPessoa(id)
            .then(setPessoa)
            .catch((err) => setErro(err.response?.data?.err || 'Usuário não encontrado'));
    }, [id]);

    if (erro) {
        return <div className="page-container"><div className="form-erro">{erro}</div></div>;
    }

    if (!pessoa) {
        return <div className="page-container">Carregando...</div>;
    }

    const ehEu = pessoa.id === logado?.id;
    const linkEdicao = ehEu ? '/perfil' : ehAdmin ? `/usuarios/${pessoa.id}/editar` : null;
    const local = [pessoa.cidade, pessoa.uf].filter(Boolean).join(' / ');

    return (
        <div className="page-container pessoa">
            <section className="card pessoa-cabecalho">
                <Avatar nome={pessoa.nome} foto={pessoa.foto} tamanho={110} />
                <div className="pessoa-info">
                    <div className="pessoa-nome">
                        <h1>{pessoa.nome}</h1>
                        {pessoa.papel === PAPEIS.ADMIN && <span className="papel-badge">{ROTULOS_PAPEIS[pessoa.papel]}</span>}
                        {pessoa.ativo === false && <span className="badge-inativo">Bloqueado</span>}
                    </div>
                    {pessoa.bio && <p className="pessoa-bio">{pessoa.bio}</p>}
                    <div className="pessoa-meta">
                        {local && <span><MapPin size={14} /> {local}</span>}
                        <span><CalendarDays size={14} /> Membro desde {formatarData(pessoa.createdAt)}</span>
                        <span><MessageSquareText size={14} /> {pessoa.totalPublicacoes} publicações</span>
                        {pessoa.email && <span><Mail size={14} /> {pessoa.email}</span>}
                        {pessoa.telefone && <span><Phone size={14} /> {mascararTelefone(pessoa.telefone)}</span>}
                    </div>
                </div>
                {linkEdicao && (
                    <Link to={linkEdicao} className="btn-secondary pessoa-editar">
                        <Pencil size={16} /> Editar
                    </Link>
                )}
            </section>

            <Feed
                key={pessoa.id}
                autorId={pessoa.id}
                mostrarComposer={ehEu}
                mensagemVazia={ehEu ? 'Você ainda não publicou nada.' : `${pessoa.nome} ainda não publicou nada.`}
            />
        </div>
    );
}

export default Pessoa;
