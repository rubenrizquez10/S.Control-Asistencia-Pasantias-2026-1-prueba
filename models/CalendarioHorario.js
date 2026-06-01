const db = require('../config/database');
const TurnoDefinido = require('./TurnoDefinido');

/**
 * Modelo Calendario Horarios
 * Campos: ID_Usuario, ID_Turno, Fecha, Observaciones
 */
class CalendarioHorario {
    constructor(data = {}) {
        this.id = data.id || null;
        this.idUsuario = data.idUsuario || data.ID_Usuario || data.usuarioId || data.empleadoId || null;
        this.idTurno = data.idTurno || data.ID_Turno || data.turnoId || null;
        this.fecha = data.fecha || data.Fecha || '';
        this.observaciones = data.observaciones || data.Observaciones || '';
        this.creadoPor = data.creadoPor || null;
        this.activo = data.activo !== undefined ? data.activo : true;
        this.fechaCreacion = data.fechaCreacion || new Date().toISOString();
    }

    /**
     * Guardar asignación de horario
     */
    save() {
        const database = db.readDatabase();

        if (this.id) {
            // Actualizar existente
            const index = database.horarios.findIndex(h => h.id === this.id);
            if (index !== -1) {
                database.horarios[index] = this.toJSON();
            }
        } else {
            // Crear nuevo
            this.id = `horario-${Date.now()}`;
            database.horarios.push(this.toJSON());
        }

        db.writeDatabase(database);
        return this;
    }

    /**
     * Buscar asignación por ID
     */
    static findById(id) {
        const database = db.readDatabase();
        const data = database.horarios.find(h => h.id === id);
        return data ? new CalendarioHorario(data) : null;
    }

    /**
     * Buscar horarios por usuario
     */
    static findByUsuario(idUsuario) {
        const database = db.readDatabase();
        const horarios = database.horarios.filter(h => h.idUsuario === idUsuario && h.activo);
        return horarios.map(h => new CalendarioHorario(h));
    }

    /**
     * Buscar horarios por fecha
     */
    static findByFecha(fecha) {
        const database = db.readDatabase();
        const horarios = database.horarios.filter(h => h.fecha === fecha && h.activo);
        return horarios.map(h => new CalendarioHorario(h));
    }

    /**
     * Buscar horarios por rango de fechas
     */
    static findByRangoFechas(fechaInicio, fechaFin) {
        const database = db.readDatabase();
        const horarios = database.horarios.filter(h => 
            h.activo && 
            h.fecha >= fechaInicio && 
            h.fecha <= fechaFin
        );
        return horarios.map(h => new CalendarioHorario(h));
    }

    /**
     * Verificar si ya existe horario asignado para un usuario en una fecha
     */
    static existeAsignacion(idUsuario, fecha) {
        const database = db.readDatabase();
        return database.horarios.some(h => 
            h.idUsuario === idUsuario && 
            h.fecha === fecha && 
            h.activo
        );
    }

    /**
     * Enriquecer un horario con datos de empleado, departamento y turno
     */
    static enriquecerHorario(horario) {
        const database = db.readDatabase();
        const empleado = database.empleados.find(e => e.id === horario.idUsuario);
        const departamento = empleado ? database.departamentos.find(d => d.id === empleado.departamentoId) : null;
        return {
            ...horario.toJSON(),
            empleado: empleado || null,
            departamento: departamento || null,
            turno: TurnoDefinido.findById(horario.idTurno)?.toJSON() || null
        };
    }

    /**
     * Obtener horarios con datos completos (empleado + turno)
     * Soporta filtros: fecha, fechaInicio, fechaFin, idUsuario
     */
    static findAllCompleto(filtros = {}) {
        const database = db.readDatabase();
        let horarios = database.horarios.filter(h => h.activo);

        if (filtros.fecha) {
            horarios = horarios.filter(h => h.fecha === filtros.fecha);
        }
        
        if (filtros.fechaInicio && filtros.fechaFin) {
            horarios = horarios.filter(h => h.fecha >= filtros.fechaInicio && h.fecha <= filtros.fechaFin);
        }
        
        if (filtros.idUsuario) {
            horarios = horarios.filter(h => h.idUsuario === filtros.idUsuario);
        }

        return horarios.map(h => {
            const horario = new CalendarioHorario(h);
            return CalendarioHorario.enriquecerHorario(horario);
        });
    }

    /**
     * Eliminar horario
     */
    delete() {
        const database = db.readDatabase();
        const index = database.horarios.findIndex(h => h.id === this.id);
        if (index !== -1) {
            database.horarios[index].activo = false;
            db.writeDatabase(database);
            return true;
        }
        return false;
    }

    /**
     * Convertir a objeto JSON
     */
    toJSON() {
        return {
            id: this.id,
            idUsuario: this.idUsuario,
            idTurno: this.idTurno,
            fecha: this.fecha,
            observaciones: this.observaciones,
            creadoPor: this.creadoPor,
            activo: this.activo,
            fechaCreacion: this.fechaCreacion
        };
    }
}

module.exports = CalendarioHorario;