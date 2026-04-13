const bcrypt = require('bcrypt');
const db = require('../config/database');

const SALT_ROUNDS = 12;

/**
 * Modelo Usuario
 * Campos: ID, nombre, apellido, cédula, correo, contraseña (hash), cargo
 */
class Usuario {
    constructor(data = {}) {
        this.id = data.id || null;
        this.nombre = data.nombre || '';
        this.apellido = data.apellido || '';
        this.cedula = data.cedula || '';
        this.correo = data.correo || data.email || '';
        this.password = data.password || '';
        this.cargo = data.cargo || '';
        this.rol = data.rol || 'empleado';
        this.jerarquia = data.jerarquia || 4;
        this.departamentoId = data.departamentoId || null;
        this.activo = data.activo !== undefined ? data.activo : true;
        this.fechaCreacion = data.fechaCreacion || new Date().toISOString();
    }

    /**
     * Hashear contraseña antes de guardar
     */
    async hashPassword(plainPassword) {
        return await bcrypt.hash(plainPassword, SALT_ROUNDS);
    }

    /**
     * Verificar contraseña
     */
    async verifyPassword(plainPassword) {
        if (!this.password) return false;
        return await bcrypt.compare(plainPassword, this.password);
    }

    /**
     * Guardar usuario en base de datos
     */
    async save() {
        const database = db.readDatabase();
        
        // Hashear contraseña si está en texto plano
        if (this.password && !this.password.startsWith('$2b$')) {
            this.password = await this.hashPassword(this.password);
        }

        if (this.id) {
            // Actualizar existente
            const index = database.usuarios.findIndex(u => u.id === this.id);
            if (index !== -1) {
                database.usuarios[index] = this.toJSON();
            }
        } else {
            // Crear nuevo
            this.id = `user-${Date.now()}`;
            database.usuarios.push(this.toJSON());
        }

        db.writeDatabase(database);
        return this;
    }

    /**
     * Buscar usuario por ID
     */
    static findById(id) {
        const database = db.readDatabase();
        const data = database.usuarios.find(u => u.id === id);
        return data ? new Usuario(data) : null;
    }

    /**
     * Buscar usuario por correo
     */
    static findByCorreo(correo) {
        const database = db.readDatabase();
        const data = database.usuarios.find(u => u.correo === correo || u.email === correo);
        return data ? new Usuario(data) : null;
    }

    /**
     * Buscar usuario por cédula
     */
    static findByCedula(cedula) {
        const database = db.readDatabase();
        const data = database.usuarios.find(u => u.cedula === cedula);
        return data ? new Usuario(data) : null;
    }

    /**
     * Obtener todos los usuarios
     */
    static findAll() {
        const database = db.readDatabase();
        return database.usuarios.map(u => new Usuario(u));
    }

    /**
     * Convertir a objeto JSON
     */
    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            apellido: this.apellido,
            cedula: this.cedula,
            correo: this.correo,
            password: this.password,
            cargo: this.cargo,
            rol: this.rol,
            jerarquia: this.jerarquia,
            departamentoId: this.departamentoId,
            activo: this.activo,
            fechaCreacion: this.fechaCreacion
        };
    }

    /**
     * Obtener datos públicos (sin contraseña)
     */
    toPublicJSON() {
        const { password, ...publicData } = this.toJSON();
        return publicData;
    }
}

module.exports = Usuario;