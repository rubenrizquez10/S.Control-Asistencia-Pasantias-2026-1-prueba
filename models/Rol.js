const db = require('../config/database');

/**
 * Modelo Roles
 * Gestiona roles, jerarquías y permisos del sistema
 */
class Rol {
    constructor(data = {}) {
        this.id = data.id || null;
        this.nombre = data.nombre || '';
        this.codigo = data.codigo || '';
        this.jerarquia = data.jerarquia || 4;
        this.descripcion = data.descripcion || '';
        this.permisos = data.permisos || [];
        this.activo = data.activo !== undefined ? data.activo : true;
        this.fechaCreacion = data.fechaCreacion || new Date().toISOString();
    }

    /**
     * Guardar rol
     */
    save() {
        const database = db.readDatabase();

        if (!database.roles) {
            database.roles = [];
        }

        if (this.id) {
            const index = database.roles.findIndex(r => r.id === this.id);
            if (index !== -1) {
                database.roles[index] = this.toJSON();
            }
        } else {
            this.id = `rol-${Date.now()}`;
            database.roles.push(this.toJSON());
        }

        db.writeDatabase(database);
        return this;
    }

    /**
     * Buscar rol por ID
     */
    static findById(id) {
        const database = db.readDatabase();
        if (!database.roles) return null;
        const data = database.roles.find(r => r.id === id);
        return data ? new Rol(data) : null;
    }

    /**
     * Buscar rol por código
     */
    static findByCodigo(codigo) {
        const database = db.readDatabase();
        if (!database.roles) return null;
        const data = database.roles.find(r => r.codigo === codigo);
        return data ? new Rol(data) : null;
    }

    /**
     * Obtener todos los roles
     */
    static findAll() {
        const database = db.readDatabase();
        if (!database.roles) return [];
        return database.roles.filter(r => r.activo).map(r => new Rol(r));
    }

    /**
     * Verificar si un rol tiene permiso específico
     */
    tienePermiso(permiso) {
        return this.permisos.includes(permiso) || this.permisos.includes('*');
    }

    /**
     * Verificar si este rol tiene mayor jerarquía que otro
     */
    esMayorQue(otroRol) {
        return this.jerarquia < otroRol.jerarquia;
    }

    /**
     * Convertir a objeto JSON
     */
    toJSON() {
        return {
            id: this.id,
            nombre: this.nombre,
            codigo: this.codigo,
            jerarquia: this.jerarquia,
            descripcion: this.descripcion,
            permisos: this.permisos,
            activo: this.activo,
            fechaCreacion: this.fechaCreacion
        };
    }

    /**
     * Cargar roles por defecto del sistema
     */
    static cargarRolesPorDefecto() {
        const rolesPorDefecto = [
            {
                nombre: 'Administrador',
                codigo: 'administrador',
                jerarquia: 1,
                descripcion: 'Acceso total al sistema',
                permisos: ['*']
            },
            {
                nombre: 'Recursos Humanos',
                codigo: 'rrhh',
                jerarquia: 2,
                descripcion: 'Gestión de personal y reportes',
                permisos: ['empleados.ver', 'empleados.editar', 'reportes.ver', 'faltas.registrar']
            },
            {
                nombre: 'Jefe de Departamento',
                codigo: 'jefe_departamento',
                jerarquia: 3,
                descripcion: 'Gestión de personal de su departamento',
                permisos: ['horarios.crear', 'horarios.editar', 'empleados.ver']
            },
            {
                nombre: 'Empleado',
                codigo: 'empleado',
                jerarquia: 4,
                descripcion: 'Usuario regular del sistema',
                permisos: ['horarios.ver', 'perfil.ver']
            }
        ];

        rolesPorDefecto.forEach(datosRol => {
            if (!Rol.findByCodigo(datosRol.codigo)) {
                const rol = new Rol(datosRol);
                rol.save();
            }
        });
    }
}

module.exports = Rol;