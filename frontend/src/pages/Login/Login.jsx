import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { login, loginGoogle } from '../../services/authService';
import { useAuth } from '../../contexts/AuthContext';
import config from '../../config/app';
import './Login.css';

function Login() {
    const navigate = useNavigate();
    const { entrar } = useAuth();
    const googleAtivo = Boolean(config.googleClientId);
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState(null);
    const [entrando, setEntrando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim() || !senha) {
            setErro('Preencha email e senha.');
            return;
        }

        setEntrando(true);
        setErro(null);
        try {
            const dados = await login(email.trim(), senha);
            entrar(dados);
            navigate('/');
        } catch (err) {
            console.error(err);
            setErro(err.response?.data?.err || 'Erro ao fazer login');
            setEntrando(false);
        }
    };

    const handleGoogle = async ({ credential }) => {
        setEntrando(true);
        setErro(null);
        try {
            const dados = await loginGoogle(credential);
            entrar(dados);
            navigate('/');
        } catch (err) {
            console.error(err);
            setErro(err.response?.data?.err || 'Erro ao entrar com Google');
            setEntrando(false);
        }
    };

    return (
        <div className="login-page">
            <form onSubmit={handleSubmit} className="login-card">
                <div className="brand login-brand">
                    <Activity size={28} color="var(--primary-color)" />
                    WEB III
                </div>

                <label className="login-field">
                    <span>Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@exemplo.com"
                        autoFocus
                    />
                </label>

                <label className="login-field">
                    <span>Senha</span>
                    <input
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        placeholder="Sua senha"
                    />
                </label>

                {erro && <div className="login-erro">{erro}</div>}

                <button type="submit" className="btn-primary" disabled={entrando}>
                    {entrando ? 'Entrando...' : 'Entrar'}
                </button>

                <div className="login-divisor"><span>ou</span></div>
                <div className="login-google">
                    {googleAtivo ? (
                        <GoogleLogin
                            onSuccess={handleGoogle}
                            onError={() => setErro('Não foi possível entrar com Google')}
                            text="signin_with"
                            shape="pill"
                            locale="pt-BR"
                        />
                    ) : (
                        <button
                            type="button"
                            className="btn-google"
                            onClick={() => setErro('Login com Google ainda não configurado: falta o GOOGLE_CLIENT_ID no .env.')}
                        >
                            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                                <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
                                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                                <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
                                <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
                            </svg>
                            Entrar com Google
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default Login;
