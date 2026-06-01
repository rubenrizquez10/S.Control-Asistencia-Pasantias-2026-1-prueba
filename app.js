// Cargar variables de entorno
require('dotenv').config();

const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/assets', express.static(__dirname));
app.use(session({
    secret: process.env.SESSION_SECRET || 'sibci-guarico-default-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: process.env.NODE_ENV === 'production', 
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true
    }
}));

// Importar middlewares
const { requireAuth, requireRole } = require('./middlewares/auth');

// Importar controladores
const authController = require('./controllers/authController');
const empleadoController = require('./controllers/empleadoController');
const horarioController = require('./controllers/horarioController');
const departamentoController = require('./controllers/departamentoController');
const turnoController = require('./controllers/turnoController');
const faltaController = require('./controllers/faltaController');

// Rutas de autenticación
app.post('/api/login', authController.login);
app.post('/api/logout', requireAuth, authController.logout);
app.get('/api/usuario-actual', requireAuth, authController.usuarioActual);

// Rutas de departamentos
app.get('/api/departamentos', requireAuth, departamentoController.listar);
app.post('/api/departamentos', requireAuth, requireRole('administrador'), departamentoController.crear);

// Rutas de empleados
app.get('/api/empleados', requireAuth, empleadoController.listar);
app.get('/api/empleados/:id', requireAuth, empleadoController.obtener);
app.post('/api/empleados', requireAuth, requireRole('administrador', 'rrhh'), empleadoController.crear);
app.put('/api/empleados/:id', requireAuth, requireRole('administrador', 'rrhh'), empleadoController.actualizar);
app.delete('/api/empleados/:id', requireAuth, requireRole('administrador'), empleadoController.eliminar);

// Rutas de turnos
app.get('/api/turnos', requireAuth, turnoController.listar);
app.post('/api/turnos', requireAuth, requireRole('administrador'), turnoController.crear);

// Rutas de horarios
app.get('/api/horarios', requireAuth, horarioController.listar);
app.post('/api/horarios', requireAuth, requireRole('administrador', 'jefe_departamento'), horarioController.crear);
app.delete('/api/horarios/:id', requireAuth, requireRole('administrador', 'jefe_departamento'), horarioController.eliminar);

// Rutas de faltas
app.get('/api/faltas', requireAuth, faltaController.listar);
app.post('/api/faltas', requireAuth, requireRole('administrador', 'rrhh', 'jefe_departamento'), faltaController.crear);

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Inicio del servidor
app.listen(PORT, () => {
    console.log(`========================================`);
    console.log(`  Sistema SIBCI GUARICO`);
    console.log(`  Servidor corriendo en http://localhost:${PORT}`);
    console.log(`========================================`);
    console.log(`Credenciales de acceso:`);
    console.log(`  Admin: admin@fundacion.com / admin123`);
    console.log(`  RRHH: rrhh@fundacion.com / rrhh123`);
    console.log(`========================================`);
});
