import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

function RotaAdmin({ children }) {
    const { ehAdmin } = useAuth();

    if (!ehAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default RotaAdmin;
