const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'database.json');

function readDatabase() {
    try {
        const data = fs.readFileSync(DATA_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error leyendo base de datos:', error);
        return { 
            usuarios: [], 
            departamentos: [], 
            empleados: [], 
            turnos: [], 
            horarios: [], 
            faltas: [], 
            vacaciones: [], 
            notificacionesMedicas: [], 
            auditoria: [],
            reportes: []
        };
    }
}

function writeDatabase(data) {
    try {
        fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error escribiendo base de datos:', error);
        return false;
    }
}

module.exports = {
    readDatabase,
    writeDatabase,
    DATA_PATH
};
