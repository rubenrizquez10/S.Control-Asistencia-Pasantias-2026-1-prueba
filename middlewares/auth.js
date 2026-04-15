const jwt = require('jsonwebtoken');
const JWT_SECRET = 'sibci-guarico-2026-secret-key-jwt-123456789';

// Middleware de autenticación JWT + Session
function requireAuth(req, res, next) {
    // Primero intentar autenticar con token JWT
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        // Validar token JWT
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) {
                return res.status(403).json({ error: 'Token inválido o expirado' });
            }
            
            // Token válido: asignar usuario al request
            req.user = user;
            // Mantener compatibilidad con session
            req.session.usuarioId = user.id;
            req.session.usuarioNombre = user.nombre;
            req.session.usuarioRol = user.rol;
            req.session.usuarioJerarquia = user.jerarquia;
            req.session.departamentoId = user.departamentoId;
            
            next();
        });
    } 
    // Si no hay token, intentar con session
    else if (req.session && req.session.usuarioId) {
        req.user = {
            id: req.session.usuarioId,
            nombre: req.session.usuarioNombre,
            rol: req.session.usuarioRol,
            jerarquia: req.session.usuarioJerarquia,
            departamentoId: req.session.departamentoId
        };
        next();
    } 
    // No autenticado
    else {
        res.status(401).json({ error: 'No autenticado, se requiere token de acceso' });
    }
}

// Middleware de autorización por roles
function requireRole(...roles) {
    return (req, res, next) => {
        if (req.user && roles.includes(req.user.rol)) {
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
