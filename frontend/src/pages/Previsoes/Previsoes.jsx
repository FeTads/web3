import { useState, useEffect } from 'react';
import { Search, Trash2, MapPin, Droplets, Wind, Umbrella, Share2, LocateFixed } from 'lucide-react';
import Modal from '../../components/Modal/Modal';
import GraficoTemperaturas from '../../components/GraficoTemperaturas/GraficoTemperaturas';
import PrevisaoAnexo from '../../components/Timeline/PrevisaoAnexo';
import { criarPublicacao } from '../../services/publicacaoService';
import { obterPosicaoAtual } from '../../utils/geolocalizacao';
import { descreverTempo } from '../../utils/tempo';
import { formatarDataHora } from '../../utils/data';
import config from '../../config/app';
import '../../components/Timeline/Timeline.css';
import { getPrevisoes, createPrevisao, createPrevisaoPorLocalizacao, deletePrevisao } from '../../services/previsaoService';
import './Previsoes.css';

const LIMITE_GRAFICO = 10;

function CompartilharPrevisao({ previsao, onClose }) {
    const [texto, setTexto] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setEnviando(true);
        setAviso(null);
        try {
            await criarPublicacao({ texto: texto.trim(), previsaoId: previsao.id });
            setAviso({ tipo: 'sucesso', texto: 'Compartilhado na timeline!' });
            setTexto('');
        } catch (err) {
            setAviso({ tipo: 'erro', texto: err.response?.data?.err || 'Erro ao compartilhar' });
        } finally {
            setEnviando(false);
        }
    };

    return (
        <Modal isOpen onClose={onClose} title="Compartilhar na timeline">
            <form className="form-grade" onSubmit={handleSubmit}>
                <label className="form-field">
                    <span>Mensagem (opcional)</span>
                    <textarea
                        rows={3}
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        maxLength={config.social.publicacaoTamanhoMaximo}
                        placeholder="Comente sobre o tempo..."
                        autoFocus
                    />
                </label>
                <PrevisaoAnexo previsao={previsao} />
                {aviso && <div className={aviso.tipo === 'erro' ? 'form-erro' : 'form-sucesso'}>{aviso.texto}</div>}
                <div className="modal-actions">
                    <button type="button" className="btn-secondary" onClick={onClose}>Fechar</button>
                    <button type="submit" className="btn-primary" disabled={enviando}>
                        <Share2 size={16} /> {enviando ? 'Compartilhando...' : 'Compartilhar'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

function Previsoes() {
    const [previsoes, setPrevisoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [cidade, setCidade] = useState('');
    const [buscando, setBuscando] = useState(false);
    const [localizando, setLocalizando] = useState(false);
    const [compartilhando, setCompartilhando] = useState(null);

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

    const handleMinhaCidade = async () => {
        if (localizando) return;

        setLocalizando(true);
        setError(null);
        try {
            const posicao = await obterPosicaoAtual();
            const novaPrevisao = await createPrevisaoPorLocalizacao(posicao);
            setPrevisoes((atuais) => [novaPrevisao, ...atuais]);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.err || err.message || 'Erro ao buscar a previsão da sua cidade');
        } finally {
            setLocalizando(false);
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
                <button className="btn-secondary" onClick={handleMinhaCidade} disabled={localizando}>
                    <LocateFixed size={16} /> {localizando ? 'Localizando...' : 'Minha cidade'}
                </button>
            </div>

            {error && <div className="previsao-erro">{error}</div>}

            {loading && <div className="previsao-mensagem">Carregando previsões...</div>}

            {!loading && !error && previsoes.length === 0 && (
                <div className="previsao-mensagem">Nenhuma previsão consultada ainda.</div>
            )}

            {!loading && previsoes.length > 1 && (
                <section className="card previsoes-grafico">
                    <h2>Temperatura das últimas consultas</h2>
                    <GraficoTemperaturas previsoes={previsoes.slice(0, LIMITE_GRAFICO)} />
                </section>
            )}

            {!loading && previsoes.length > 0 && (
                <div className="previsoes-grid">
                    {previsoes.map((previsao) => {
                        const tempo = descreverTempo(previsao.codigoTempo);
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
                                    <div className="acoes-linha">
                                        <button className="previsao-compartilhar" onClick={() => setCompartilhando(previsao)} title="Compartilhar na timeline">
                                            <Share2 size={16} />
                                        </button>
                                        <button className="previsao-excluir" onClick={() => handleDelete(previsao.id)} title="Excluir">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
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
                                    Consultado em {formatarDataHora(previsao.createdAt)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {compartilhando && (
                <CompartilharPrevisao previsao={compartilhando} onClose={() => setCompartilhando(null)} />
            )}
        </div>
    );
}

export default Previsoes;
