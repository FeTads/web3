const autorizar = (...papeisPermitidos) => (req, res, next) => {
    if (!req.usuario) {
        return res.status(401).json({ err: 'Não autenticado' });
    }
    if (!papeisPermitidos.includes(req.usuario.papel)) {
        return res.status(403).json({ err: 'Você não tem permissão para acessar este recurso' });
    }
    next();
};

module.exports = { autorizar };
