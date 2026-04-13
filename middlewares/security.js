const db = require('../config/database');

/**
 * Middleware avanzado de seguridad para verificar token y roles
 * Verifica validez de sesión, estado de usuario y permisos jerárquicos
 */
function verificarPermisos(...rolesPermitidos) {
    return async (req, res, next) => {
        try {
            // 1. Verificar que exista sesión activa
            if (!req.session || !req.session.usuarioId) {
                return res.status(401).json({ 
                    error: 'Sesión no válida',
                    codigo: 'SESION_INVALIDA',
                    mensaje: 'Debe iniciar sesión nuevamente'
                });
            }

            // 2. Obtener usuario de la base de datos (datos actualizados)
            const database = db.readDatabase();
            const usuario = database.usuarios.find(u => u.id === req.session.usuarioId);

            // 3. Verificar que el usuario existe y está activo
            if (!usuario) {
                req.session.destroy();
                return res.status(401).json({ 
                    error: 'Usuario no encontrado',
                    codigo: 'USUARIO_INVALIDO'
                });
            }

            if (!usuario.activo) {
                req.session.destroy();
                return res.status(401).json({ 
                    error: 'Usuario desactivado',
                    codigo: 'USUARIO_DESACTIVADO',
                    mensaje: 'Su cuenta ha sido desactivada'
                });
            }

            // 4. Verificar integridad de datos de sesión
            if (usuario.rol !== req.session.usuarioRol || 
                usuario.jerarquia !== req.session.usuarioJerarquia) {
                return res.status(401).json({ 
                    error: 'Datos de sesión corruptos',
                    codigo: 'SESION_CORRUPTA'
                });
            }

            // 5. Verificar que el rol está permitido para la ruta
            if (!rolesPermitidos.includes(usuario.rol)) {
                return res.status(403).json({ 
                    error: 'No tiene permisos suficientes',
                    codigo: 'PERMISOS_INSUFICIENTES',
                    rolRequerido: rolesPermitidos.join(' o '),
                    rolUsuario: usuario.rol
                });
            }

            // 6. Verificación específica para Jefes de Departamento
            if (usuario.rol === 'jefe_departamento' && req.body.empleadoId) {
                const empleado = database.empleados.find(e => e.id === req.body.empleadoId);
                if (empleado && empleado.departamentoId !== usuario.departamentoId) {
                    return res.status(403).json({ 
                        error: 'No puede gestionar empleados de otros departamentos',
                        codigo: 'DEPARTAMENTO_NO_AUTORIZADO'
                    });
                }
            }

            // 7. Actualizar último acceso en auditoría
            req.usuarioVerificado = usuario;
            
            // Continuar a la ruta
            next();

        } catch (error) {
            console.error('Error en verificación de permisos:', error);
            res.status(500).json({ error: 'Error de seguridad interno' });
        }
    };
}

/**
 * Verifica que el usuario pertenezca al departamento del empleado que intenta modificar
 */
function verificarDepartamentoEmpleado(req, res, next) {
    if (req.session.usuarioRol === 'jefe_departamento') {
        const database = db.readDatabase();
        const empleadoId = req.body.empleadoId || req.params.id;
        
        if (empleadoId) {
            const empleado = database.empleados.find(e => e.id === empleadoId);
            if (empleado && empleado.departamentoId !== req.session.departamentoId) {
                return res.status(403).json({ 
                    error: 'Acción no permitida para empleados de otros departamentos' 
                });
            }
        }
    }
    next();
}

/**
 * Middleware para registrar acceso a rutas sensibles
 */
function registrarAccionRuta(accion) {
    return (req, res, next) => {
        // Almacenar datos en request para registrar después
        req.accionAuditoria = accion;
        next();
    };
}

module.exports = {
    verificarPermisos,
    verificarDepartamentoEmpleado,
    registrarAccionRuta
};
