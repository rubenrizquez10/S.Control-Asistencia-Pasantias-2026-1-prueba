const db = require('../config/database');

/**
 * Modelo Turno Definido
 * Campos: Nombre, Hora_Inicio, Hora_Fin
 */
class TurnoDefinido {
    constructor(data = {}) {
        this.id = data.id || null;
        this.nombre = data.nombre || '';
        this.horaInicio = data.horaInicio || data.Hora_Inicio || '00:00';
        this.horaFin = data.horaFin || data.Hora_Fin || '00:00';
        this.descripcion = data.descripcion || '';
        this.activo = data.activo !== undefined ? data.activo : true;
        this.fechaCreacion = data.fechaCreacion || new Date().toISOString();
    }

    /**
     * Guardar turno en base de datos
     */
    save() {
        const database = db.readDatabase();

        if (this.id) {
            // Actualizar existente
            const index = database.turnos.findIndex(t => t.id === this.id);
            if (index !== -1) {
                database.turnos[index] = this.toJSON();
            }
        } else {
            // Crear nuevo
            this.id = `turno-${Date.now()}`;
            database.turnos.push(this.toJSON());
        }

        db.writeDatabase(database);
        return this;
    }

    /**
     * Buscar turno por ID
     */
    static findById(id) {
        const database = db.readDatabase();
        const data = database.turnos.find(t => t.id === id);
        return data ? new TurnoDefinido(data) : null;
    }

    /**
     * Buscar turno por nombre
     */
    static findByNombre(nombre) {
        const database = db.readDatabase();
        const data = database.turnos.find(t => t.nombre.toLowerCase() === nombre.toLowerCase());
        return data ? new TurnoDefinido(data) : null;
    }

    /**
     * Obtener todos los turnos
     */
    static findAll(activosOnly = true) {
        const database = db.readDatabase();
        let turnos = database.turnos;
        
        if (activosOnly) {
            turnos = turnos.filter(t => t.activo);
        }
        
        return turnos.map(t => new TurnoDefinido(t));
    }

    /**
     * Eliminar turno
     */
    delete() {
        const database = db.readDatabase();
        const index = database.turnos.findIndex(t => t.id === this.id);
        if (index !== -1) {
            database.turnos[index].activo = false;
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
            nombre: this.nombre,
            horaInicio: this.horaInicio,
            horaFin: this.horaFin,
            descripcion: this.descripcion,
            activo: this.activo,
            fechaCreacion: this.fechaCreacion
        };
    }

    /**
     * Obtener duración del turno en horas
     */
    getDuracionHoras() {
        const [hi, mi] = this.horaInicio.split(':').map(Number);
        const [hf, mf] = this.horaFin.split(':').map(Number);
        
        let horas = hf - hi;
        let minutos = mf - mi;
        
        if (minutos < 0) {
            horas -= 1;
            minutos += 60;
        }
        
        if (horas < 0) {
            horas += 24;
        }
        
        return horas + (minutos / 60);
    }

    /**
     * Verificar si una hora está dentro del turno
     */
    horaDentro(hora) {
        const [h, m] = hora.split(':').map(Number);
        const [hi, mi] = this.horaInicio.split(':').map(Number);
        const [hf, mf] = this.horaFin.split(':').map(Number);
        
        const tiempoTotal = h * 60 + m;
        const inicioTotal = hi * 60 + mi;
        const finTotal = hf * 60 + mf;
        
        if (inicioTotal < finTotal) {
            return tiempoTotal >= inicioTotal && tiempoTotal <= finTotal;
        } else {
            // Turno que cruza la medianoche
            return tiempoTotal >= inicioTotal || tiempoTotal <= finTotal;
        }
    }
}

module.exports = TurnoDefinido;