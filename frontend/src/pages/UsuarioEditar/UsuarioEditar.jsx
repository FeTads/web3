import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck, ExternalLink } from 'lucide-react';
import FotoUpload from '../../components/FotoUpload/FotoUpload';
import UsuarioForm from '../../components/UsuarioForm/UsuarioForm';
import { useAuth } from '../../contexts/AuthContext';
import {
    getUsuario,
    createUsuario,
    updateUsuario,
    redefinirSenhaUsuario,
    enviarFotoUsuario,
    removerFotoUsuario,
} from '../../services/usuarioService';
import config from '../../config/app';
import { PAPEIS, ROTULOS_PAPEIS } from '../../config/papeis';
import { formatarData } from '../../utils/data';
import '../Perfil/Perfil.css';

const { senha: configSenha } = config;

function SecaoAcesso({ papel, setPapel, ativo, setAtivo, ehProprioUsuario, senha, setSenha }) {
    return (
        <div className="form-secao">
            <h3>Acesso</h3>
            <div className="form-linha">
                <label className="form-field">
                    <span>Papel</span>
                    <select value={papel} onChange={(e) => setPapel(e.target.value)} disabled={ehProprioUsuario}>
                        {Object.values(PAPEIS).map((valor) => (
                            <option key={valor} value={valor}>{ROTULOS_PAPEIS[valor]}</option>
                        ))}
                    </select>
                </label>
                {setSenha && (
                    <label className="form-field">
                        <span>Senha inicial</span>
                        <input
                            type="password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            placeholder={`Mínimo ${configSenha.tamanhoMinimo} caracteres`}
                            autoComplete="new-password"
                        />
                        <small className="form-dica">Deixe em branco se a pessoa for entrar só com o Google.</small>
                    </label>
                )}
            </div>
            <label className="alternador">
                <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} disabled={ehProprioUsuario} />
                Conta ativa {!ativo && <span className="badge-inativo">Bloqueada</span>}
            </label>
            {ehProprioUsuario && <small className="form-dica">Você não pode alterar o seu próprio papel nem bloquear a sua conta.</small>}
        </div>
    );
}

function RedefinirSenha({ usuarioId }) {
    const [novaSenha, setNovaSenha] = useState('');
    const [salvando, setSalvando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (novaSenha.length < configSenha.tamanhoMinimo) {
            setAviso({ tipo: 'erro', texto: `A senha deve ter pelo menos ${configSenha.tamanhoMinimo} caracteres.` });
            return;
        }
        setSalvando(true);
        setAviso(null);
        try {
            await redefinirSenhaUsuario(usuarioId, novaSenha);
            setNovaSenha('');
            setAviso({ tipo: 'sucesso', texto: 'Senha redefinida.' });
        } catch (err) {
            setAviso({ tipo: 'erro', texto: err.response?.data?.err || 'Erro ao redefinir a senha' });
        } finally {
            setSalvando(false);
        }
    };

    return (
        <form className="card form-grade" onSubmit={handleSubmit}>
            <h2><KeyRound size={18} /> Redefinir senha</h2>
            <label className="form-field">
                <span>Nova senha</span>
                <input
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder={`Mínimo ${configSenha.tamanhoMinimo} caracteres`}
                    autoComplete="new-password"
                />
            </label>
            {aviso && <div className={aviso.tipo === 'erro' ? 'form-erro' : 'form-sucesso'}>{aviso.texto}</div>}
            <div className="modal-actions">
                <button type="submit" className="btn-secondary" disabled={salvando}>
                    {salvando ? 'Salvando...' : 'Redefinir'}
                </button>
            </div>
        </form>
    );
}

function UsuarioEditar() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { usuario: logado } = useAuth();
    const ehNovo = !id;

    const [usuario, setUsuario] = useState(null);
    const [erro, setErro] = useState(null);
    const [papel, setPapel] = useState(PAPEIS.USUARIO);
    const [ativo, setAtivo] = useState(true);
    const [senha, setSenha] = useState('');

    useEffect(() => {
        if (ehNovo) return;
        getUsuario(id)
            .then((dados) => {
                setUsuario(dados);
                setPapel(dados.papel);
                setAtivo(dados.ativo);
            })
            .catch((err) => setErro(err.response?.data?.err || 'Usuário não encontrado'));
    }, [id, ehNovo]);

    const ehProprioUsuario = !ehNovo && Number(id) === logado?.id;

    const salvar = async (dados) => {
        if (ehNovo) {
            const criado = await createUsuario({ ...dados, papel, ativo, senha: senha || undefined });
            navigate(`/usuarios/${criado.id}/editar`, { replace: true });
            return;
        }
        setUsuario(await updateUsuario(id, { ...dados, papel, ativo }));
    };

    if (erro) {
        return <div className="page-container"><div className="form-erro">{erro}</div></div>;
    }

    if (!ehNovo && !usuario) {
        return <div className="page-container">Carregando...</div>;
    }

    const secaoAcesso = (
        <SecaoAcesso
            papel={papel}
            setPapel={setPapel}
            ativo={ativo}
            setAtivo={setAtivo}
            ehProprioUsuario={ehProprioUsuario}
            senha={senha}
            setSenha={ehNovo ? setSenha : null}
        />
    );

    return (
        <div className="page-container perfil">
            <div className="page-header-row">
                <h1>{ehNovo ? 'Novo usuário' : `Editar ${usuario.nome}`}</h1>
                <div className="acoes-linha">
                    {!ehNovo && (
                        <Link to={`/pessoas/${id}`} className="btn-secondary">
                            <ExternalLink size={16} /> Perfil público
                        </Link>
                    )}
                    <Link to="/usuarios" className="btn-secondary">
                        <ArrowLeft size={16} /> Voltar
                    </Link>
                </div>
            </div>

            <div className={ehNovo ? '' : 'perfil-layout'}>
                {!ehNovo && (
                    <aside className="perfil-lateral">
                        <div className="card">
                            <FotoUpload
                                usuario={usuario}
                                onEnviar={async (arquivo) => setUsuario(await enviarFotoUsuario(id, arquivo))}
                                onRemover={async () => setUsuario(await removerFotoUsuario(id))}
                            />
                            <div className="perfil-resumo">
                                <strong>{usuario.nome}</strong>
                                <span><ShieldCheck size={14} /> {ROTULOS_PAPEIS[usuario.papel]}</span>
                                <span>Cadastrado em {formatarData(usuario.createdAt)}</span>
                                {!usuario.ativo && <span className="badge-inativo">Conta bloqueada</span>}
                            </div>
                        </div>
                        <RedefinirSenha usuarioId={id} />
                    </aside>
                )}

                <div className="card">
                    <UsuarioForm
                        key={usuario?.id || 'novo'}
                        usuario={usuario || {}}
                        textoBotao={ehNovo ? 'Criar usuário' : 'Salvar alterações'}
                        onSubmit={salvar}
                    >
                        {secaoAcesso}
                    </UsuarioForm>
                </div>
            </div>
        </div>
    );
}

export default UsuarioEditar;
