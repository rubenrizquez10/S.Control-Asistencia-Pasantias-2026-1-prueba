const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, 'data', 'database.json');

async function migrarUsuarios() {
    try {
        console.log('🔄 Iniciando migración de usuarios...');
        
        // Leer base de datos
        const data = fs.readFileSync(DATA_PATH, 'utf8');
        const database = JSON.parse(data);
        
        // Migrar administrador
        database.usuarios[0].apellido = '';
        database.usuarios[0].cedula = '00000000';
        database.usuarios[0].correo = database.usuarios[0].email;
        database.usuarios[0].cargo = 'Administrador General';
        database.usuarios[0].password = await bcrypt.hash('admin123', 12);
        
        console.log('   ✅ Administrador migrado');
        
        // Migrar RRHH
        database.usuarios[1].apellido = '';
        database.usuarios[1].cedula = '00000001';
        database.usuarios[1].correo = database.usuarios[1].email;
        database.usuarios[1].cargo = 'Jefe de Recursos Humanos';
        database.usuarios[1].password = await bcrypt.hash('rrhh123', 12);
        
        console.log('   ✅ RRHH migrado');
        
        // Guardar cambios
        fs.writeFileSync(DATA_PATH, JSON.stringify(database, null, 2));
        
        console.log('\n✅ MIGRACIÓN COMPLETADA!');
        console.log('✅ Contraseñas hasheadas con bcrypt');
        console.log('✅ Nuevos campos agregados: apellido, cedula, correo, cargo');
        
    } catch (error) {
        console.error('❌ Error en migración:', error);
    }
}

migrarUsuarios();