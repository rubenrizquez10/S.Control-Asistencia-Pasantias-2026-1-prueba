const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');

// Listar departamentos
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        res.json(database.departamentos.filter(d => d.activo));
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear departamento
async function crear(req, res) {
    try {
        const { nombre, descripcion } = req.body;
        const database = db.readDatabase();
        
        const departamento = {
            id: `dept-${uuidv4().slice(0, 8)}`,
            nombre,
            descripcion,
            activo: true
        };
        
        database.departamentos.push(departamento);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'CREAR_DEPARTAMENTO', `Creó departamento: ${nombre}`);
        res.json(departamento);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

module.exports = {
    listar,
    crear
};
