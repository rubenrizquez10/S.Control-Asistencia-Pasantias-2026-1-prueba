const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const { registrarAuditoria } = require('./authController');

// Listar empleados
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        let empleados = database.empleados.filter(e => e.activo);
        
        // Jefes de departamento solo ven su departamento
        if (req.session.usuarioRol === 'jefe_departamento') {
            empleados = empleados.filter(e => e.departamentoId === req.session.departamentoId);
        }
        
        res.json(empleados);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Obtener empleado por ID
async function obtener(req, res) {
    try {
        const database = db.readDatabase();
        const empleado = database.empleados.find(e => e.id === req.params.id);
        
        if (empleado) {
            if (req.session.usuarioRol === 'jefe_departamento' && empleado.departamentoId !== req.session.departamentoId) {
                return res.status(403).json({ error: 'No autorizado' });
            }
            res.json(empleado);
        } else {
            res.status(404).json({ error: 'Empleado no encontrado' });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear empleado
async function crear(req, res) {
    try {
        const { nombre, cedula, email, telefono, departamentoId, cargo, tipoContrato } = req.body;
        const database = db.readDatabase();
        
        // Verificar si la cédula ya existe
        if (database.empleados.some(e => e.cedula === cedula)) {
            return res.status(400).json({ error: 'Ya existe un empleado con esta cédula' });
        }
        
        const empleado = {
            id: `emp-${uuidv4().slice(0, 8)}`,
            nombre,
            cedula,
            email,
            telefono,
            departamentoId,
            cargo,
            tipoContrato,
            activo: true,
            fechaIngreso: new Date().toISOString()
        };
        
        database.empleados.push(empleado);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'CREAR_EMPLEADO', `Creó empleado: ${nombre} (${cedula})`);
        res.json(empleado);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Actualizar empleado
async function actualizar(req, res) {
    try {
        const database = db.readDatabase();
        const index = database.empleados.findIndex(e => e.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        
        database.empleados[index] = { ...database.empleados[index], ...req.body };
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'ACTUALIZAR_EMPLEADO', `Actualizó empleado: ${database.empleados[index].nombre}`);
        res.json(database.empleados[index]);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Eliminar empleado
async function eliminar(req, res) {
    try {
        const database = db.readDatabase();
        const index = database.empleados.findIndex(e => e.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Empleado no encontrado' });
        }
        
        database.empleados[index].activo = false;
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'ELIMINAR_EMPLEADO', `Eliminó empleado: ${database.empleados[index].nombre}`);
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
