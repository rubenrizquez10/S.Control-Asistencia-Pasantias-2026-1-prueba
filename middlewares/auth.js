// Middleware de autenticación
function requireAuth(req, res, next) {
    if (req.session && req.session.usuarioId) {
        next();
    } else {
        res.status(401).json({ error: 'No autenticado' });
    }
}

// Middleware de autorización por roles
function requireRole(...roles) {
    return (req, res, next) => {
        if (req.session && roles.includes(req.session.usuarioRol)) {
            next();
        } else {
            res.status(403).json({ error: 'No autorizado para esta acción' });
        }
    };
}

module.exports = {
    requireAuth,
    requireRole
};
