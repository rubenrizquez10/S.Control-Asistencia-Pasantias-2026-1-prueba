const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');
const TurnoDefinido = require('../models/TurnoDefinido');

// Listar turnos definidos
async function listar(req, res) {
    try {
        const turnos = TurnoDefinido.findAll();
        res.json(turnos.map(t => t.toJSON()));
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Obtener turno por ID
async function obtener(req, res) {
    try {
        const turno = TurnoDefinido.findById(req.params.id);
        
        if (!turno) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        
        res.json(turno.toJSON());
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear turno definido
async function crear(req, res) {
    try {
        const { nombre, horaInicio, horaFin, descripcion } = req.body;
        
        // Verificar si ya existe turno con mismo nombre
        if (TurnoDefinido.findByNombre(nombre)) {
            return res.status(400).json({ error: 'Ya existe un turno con este nombre' });
        }
        
        const turno = new TurnoDefinido({
            nombre,
            horaInicio,
            horaFin,
            descripcion
        });
        
        turno.save();
        
        registrarAuditoria(req, 'CREAR_TURNO', `Creó turno definido: ${nombre} (${horaInicio} - ${horaFin})`);
        res.json(turno.toJSON());
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Actualizar turno
async function actualizar(req, res) {
    try {
        const turno = TurnoDefinido.findById(req.params.id);
        
        if (!turno) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        
        Object.assign(turno, req.body);
        turno.save();
        
        registrarAuditoria(req, 'ACTUALIZAR_TURNO', `Actualizó turno: ${turno.nombre}`);
        res.json(turno.toJSON());
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Eliminar turno
async function eliminar(req, res) {
    try {
        const turno = TurnoDefinido.findById(req.params.id);
        
        if (!turno) {
            return res.status(404).json({ error: 'Turno no encontrado' });
        }
        
        turno.delete();
        
        registrarAuditoria(req, 'ELIMINAR_TURNO', `Eliminó turno: ${turno.nombre}`);
        res.json({ success: true });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

module.exports = {
    listar,
    obtener,
    crear,
    actualizar,
    eliminar
};
