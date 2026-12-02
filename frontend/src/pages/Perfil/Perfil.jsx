import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CalendarDays, KeyRound, ShieldCheck, ExternalLink } from 'lucide-react';
import FotoUpload from '../../components/FotoUpload/FotoUpload';
import UsuarioForm from '../../components/UsuarioForm/UsuarioForm';
import { useAuth } from '../../contexts/AuthContext';
import { enviarFoto, removerFoto, atualizarPerfil, alterarSenha } from '../../services/perfilService';
import config from '../../config/app';
import { ROTULOS_PAPEIS } from '../../config/papeis';
import { formatarData } from '../../utils/data';
import './Perfil.css';

const { senha: configSenha } = config;

function Senha({ usuario, atualizarUsuario }) {
    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');
    const [salvando, setSalvando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const temSenha = usuario.temSenha !== false;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (temSenha && !senhaAtual) {
            setAviso({ tipo: 'erro', texto: 'Informe a senha atual.' });
            return;
        }
        if (novaSenha.length < configSenha.tamanhoMinimo) {
            setAviso({ tipo: 'erro', texto: `A nova senha deve ter pelo menos ${configSenha.tamanhoMinimo} caracteres.` });
            return;
        }
        if (novaSenha !== confirmacao) {
            setAviso({ tipo: 'erro', texto: 'A confirmação não confere com a nova senha.' });
            return;
        }
        setSalvando(true);
        setAviso(null);
        try {
            await alterarSenha(senhaAtual, novaSenha);
            setSenhaAtual('');
            setNovaSenha('');
            setConfirmacao('');
            if (!temSenha) atualizarUsuario({ ...usuario, temSenha: true });
            setAviso({ tipo: 'sucesso', texto: temSenha ? 'Senha alterada!' : 'Senha definida! Agora você também pode entrar com email e senha.' });
        } catch (err) {
            console.error(err);
            setAviso({ tipo: 'erro', texto: err.response?.data?.err || 'Erro ao alterar a senha' });
        } finally {
            setSalvando(false);
        }
    };

    return (
        <form className="card form-grade" onSubmit={handleSubmit}>
            <h2><KeyRound size={18} /> {temSenha ? 'Alterar senha' : 'Definir senha'}</h2>
            {!temSenha && (
                <p className="texto-secundario">Você entrou com o Google. Defina uma senha se quiser entrar também com email e senha.</p>
            )}
            {temSenha && (
                <label className="form-field">
                    <span>Senha atual</span>
                    <input type="password" value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} autoComplete="current-password" />
                </label>
            )}
            <label className="form-field">
                <span>Nova senha</span>
                <input
                    type="password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    autoComplete="new-password"
                    placeholder={`Mínimo ${configSenha.tamanhoMinimo} caracteres`}
                />
            </label>
            <label className="form-field">
                <span>Confirmar nova senha</span>
                <input type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} autoComplete="new-password" />
            </label>
            {aviso && <div className={aviso.tipo === 'erro' ? 'form-erro' : 'form-sucesso'}>{aviso.texto}</div>}
            <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={salvando}>
                    {salvando ? 'Salvando...' : temSenha ? 'Alterar senha' : 'Definir senha'}
                </button>
            </div>
        </form>
    );
}

function Perfil() {
    const { usuario, atualizarUsuario } = useAuth();

    if (!usuario) {
        return <div className="page-container">Carregando perfil...</div>;
    }

    return (
        <div className="page-container perfil">
            <div className="page-header-row">
                <h1>Meu Perfil</h1>
                <Link to={`/pessoas/${usuario.id}`} className="btn-secondary">
                    <ExternalLink size={16} /> Ver meu perfil público
                </Link>
            </div>

            <div className="perfil-layout">
                <aside className="perfil-lateral">
                    <div className="card">
                        <FotoUpload
                            usuario={usuario}
                            onEnviar={async (arquivo) => atualizarUsuario(await enviarFoto(arquivo))}
                            onRemover={async () => atualizarUsuario(await removerFoto())}
                        />
                        <div className="perfil-resumo">
                            <strong>{usuario.nome}</strong>
                            <span><Mail size={14} /> {usuario.email}</span>
                            <span><ShieldCheck size={14} /> {ROTULOS_PAPEIS[usuario.papel]}</span>
                            {usuario.createdAt && <span><CalendarDays size={14} /> Membro desde {formatarData(usuario.createdAt)}</span>}
                        </div>
                    </div>
                    <Senha usuario={usuario} atualizarUsuario={atualizarUsuario} />
                </aside>

                <div className="card">
                    <UsuarioForm
                        key={usuario.id}
                        usuario={usuario}
                        textoBotao="Salvar alterações"
                        onSubmit={async (dados) => atualizarUsuario(await atualizarPerfil(dados))}
                    />
                </div>
            </div>
        </div>
    );
}

export default Perfil;
