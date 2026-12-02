import { Navigate } from 'react-router-dom';
import { obterToken } from '../../utils/sessao';

function RotaProtegida({ children }) {
    if (!obterToken()) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default RotaProtegida;
