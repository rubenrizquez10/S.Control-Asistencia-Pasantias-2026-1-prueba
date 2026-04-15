const Database = require('better-sqlite3');
const path = require('path');

// Ruta al archivo de base de datos SQLite
const DB_PATH = path.join(__dirname, '..', 'data', 'database.db');

/**
 * Pool de Conexiones SQLite
 * Configuración optimizada para conexiones concurrentes,
 * modo WAL, caché compartido y aislamiento de transacciones
 */
class DatabasePool {
    constructor() {
        this.options = {
            readonly: false,
            fileMustExist: false,
            timeout: 10000,
            verbose: null
        };
        
        // Inicializar conexión principal
        this.db = new Database(DB_PATH, this.options);
        
        // Configuración optimizada del motor SQLite
        this.configureDatabase();
        
        // Inicializar tablas
        this.initializeTables();
        
        console.log(`✅ Pool de conexiones SQLite inicializado correctamente`);
    }
    
    configureDatabase() {
        // Modo WAL para máxima concurrencia (lecturas y escrituras simultáneas)
        this.db.pragma('journal_mode = WAL');
        this.db.pragma('synchronous = NORMAL');
        this.db.pragma('temp_store = MEMORY');
        this.db.pragma('cache_size = -20000');
        this.db.pragma('foreign_keys = ON');
        this.db.pragma('busy_timeout = 10000');
        this.db.pragma('mmap_size = 30000000000');
        this.db.pragma('page_size = 4096');
    }
    
    initializeTables() {
        // Tabla Usuarios
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id TEXT PRIMARY KEY,
                nombre TEXT NOT NULL,
                apellido TEXT,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                rol TEXT NOT NULL,
                jerarquia INTEGER DEFAULT 4,
                departamentoId TEXT,
                activo BOOLEAN DEFAULT 1,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP,
                actualizadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Departamentos
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS departamentos (
                id TEXT PRIMARY KEY,
                nombre TEXT NOT NULL,
                descripcion TEXT,
                jefeId TEXT,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Empleados
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS empleados (
                id TEXT PRIMARY KEY,
                nombre TEXT NOT NULL,
                apellido TEXT,
                cedula TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE,
                telefono TEXT,
                departamentoId TEXT,
                cargo TEXT,
                tipoContrato TEXT,
                fechaIngreso DATE,
                activo BOOLEAN DEFAULT 1,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Turnos
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS turnos (
                id TEXT PRIMARY KEY,
                nombre TEXT NOT NULL,
                horaInicio TIME NOT NULL,
                horaFin TIME NOT NULL,
                descripcion TEXT,
                color TEXT DEFAULT '#1a5276',
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Horarios
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS horarios (
                id TEXT PRIMARY KEY,
                empleadoId TEXT NOT NULL,
                turnoId TEXT NOT NULL,
                departamentoId TEXT NOT NULL,
                fecha DATE NOT NULL,
                observaciones TEXT,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(empleadoId, fecha)
            )
        `);
        
        // Tabla Faltas
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS faltas (
                id TEXT PRIMARY KEY,
                empleadoId TEXT NOT NULL,
                fecha DATE NOT NULL,
                tipo TEXT NOT NULL,
                motivo TEXT,
                registradoPor TEXT,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Vacaciones
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS vacaciones (
                id TEXT PRIMARY KEY,
                empleadoId TEXT NOT NULL,
                fechaInicio DATE NOT NULL,
                fechaFin DATE NOT NULL,
                estado TEXT DEFAULT 'aprobado',
                motivo TEXT,
                aprobadoPor TEXT,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Notificaciones Médicas
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS notificacionesMedicas (
                id TEXT PRIMARY KEY,
                empleadoId TEXT NOT NULL,
                fecha DATE NOT NULL,
                tipoIncapacidad TEXT NOT NULL,
                duracion INTEGER NOT NULL,
                medico TEXT,
                observaciones TEXT,
                creadoEn DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Tabla Auditoría
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS auditoria (
                id TEXT PRIMARY KEY,
                usuarioId TEXT,
                usuarioNombre TEXT,
                accion TEXT NOT NULL,
                detalle TEXT,
                ip TEXT,
                fecha DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Indices para optimizar consultas
        this.db.exec(`CREATE INDEX IF NOT EXISTS idx_horarios_fecha ON horarios(fecha)`);
        this.db.exec(`CREATE INDEX IF NOT EXISTS idx_horarios_empleado ON horarios(empleadoId)`);
        this.db.exec(`CREATE INDEX IF NOT EXISTS idx_faltas_fecha ON faltas(fecha)`);
        this.db.exec(`CREATE INDEX IF NOT EXISTS idx_auditoria_fecha ON auditoria(fecha)`);
    }
    
    /**
     * Ejecutar consulta de escritura con parámetros
     * @param {string} sql Consulta SQL
     * @param {Array} params Parámetros
     * @returns Resultado de la ejecución
     */
    run(sql, params = []) {
        try {
            const stmt = this.db.prepare(sql);
            return stmt.run(...params);
        } catch (error) {
            console.error('❌ Error en consulta:', error.message);
            throw error;
        }
    }
    
    /**
     * Obtener un solo registro
     * @param {string} sql Consulta SQL
     * @param {Array} params Parámetros
     * @returns Objeto con el registro
     */
    get(sql, params = []) {
        try {
            const stmt = this.db.prepare(sql);
            return stmt.get(...params);
        } catch (error) {
            console.error('❌ Error en consulta:', error.message);
            throw error;
        }
    }
    
    /**
     * Obtener todos los registros
     * @param {string} sql Consulta SQL
     * @param {Array} params Parámetros
     * @returns Array de registros
     */
    all(sql, params = []) {
        try {
            const stmt = this.db.prepare(sql);
            return stmt.all(...params);
        } catch (error) {
            console.error('❌ Error en consulta:', error.message);
            throw error;
        }
    }
    
    /**
     * Iniciar transacción
     * @returns Función para ejecutar transacción
     */
    transaction(fn) {
        return this.db.transaction(fn);
    }
    
    /**
     * Cerrar conexión de forma segura
     */
    close() {
        if (this.db && this.db.open) {
            this.db.close();
            console.log('🔌 Conexión SQLite cerrada');
        }
    }
}

// Instancia singleton del pool de conexiones
const pool = new DatabasePool();

module.exports = pool;