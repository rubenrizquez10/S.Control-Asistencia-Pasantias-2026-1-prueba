const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');

// Listar faltas
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        let faltas = database.faltas;
        
        // Jefes de departamento solo ven faltas de su departamento
        if (req.session.usuarioRol === 'jefe_departamento') {
            faltas = faltas.filter(f => {
                const empleado = database.empleados.find(e => e.id === f.empleadoId);
                return empleado && empleado.departamentoId === req.session.departamentoId;
            });
        }
        
        // Enrich con datos de empleado
        faltas = faltas.map(f => {
            const empleado = database.empleados.find(e => e.id === f.empleadoId);
            return { ...f, empleado };
        });
        
        res.json(faltas);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear falta
async function crear(req, res) {
    try {
        const { empleadoId, fecha, motivo, tipo } = req.body;
        const database = db.readDatabase();
        
        const empleado = database.empleados.find(e => e.id === empleadoId);
        if (!empleado) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        
        // Jefes de departamento solo pueden crear faltas de su departamento
        if (req.session.usuarioRol === 'jefe_departamento' && empleado.departamentoId !== req.session.departamentoId) {
            return res.status(403).json({ error: 'No autorizado' });
        }
        
        const falta = {
            id: `falta-${uuidv4().slice(0, 8)}`,
            empleadoId,
            fecha,
            motivo,
            tipo: tipo || 'inasistencia',
            registradaPor: req.session.usuarioId,
            fechaRegistro: new Date().toISOString()
        };
        
        database.faltas.push(falta);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'REGISTRAR_FALTA', `Registró falta para ${empleado.nombre} el ${fecha}`);
        res.json(falta);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

module.exports = {
    listar,
    crear
};
