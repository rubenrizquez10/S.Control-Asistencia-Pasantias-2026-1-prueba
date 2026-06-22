const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');

// Listar notificaciones médicas
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        let notificaciones = database.notificacionesMedicas || [];
        
        // Jefes de departamento solo ven su departamento
        if (req.session.usuarioRol === 'jefe_departamento') {
            notificaciones = notificaciones.filter(n => {
                const empleado = database.empleados.find(e => e.id === n.empleadoId);
                return empleado && empleado.departamentoId === req.session.departamentoId;
            });
        }
        
        // Enriquecer con datos de empleado
        notificaciones = notificaciones.map(n => {
            const empleado = database.empleados.find(e => e.id === n.empleadoId);
            const departamento = empleado ? database.departamentos.find(d => d.id === empleado.departamentoId) : null;
            return { 
                ...n, 
                empleado: empleado ? { ...empleado, departamento } : null 
            };
        });
        
        res.json(notificaciones);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear notificación médica
async function crear(req, res) {
    try {
        const { empleadoId, fecha, tipoIncapacidad, duracion, medico, institucion, observaciones } = req.body;
        const database = db.readDatabase();
        
        const empleado = database.empleados.find(e => e.id === empleadoId);
        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        
        // Validar que el jefe solo registre en su departamento
        if (req.session.usuarioRol === 'jefe_departamento' && 
            empleado.departamentoId !== req.session.departamentoId) {
            return res.status(403).json({ error: 'No autorizado' });
        }
        
        const notificacion = {
            id: `notif-${uuidv4().slice(0, 8)}`,
            empleadoId,
            fecha,
            tipoIncapacidad: tipoIncapacidad || 'enfermedad',
            duracion: parseInt(duracion) || 1,
            medico: medico || '',
            institucion: institucion || '',
            observaciones: observaciones || '',
            registradaPor: req.session.usuarioId,
            fechaRegistro: new Date().toISOString()
        };
        
        if (!database.notificacionesMedicas) {
            database.notificacionesMedicas = [];
        }
        
        database.notificacionesMedicas.push(notificacion);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'REGISTRAR_INCAPACIDAD', 
            `Registró incapacidad médica para ${empleado.nombre} (${tipoIncapacidad}, ${duracion} días)`
        );
        
        res.json(notificacion);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

module.exports = {
    listar,
    crear
};