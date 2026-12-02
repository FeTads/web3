import { createContext, useContext, useEffect, useState } from 'react';
import { getPerfil } from '../services/perfilService';
import { limparSessao, obterToken, obterUsuarioSalvo, salvarToken, salvarUsuario } from '../utils/sessao';
import { PAPEIS } from '../config/papeis';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(obterUsuarioSalvo);

    const atualizarUsuario = (dados) => {
        setUsuario(dados);
        salvarUsuario(dados);
    };

    const entrar = ({ token, usuario: dados }) => {
        salvarToken(token);
        atualizarUsuario(dados);
    };

    const sair = () => {
        limparSessao();
        setUsuario(null);
    };

    useEffect(() => {
        if (!obterToken()) return;
        getPerfil().then(atualizarUsuario).catch(() => {});
    }, []);

    const ehAdmin = usuario?.papel === PAPEIS.ADMIN;

    return (
        <AuthContext.Provider value={{ usuario, ehAdmin, entrar, sair, atualizarUsuario }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
