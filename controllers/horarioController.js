const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');
const CalendarioHorario = require('../models/CalendarioHorario');
const TurnoDefinido = require('../models/TurnoDefinido');

// Listar horarios del calendario
async function listar(req, res) {
    try {
        const { fecha, fechaInicio, fechaFin, idUsuario } = req.query;
        
        let horarios;
        
        if (fecha) {
            horarios = CalendarioHorario.findByFecha(fecha);
        } else if (fechaInicio && fechaFin) {
            horarios = CalendarioHorario.findByRangoFechas(fechaInicio, fechaFin);
        } else if (idUsuario) {
            horarios = CalendarioHorario.findByUsuario(idUsuario);
        } else {
            horarios = CalendarioHorario.findAllCompleto();
        }
        
        // Filtrar por departamento para jefes
        if (req.session.usuarioRol === 'jefe_departamento') {
            horarios = horarios.filter(h => {
                return h.usuario && h.usuario.departamentoId === req.session.departamentoId;
            });
        }
        
        res.json(horarios);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear asignación de horario en calendario
async function crear(req, res) {
    try {
        const { empleadoId, turnoId, fecha, observaciones } = req.body;
        
        // Validar existencia de usuario y turno
        const usuario = require('../models/Usuario').findById(empleadoId);
        const turno = TurnoDefinido.findById(turnoId);
        
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
        if (!turno) return res.status(404).json({ error: 'Turno no encontrado' });
        
        // Verificar duplicado - compatible con ambos nombres de campo
        if (CalendarioHorario.existeAsignacion(empleadoId, fecha) || CalendarioHorario.existeAsignacion(idUsuario, fecha)) {
            return res.status(400).json({ error: 'Ya existe un horario asignado para este usuario en esta fecha' });
        }
        
        // Crear horario - soportando todos los nombres de campos posibles
        const horario = new CalendarioHorario({
            idUsuario: empleadoId,
            usuarioId: empleadoId,
            empleadoId: empleadoId,
            idTurno: turnoId,
            turnoId: turnoId,
            fecha,
            observaciones,
            creadoPor: req.session.usuarioId
        });
        
        horario.save();
        
        registrarAuditoria(req, 'ASIGNAR_HORARIO', 
            `Asignó turno ${turno.nombre} a ${usuario.nombre} para fecha ${fecha}`
        );
        
        res.json(horario.toJSON());
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Actualizar horario
async function actualizar(req, res) {
    try {
        const horario = CalendarioHorario.findById(req.params.id);
        
        if (!horario) {
            return res.status(404).json({ error: 'Horario no encontrado' });
        }
        
        Object.assign(horario, req.body);
        horario.save();
        
        registrarAuditoria(req, 'ACTUALIZAR_HORARIO', `Actualizó horario ID: ${horario.id}`);
        res.json(horario.toJSON());
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Eliminar horario
async function eliminar(req, res) {
    try {
        const database = db.readDatabase();
        const index = database.horarios.findIndex(h => h.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Horario no encontrado' });
        }
        
        // Verificar permisos del jefe de departamento
        if (req.session.usuarioRol === 'jefe_departamento') {
            const horario = database.horarios[index];
            const empleado = database.empleados.find(e => e.id === horario.empleadoId);
            if (empleado && empleado.departamentoId !== req.session.departamentoId) {
                return res.status(403).json({ error: 'No autorizado' });
            }
        }
        
        database.horarios.splice(index, 1);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'ELIMINAR_HORARIO', `Eliminó horario ID: ${req.params.id}`);
        res.json({ success: true });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

module.exports = {
    listar,
    crear,
    actualizar,
    eliminar
};
