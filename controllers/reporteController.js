const db = require('../config/database');
const crypto = require('crypto');

/**
 * Genera un código alfanumérico de 8 dígitos para verificación
 */
function generarCodigoVerificacion() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sin I,O,0,1 para evitar confusiones
    let codigo = '';
    for (let i = 0; i < 8; i++) {
        codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return codigo;
}

/**
 * Genera un código único (verifica que no exista ya en la base de datos)
 */
function generarCodigoUnico(database) {
    let codigo;
    let existe;
    do {
        codigo = generarCodigoVerificacion();
        existe = (database.reportes || []).some(r => r.codigoVerificacion === codigo);
    } while (existe);
    return codigo;
}

// Generar reporte de asistencia por mes/año/departamento
async function reporteAsistencia(req, res) {
    try {
        const { mes, anio, departamentoId } = req.query;
        
        if (!mes || !anio) {
            return res.status(400).json({ error: 'Mes y año son requeridos' });
        }
        
        const database = db.readDatabase();
        
        // Filtrar empleados por departamento si se especifica
        let empleados = database.empleados || [];
        if (departamentoId) {
            empleados = empleados.filter(e => e.departamentoId == departamentoId);
        }
        
        // Obtener departamentos
        const departamentos = database.departamentos || [];
        
        // Calcular días laborales del mes
        const diasEnMes = new Date(parseInt(anio), parseInt(mes), 0).getDate();
        // Contar días laborales (lunes a viernes)
        let totalDiasLaborales = 0;
        for (let dia = 1; dia <= diasEnMes; dia++) {
            const fecha = new Date(parseInt(anio), parseInt(mes) - 1, dia);
            const diaSemana = fecha.getDay();
            if (diaSemana >= 1 && diaSemana <= 5) { // Lunes a viernes
                totalDiasLaborales++;
            }
        }
        
        const reporte = empleados.map(empleado => {
            const empleadoId = empleado.id;
            
            // Contar horarios asignados en el mes
            const horariosEmpleado = (database.horarios || []).filter(h => {
                if (h.empleadoId !== empleadoId && h.idUsuario !== empleadoId) return false;
                const fecha = new Date(h.fecha);
                return fecha.getMonth() === (parseInt(mes) - 1) && 
                       fecha.getFullYear() === parseInt(anio);
            });
            
            // Contar faltas en el mes
            const faltasEmpleado = (database.faltas || []).filter(f => {
                if (f.empleadoId !== empleadoId) return false;
                const fecha = new Date(f.fecha);
                return fecha.getMonth() === (parseInt(mes) - 1) && 
                       fecha.getFullYear() === parseInt(anio);
            });
            
            // Contar vacaciones en el mes
            const vacacionesEmpleado = (database.vacaciones || []).filter(v => {
                if (v.empleadoId !== empleadoId) return false;
                const fechaInicio = new Date(v.fechaInicio);
                const fechaFin = new Date(v.fechaFin);
                const inicioMes = new Date(parseInt(anio), parseInt(mes) - 1, 1);
                const finMes = new Date(parseInt(anio), parseInt(mes), 0);
                return fechaInicio <= finMes && fechaFin >= inicioMes;
            });
            
            // Contar incapacidades en el mes
            const incapacidadesEmpleado = (database.notificacionesMedicas || []).filter(n => {
                if (n.empleadoId !== empleadoId) return false;
                const fecha = new Date(n.fecha);
                return fecha.getMonth() === (parseInt(mes) - 1) && 
                       fecha.getFullYear() === parseInt(anio);
            });
            
            const departamento = departamentos.find(d => d.id === empleado.departamentoId);
            
            return {
                empleado: { id: empleado.id, nombre: empleado.nombre, cedula: empleado.cedula },
                departamento: departamento ? { id: departamento.id, nombre: departamento.nombre } : null,
                diasConHorario: horariosEmpleado.length,
                totalDiasLaborales: totalDiasLaborales,
                faltas: faltasEmpleado.length,
                vacaciones: vacacionesEmpleado.length,
                incapacidades: incapacidadesEmpleado.length
            };
        });
        
        // Generar código de verificación único y almacenar el reporte
        const codigoVerificacion = generarCodigoUnico(database);
        
        const departamentoNombre = departamentoId 
            ? (departamentos.find(d => d.id == departamentoId)?.nombre || 'Desconocido')
            : 'Todos los departamentos';
        
        const reporteGuardado = {
            id: crypto.randomUUID(),
            codigoVerificacion,
            fechaGeneracion: new Date().toISOString(),
            mes: parseInt(mes),
            anio: parseInt(anio),
            departamentoId: departamentoId || null,
            departamentoNombre,
            totalDiasLaborales,
            datos: reporte,
            usuarioGenero: req.user ? req.user.nombre : 'Desconocido'
        };
        
        // Guardar en la base de datos
        if (!database.reportes) {
            database.reportes = [];
        }
        database.reportes.push(reporteGuardado);
        db.writeDatabase(database);
        
        res.json({
            codigoVerificacion,
            fechaGeneracion: reporteGuardado.fechaGeneracion,
            datos: reporte
        });
    } catch (error) {
        console.error('Error generando reporte:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
}

/**
 * Verificar un documento/reporte por su código alfanumérico de 8 dígitos
 */
async function verificarReporte(req, res) {
    try {
        const { codigo } = req.params;
        
        if (!codigo || codigo.length !== 8) {
            return res.status(400).json({ error: 'Código de verificación inválido. Debe tener 8 caracteres.' });
        }
        
        const database = db.readDatabase();
        const reportes = database.reportes || [];
        
        const reporteEncontrado = reportes.find(r => r.codigoVerificacion === codigo.toUpperCase());
        
        if (!reporteEncontrado) {
            return res.status(404).json({ 
                valido: false,
                error: 'No se encontró ningún documento con ese código de verificación.' 
            });
        }
        
        // Retornar información del reporte encontrado
        res.json({
            valido: true,
            codigoVerificacion: reporteEncontrado.codigoVerificacion,
            fechaGeneracion: reporteEncontrado.fechaGeneracion,
            mes: reporteEncontrado.mes,
            anio: reporteEncontrado.anio,
            departamento: reporteEncontrado.departamentoNombre,
            totalEmpleados: reporteEncontrado.datos.length,
            totalDiasLaborales: reporteEncontrado.totalDiasLaborales,
            usuarioGenero: reporteEncontrado.usuarioGenero,
            datos: reporteEncontrado.datos
        });
    } catch (error) {
        console.error('Error verificando reporte:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
}

module.exports = {
    reporteAsistencia,
    verificarReporte
};