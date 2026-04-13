const db = require('../config/database');
const Usuario = require('../models/Usuario');

function getClientIP(req) {
    return req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || req.ip;
}

function registrarAuditoria(req, accion, detalle) {
    const database = db.readDatabase();
    const entrada = {
        id: require('uuid').v4(),
        usuarioId: req.session.usuarioId || 'sistema',
        usuarioNombre: req.session.usuarioNombre || 'Sistema',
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
            req.session.usuarioId = usuario.id;
            req.session.usuarioNombre = usuario.nombre + ' ' + usuario.apellido;
            req.session.usuarioRol = usuario.rol;
            req.session.usuarioJerarquia = usuario.jerarquia;
            req.session.departamentoId = usuario.departamentoId;
            
            registrarAuditoria(req, 'LOGIN', `Usuario ${usuario.nombre} ${usuario.apellido} inició sesión`);
            
            res.json({
                success: true,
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
