const db = require('../config/database');
const Usuario = require('../models/Usuario');
const jwt = require('jsonwebtoken');

// Clave secreta para firmar tokens JWT (en producción usar variable de entorno)
const JWT_SECRET = 'sibci-guarico-2026-secret-key-jwt-123456789';
const JWT_EXPIRES_IN = '24h';

function getClientIP(req) {
    return req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || req.ip;
}

function registrarAuditoria(req, accion, detalle) {
    const database = db.readDatabase();
    
    // Buscar email del usuario si está disponible
    let usuarioEmail = '';
    if (req.session.usuarioId) {
        const usuario = database.usuarios.find(u => u.id === req.session.usuarioId);
        if (usuario) {
            usuarioEmail = usuario.correo || usuario.email || '';
        }
    }
    
    const entrada = {
        id: require('uuid').v4(),
        usuarioId: req.session.usuarioId || 'sistema',
        usuarioNombre: req.session.usuarioNombre || 'Sistema',
        usuarioEmail: usuarioEmail,
        accion: accion,
        detalle: detalle,
        ip: getClientIP(req),
        fecha: new Date().toISOString()
    };
    database.auditoria.push(entrada);
    db.writeDatabase(database);
}

// Login
async function login(req, res) {
    try {
        const { email, password } = req.body;
        
        // Buscar usuario usando el modelo
        const usuario = Usuario.findByCorreo(email);
        
        if (!usuario) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }
        
        if (!usuario.activo) {
            return res.status(401).json({ error: 'Usuario desactivado' });
        }
        
        // Verificar contraseña con hash
        const passwordValido = await usuario.verifyPassword(password);
        
        if (passwordValido) {
            // Generar token JWT
            const tokenPayload = {
                id: usuario.id,
                nombre: usuario.nombre + ' ' + usuario.apellido,
                email: usuario.email,
                rol: usuario.rol,
                jerarquia: usuario.jerarquia,
                departamentoId: usuario.departamentoId
            };
            
            const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
            
            // Mantener compatibilidad con session por ahora
            req.session.usuarioId = usuario.id;
            req.session.usuarioNombre = usuario.nombre + ' ' + usuario.apellido;
            req.session.usuarioRol = usuario.rol;
            req.session.usuarioJerarquia = usuario.jerarquia;
            req.session.departamentoId = usuario.departamentoId;
            
            registrarAuditoria(req, 'LOGIN', `Usuario ${usuario.nombre} ${usuario.apellido} inició sesión`);
            
            res.json({
                success: true,
                token: token,
                expiresIn: 86400, // 24 horas en segundos
                usuario: usuario.toPublicJSON()
            });
        } else {
            registrarAuditoria(req, 'INTENTO_LOGIN_FALLIDO', `Intento fallido para ${email}`);
            res.status(401).json({ error: 'Credenciales inválidas' });
        }
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
}

// Logout
async function logout(req, res) {
    try {
        registrarAuditoria(req, 'LOGOUT', `Usuario ${req.session.usuarioNombre} cerró sesión`);
        req.session.destroy();
        res.json({ success: true });
    } catch (error) {
        console.error('Error en logout:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
}

// Usuario actual
async function usuarioActual(req, res) {
    try {
        const database = db.readDatabase();
        const usuario = database.usuarios.find(u => u.id === req.session.usuarioId);
        
        if (usuario) {
            res.json({
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                jerarquia: usuario.jerarquia,
                departamentoId: usuario.departamentoId
            });
        } else {
            res.status(404).json({ error: 'Usuario no encontrado' });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
}

module.exports = {
    login,
    logout,
    usuarioActual,
    registrarAuditoria
};
