import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, CloudSun, MapPin, Thermometer, Flame, Snowflake, ArrowRight, MessageSquareText } from 'lucide-react';
import Avatar from '../../components/Avatar/Avatar';
import Feed from '../../components/Timeline/Feed';
import { useAuth } from '../../contexts/AuthContext';
import { getDashboard } from '../../services/dashboardService';
import { descreverTempo } from '../../utils/tempo';
import { formatarTemperatura } from '../../utils/temperatura';
import { formatarData } from '../../utils/data';
import './Home.css';

const HORA_TARDE = 12;
const HORA_NOITE = 18;

const saudacao = () => {
    const hora = new Date().getHours();
    if (hora < HORA_TARDE) return 'Bom dia';
    if (hora < HORA_NOITE) return 'Boa tarde';
    return 'Boa noite';
};

function Numero({ icone: Icone, titulo, valor, detalhe }) {
    return (
        <div className="dash-numero">
            <Icone size={18} />
            <div>
                <div className="dash-numero-valor">{valor}</div>
                <div className="texto-secundario">{titulo}</div>
                {detalhe && <div className="dash-numero-detalhe">{detalhe}</div>}
            </div>
        </div>
    );
}

function Destaque({ titulo, icone: Icone, previsao }) {
    if (!previsao) return null;
    const tempo = descreverTempo(previsao.codigoTempo);
    const IconeTempo = tempo.icone;
    return (
        <div className="dash-destaque">
            <div className="dash-destaque-titulo"><Icone size={14} /> {titulo}</div>
            <div className="dash-destaque-corpo">
                <IconeTempo size={28} color="var(--primary-color)" />
                <div>
                    <div className="dash-destaque-temp">{formatarTemperatura(previsao.temperatura)}</div>
                    <div className="texto-secundario">{previsao.cidade}</div>
                </div>
            </div>
        </div>
    );
}

function PainelLateral({ dados }) {
    if (!dados) {
        return <div className="card texto-secundario">Carregando...</div>;
    }

    const { sistema } = dados;

    return (
        <>
            <section className="card">
                <h2>Seus números</h2>
                <div className="dash-numeros">
                    <Numero icone={MessageSquareText} titulo="Publicações" valor={dados.minhasPublicacoes} />
                    <Numero icone={CloudSun} titulo="Previsões" valor={dados.totalPrevisoes} />
                    <Numero icone={MapPin} titulo="Cidades" valor={dados.cidadesConsultadas} />
                    <Numero icone={Thermometer} titulo="Temp. média" valor={formatarTemperatura(dados.temperaturaMedia)} />
                </div>
            </section>

            {dados.maisQuente && (
                <section className="card">
                    <div className="dash-card-cabecalho">
                        <h2>Destaques do clima</h2>
                        <Link to="/previsoes" className="dash-link">Previsões <ArrowRight size={14} /></Link>
                    </div>
                    <div className="dash-destaques">
                        <Destaque titulo="Mais quente" icone={Flame} previsao={dados.maisQuente} />
                        <Destaque titulo="Mais fria" icone={Snowflake} previsao={dados.maisFria} />
                    </div>
                </section>
            )}

            {sistema && (
                <section className="card">
                    <div className="dash-card-cabecalho">
                        <h2>Sistema</h2>
                        <Link to="/usuarios" className="dash-link">Usuários <ArrowRight size={14} /></Link>
                    </div>
                    <div className="dash-numeros">
                        <Numero
                            icone={Users}
                            titulo="Usuários"
                            valor={sistema.totalUsuarios}
                            detalhe={`+${sistema.novosUsuarios} em ${sistema.diasNovosUsuarios} dias`}
                        />
                        <Numero icone={MessageSquareText} titulo="Publicações" valor={sistema.totalPublicacoes} />
                    </div>
                    <h3 className="dash-subtitulo">Novos membros</h3>
                    <ul className="dash-lista">
                        {sistema.usuariosRecentes.map((membro) => (
                            <li key={membro.id}>
                                <Link to={`/pessoas/${membro.id}`}>
                                    <Avatar nome={membro.nome} foto={membro.foto} tamanho={34} />
                                </Link>
                                <div className="dash-lista-texto">
                                    <Link to={`/pessoas/${membro.id}`} className="link-nome">{membro.nome}</Link>
                                    <span className="texto-secundario">desde {formatarData(membro.createdAt)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}

function Home() {
    const { usuario } = useAuth();
    const [dados, setDados] = useState(null);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        getDashboard()
            .then(setDados)
            .catch((err) => setErro(err.response?.data?.err || 'Erro ao carregar o dashboard'));
    }, []);

    const primeiroNome = usuario?.nome?.split(' ')[0] || '';

    return (
        <div className="page-container dash">
            <div className="dash-cabecalho">
                <h1>{saudacao()}{primeiroNome && `, ${primeiroNome}`}!</h1>
            </div>

            {erro && <div className="form-erro">{erro}</div>}

            <div className="dash-layout">
                <Feed mostrarComposer mensagemVazia="Ninguém publicou nada ainda. Seja o primeiro!" />
                <aside className="dash-lateral">
                    <PainelLateral dados={dados} />
                </aside>
            </div>
        </div>
    );
}

export default Home;
