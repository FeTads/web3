import { useState, useEffect } from 'react';
import { Search, Trash2, MapPin, Droplets, Wind, Umbrella, Sun, CloudSun, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudSnow, CloudLightning } from 'lucide-react';
import { getPrevisoes, createPrevisao, deletePrevisao } from '../../services/previsaoService';
import './Previsoes.css';

const tempos = {
    0: { descricao: 'Céu limpo', icone: Sun },
    1: { descricao: 'Predominantemente limpo', icone: CloudSun },
    2: { descricao: 'Parcialmente nublado', icone: CloudSun },
    3: { descricao: 'Nublado', icone: Cloud },
    45: { descricao: 'Neblina', icone: CloudFog },
    48: { descricao: 'Neblina com geada', icone: CloudFog },
    51: { descricao: 'Garoa fraca', icone: CloudDrizzle },
    53: { descricao: 'Garoa moderada', icone: CloudDrizzle },
    55: { descricao: 'Garoa forte', icone: CloudDrizzle },
    56: { descricao: 'Garoa congelante fraca', icone: CloudDrizzle },
    57: { descricao: 'Garoa congelante forte', icone: CloudDrizzle },
    61: { descricao: 'Chuva fraca', icone: CloudRain },
    63: { descricao: 'Chuva moderada', icone: CloudRain },
    65: { descricao: 'Chuva forte', icone: CloudRain },
    66: { descricao: 'Chuva congelante fraca', icone: CloudRain },
    67: { descricao: 'Chuva congelante forte', icone: CloudRain },
    71: { descricao: 'Neve fraca', icone: CloudSnow },
    73: { descricao: 'Neve moderada', icone: CloudSnow },
    75: { descricao: 'Neve forte', icone: CloudSnow },
    77: { descricao: 'Grãos de neve', icone: CloudSnow },
    80: { descricao: 'Pancadas de chuva fracas', icone: CloudRain },
    81: { descricao: 'Pancadas de chuva moderadas', icone: CloudRain },
    82: { descricao: 'Pancadas de chuva fortes', icone: CloudRain },
    85: { descricao: 'Pancadas de neve fracas', icone: CloudSnow },
    86: { descricao: 'Pancadas de neve fortes', icone: CloudSnow },
    95: { descricao: 'Trovoada', icone: CloudLightning },
    96: { descricao: 'Trovoada com granizo fraco', icone: CloudLightning },
    99: { descricao: 'Trovoada com granizo forte', icone: CloudLightning },
};

function Previsoes() {
    const [previsoes, setPrevisoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [cidade, setCidade] = useState('');
    const [buscando, setBuscando] = useState(false);

    const fetchPrevisoes = async () => {
        setLoading(true);
        setError(null);
        try {
            const dados = await getPrevisoes();
            setPrevisoes(dados);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.err || err.message || 'Erro ao buscar previsões');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPrevisoes();
    }, []);

    const handleBuscar = async () => {
        if (!cidade.trim() || buscando) return;

        setBuscando(true);
        setError(null);
        try {
            const novaPrevisao = await createPrevisao(cidade.trim());
            setPrevisoes([novaPrevisao, ...previsoes]);
            setCidade('');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.err || 'Erro ao buscar previsão');
        } finally {
            setBuscando(false);
        }
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm('Tem certeza que deseja excluir esta previsão?');
        if (!confirmDelete) return;

        try {
            await deletePrevisao(id);
            setPrevisoes(previsoes.filter((previsao) => previsao.id !== id));
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.err || err.message || 'Erro ao deletar previsão');
        }
    };

    return (
        <div className="page-container">
            <div className="page-header-row">
                <h1>Previsão do Tempo</h1>
            </div>

            <div className="busca-row">
                <input
                    type="text"
                    className="busca-input"
                    placeholder="Digite uma cidade..."
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleBuscar()}
                />
                <button className="btn-primary" onClick={handleBuscar} disabled={buscando}>
                    <Search size={16} /> {buscando ? 'Buscando...' : 'Buscar'}
                </button>
            </div>

            {error && <div className="previsao-erro">{error}</div>}

            {loading && <div className="previsao-mensagem">Carregando previsões...</div>}

            {!loading && !error && previsoes.length === 0 && (
                <div className="previsao-mensagem">Nenhuma previsão consultada ainda.</div>
            )}

            {!loading && previsoes.length > 0 && (
                <div className="previsoes-grid">
                    {previsoes.map((previsao) => {
                        const tempo = tempos[previsao.codigoTempo] || { descricao: 'Indefinido', icone: Cloud };
                        const Icone = tempo.icone;

                        return (
                            <div key={previsao.id} className="previsao-card">
                                <div className="previsao-topo">
                                    <div>
                                        <div className="previsao-cidade">{previsao.cidade}</div>
                                        <div className="previsao-local">
                                            <MapPin size={12} /> {[previsao.estado, previsao.pais].filter(Boolean).join(', ')}
                                        </div>
                                    </div>
                                    <button className="previsao-excluir" onClick={() => handleDelete(previsao.id)} title="Excluir">
                                        <Trash2 size={16} />
                                    </button>
                                </div>

                                <div className="previsao-principal">
                                    <Icone size={48} color="var(--primary-color)" />
                                    <div>
                                        <div className="previsao-temperatura">{Math.round(previsao.temperatura)}°C</div>
                                        <div className="previsao-descricao">{tempo.descricao}</div>
                                    </div>
                                </div>

                                <div className="previsao-minmax">
                                    Máx {Math.round(previsao.temperaturaMaxima)}° / Mín {Math.round(previsao.temperaturaMinima)}°
                                </div>

                                <div className="previsao-detalhes">
                                    <span><Droplets size={14} /> {previsao.umidade}%</span>
                                    <span><Wind size={14} /> {Math.round(previsao.vento)} km/h</span>
                                    <span><Umbrella size={14} /> {previsao.chanceChuva}%</span>
                                </div>

                                <div className="previsao-data">
                                    Consultado em {new Date(previsao.createdAt).toLocaleString('pt-BR')}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Previsoes;
