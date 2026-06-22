const db = require('../config/database');

// Listar registros de auditoría con filtros
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        let auditoria = database.auditoria || [];

        // Filtros
        const { desde, hasta, accion, usuario, email } = req.query;

        // Filtrar por fecha desde
        if (desde) {
            const desdeDate = new Date(desde);
            auditoria = auditoria.filter(a => new Date(a.fecha) >= desdeDate);
        }

        // Filtrar por fecha hasta
        if (hasta) {
            const hastaDate = new Date(hasta);
            hastaDate.setHours(23, 59, 59, 999);
            auditoria = auditoria.filter(a => new Date(a.fecha) <= hastaDate);
        }

        // Filtrar por acción
        if (accion) {
            auditoria = auditoria.filter(a => a.accion === accion);
        }

        // Filtrar por nombre de usuario
        if (usuario) {
            const termino = usuario.toLowerCase();
            auditoria = auditoria.filter(a => 
                a.usuarioNombre && a.usuarioNombre.toLowerCase().includes(termino)
            );
        }

        // Filtrar por email (buscamos en el detalle o en datos adicionales)
        if (email) {
            const termino = email.toLowerCase();
            auditoria = auditoria.filter(a => 
                (a.detalle && a.detalle.toLowerCase().includes(termino)) ||
                (a.usuarioEmail && a.usuarioEmail.toLowerCase().includes(termino))
            );
        }

        // Ordenar por fecha descendente (más reciente primero)
        auditoria.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        res.json(auditoria);
    } catch (error) {
        console.error('Error al listar auditoría:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
}

module.exports = {
    listar
};