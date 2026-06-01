const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const { registrarAuditoria } = require('./authController');

const SALT_ROUNDS = 12;

// Listar usuarios
async function listar(req, res) {
    try {
        const database = db.readDatabase();
        let usuarios = database.usuarios.filter(u => u.activo);
        
        // Filtrar por departamento si se especifica
        if (req.query.departamentoId) {
            usuarios = usuarios.filter(u => u.departamentoId === req.query.departamentoId);
        }
        
        // No devolver contraseñas
        const usuariosPublicos = usuarios.map(u => {
            const { password, ...usuarioSinPassword } = u;
            return usuarioSinPassword;
        });
        
        res.json(usuariosPublicos);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Obtener usuario por ID
async function obtener(req, res) {
    try {
        const database = db.readDatabase();
        const usuario = database.usuarios.find(u => u.id === req.params.id);
        
        if (usuario) {
            const { password, ...usuarioSinPassword } = usuario;
            res.json(usuarioSinPassword);
        } else {
            res.status(404).json({ error: 'Usuario no encontrado' });
        }
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Crear usuario
async function crear(req, res) {
    try {
        const { nombre, email, password, rol, jerarquia, departamentoId } = req.body;
        const database = db.readDatabase();
        
        // Verificar si el email ya existe
        if (database.usuarios.some(u => u.email === email)) {
            return res.status(400).json({ error: 'Ya existe un usuario con este email' });
        }
        
        // VALIDACIÓN: Solo un jefe de departamento por departamento
        if (rol === 'jefe_departamento') {
            if (!departamentoId) {
                return res.status(400).json({ 
                    error: 'Debe seleccionar un departamento para el Jefe de Departamento' 
                });
            }
            
            const jefeExistente = database.usuarios.find(u => 
                u.rol === 'jefe_departamento' && 
                u.departamentoId === departamentoId && 
                u.activo === true
            );
            
            if (jefeExistente) {
                const departamento = database.departamentos.find(d => d.id === departamentoId);
                return res.status(400).json({ 
                    error: `El departamento "${departamento ? departamento.nombre : 'seleccionado'}" ya tiene un Jefe de Departamento asignado. Solo puede haber un jefe por departamento.` 
                });
            }
        }
        
        // Hashear contraseña
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        
        const usuario = {
            id: `user-${uuidv4().slice(0, 8)}`,
            nombre,
            email,
            password: hashedPassword,
            rol,
            jerarquia: jerarquia || 4,
            departamentoId: departamentoId || null,
            activo: true,
            fechaCreacion: new Date().toISOString(),
            apellido: '',
            cedula: '',
            correo: email,
            cargo: ''
        };
        
        database.usuarios.push(usuario);
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'CREAR_USUARIO', `Creó usuario: ${nombre} (${email}) con rol ${rol}`);
        
        const { password: _, ...usuarioSinPassword } = usuario;
        res.json(usuarioSinPassword);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Actualizar usuario
async function actualizar(req, res) {
    try {
        const database = db.readDatabase();
        const index = database.usuarios.findIndex(u => u.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        const { nombre, email, rol, jerarquia, departamentoId, activo } = req.body;
        
        // VALIDACIÓN: Solo un jefe de departamento por departamento (al cambiar rol o departamento)
        const nuevoRol = rol || database.usuarios[index].rol;
        const nuevoDeptoId = departamentoId !== undefined ? departamentoId : database.usuarios[index].departamentoId;
        
        if (nuevoRol === 'jefe_departamento') {
            if (!nuevoDeptoId) {
                return res.status(400).json({ 
                    error: 'Debe seleccionar un departamento para el Jefe de Departamento' 
                });
            }
            
            // Verificar que no haya otro jefe activo en ese departamento (excepto este mismo usuario)
            const jefeExistente = database.usuarios.find(u => 
                u.rol === 'jefe_departamento' && 
                u.departamentoId === nuevoDeptoId && 
                u.activo === true &&
                u.id !== req.params.id
            );
            
            if (jefeExistente) {
                const departamento = database.departamentos.find(d => d.id === nuevoDeptoId);
                return res.status(400).json({ 
                    error: `El departamento "${departamento ? departamento.nombre : 'seleccionado'}" ya tiene un Jefe de Departamento asignado. Solo puede haber un jefe por departamento.` 
                });
            }
        }
        
        // Actualizar campos
        if (nombre !== undefined) database.usuarios[index].nombre = nombre;
        if (email !== undefined) database.usuarios[index].email = email;
        if (rol !== undefined) database.usuarios[index].rol = rol;
        if (jerarquia !== undefined) database.usuarios[index].jerarquia = jerarquia;
        if (departamentoId !== undefined) database.usuarios[index].departamentoId = departamentoId;
        if (activo !== undefined) database.usuarios[index].activo = activo;
        
        // Si se actualiza contraseña
        if (req.body.password) {
            database.usuarios[index].password = await bcrypt.hash(req.body.password, SALT_ROUNDS);
        }
        
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'ACTUALIZAR_USUARIO', `Actualizó usuario: ${database.usuarios[index].nombre}`);
        
        const { password: _, ...usuarioSinPassword } = database.usuarios[index];
        res.json(usuarioSinPassword);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'Error interno' });
    }
}

// Eliminar (desactivar) usuario
async function eliminar(req, res) {
    try {
        const database = db.readDatabase();
        const index = database.usuarios.findIndex(u => u.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        database.usuarios[index].activo = false;
        db.writeDatabase(database);
        
        registrarAuditoria(req, 'ELIMINAR_USUARIO', `Eliminó usuario: ${database.usuarios[index].nombre}`);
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