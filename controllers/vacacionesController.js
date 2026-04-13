const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');

// Listar vacaciones
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        let vacaciones = database.vacaciones;
        
        if (req.session.usuarioRol === 'jefe_departamento') {
            vacaciones = vacaciones.filter(v => {
                const empleado = database.empleados.find(e => e.id === v.empleadoId);
                return empleado && empleado.departamentoId === req.session.departamentoId;
            });
        }
        
        vacaciones = vacaciones.map(v => {
            const empleado = database.empleados.find(e => e.id === v.empleadoId);
            return { ...v, empleado };
        });
        
        res.json(vacaciones);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear vacaciones
async function crear(req, res) {
    try {
        const { empleadoId, fechaInicio, fechaFin, motivo } = req.body;
        const database = db.readDatabase();
        
        const empleado = database.empleados.find(e => e.id === empleadoId);
        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        
        const vacation = {
            id: `vac-${uuidv4().slice(0, 8)}`,
            empleadoId,
            fechaInicio,
            fechaFin,
            motivo: motivo || 'Vacaciones anuales',
            estado: 'aprobada',
            aprobadaPor: req.session.usuarioId,
            fechaAprobacion: new Date().toISOString()
        };
        
        database.vacaciones.push(vacation);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'APROBAR_VACACIONES', `Aprobó vacaciones para ${empleado.nombre} del ${fechaInicio} al ${fechaFin}`);
        res.json(vacation);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

module.exports = {
    listar,
    crear
};
