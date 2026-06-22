// ====================================
// SISTEMA SIBCI GUARICO - ARQUITECTURA MVC
// ====================================
//
// ESTRUCTURA:
// ├── config/           Configuraciones
// ├── controllers/      Controladores
// ├── middlewares/      Middlewares
// ├── models/           Modelos
// ├── public/           Frontend (Vistas)
// ├── routes/           Rutas
// ├── data/             Base de datos

const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuracion para Proxy de Render (HTTPS)
app.set('trust proxy', 1);

// Configuración general
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/assets', express.static(__dirname));
app.use(session({
    secret: process.env.SESSION_SECRET || 'sibci-guarico-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'lax'
    }
}));

// Importar middlewares
const { requireAuth, requireRole } = require('./middlewares/auth');
const { verificarPermisos, verificarDepartamentoEmpleado } = require('./middlewares/security');

// Importar controladores
const authController = require('./controllers/authController');
const empleadoController = require('./controllers/empleadoController');
const horarioController = require('./controllers/horarioController');
const departamentoController = require('./controllers/departamentoController');
const turnoController = require('./controllers/turnoController');
const usuarioController = require('./controllers/usuarioController');
const faltaController = require('./controllers/faltaController');
const vacacionesController = require('./controllers/vacacionesController');
const notificacionMedicaController = require('./controllers/notificacionMedicaController');
const reporteController = require('./controllers/reporteController');
const auditoriaController = require('./controllers/auditoriaController');

// ====================================
// RUTAS CON SEGURIDAD AVANZADA
// ====================================

// Autenticación
app.post('/api/login', authController.login);
app.post('/api/logout', requireAuth, authController.logout);
app.get('/api/usuario-actual', requireAuth, authController.usuarioActual);

// Departamentos
app.get('/api/departamentos', requireAuth, departamentoController.listar);
app.post('/api/departamentos', verificarPermisos('administrador'), departamentoController.crear);

// Empleados - VERIFICACIÓN TOKEN Y ROLES ANTES DE ACCESO
app.get('/api/empleados', requireAuth, empleadoController.listar);
app.get('/api/empleados/:id', requireAuth, empleadoController.obtener);
app.post('/api/empleados', verificarPermisos('administrador', 'rrhh'), empleadoController.crear);
app.put('/api/empleados/:id', verificarPermisos('administrador', 'rrhh'), empleadoController.actualizar);
app.delete('/api/empleados/:id', verificarPermisos('administrador'), empleadoController.eliminar);

// Usuarios del Sistema (Gestión de usuarios del sistema, no empleados)
app.get('/api/usuarios', verificarPermisos('administrador'), usuarioController.listar);
app.get('/api/usuarios/:id', verificarPermisos('administrador'), usuarioController.obtener);
app.post('/api/usuarios', verificarPermisos('administrador'), usuarioController.crear);
app.put('/api/usuarios/:id', verificarPermisos('administrador'), usuarioController.actualizar);
app.delete('/api/usuarios/:id', verificarPermisos('administrador'), usuarioController.eliminar);

// Turnos Definidos
app.get('/api/turnos', requireAuth, turnoController.listar);
app.get('/api/turnos/:id', requireAuth, turnoController.obtener);
app.post('/api/turnos', verificarPermisos('administrador'), turnoController.crear);
app.put('/api/turnos/:id', verificarPermisos('administrador'), turnoController.actualizar);
app.delete('/api/turnos/:id', verificarPermisos('administrador'), turnoController.eliminar);

// Calendario Horarios
app.get('/api/horarios', requireAuth, horarioController.listar);
app.post('/api/horarios', [
    verificarPermisos('administrador', 'jefe_departamento'),
    verificarDepartamentoEmpleado
], horarioController.crear);
app.put('/api/horarios/:id', [
    verificarPermisos('administrador', 'jefe_departamento')
], horarioController.actualizar);
app.delete('/api/horarios/:id', [
    verificarPermisos('administrador', 'jefe_departamento')
], horarioController.eliminar);

// Faltas
app.get('/api/faltas', requireAuth, faltaController.listar);
app.post('/api/faltas', verificarPermisos('administrador', 'rrhh', 'jefe_departamento'), faltaController.crear);

// Vacaciones
app.get('/api/vacaciones', requireAuth, vacacionesController.listar);
app.post('/api/vacaciones', verificarPermisos('administrador', 'rrhh'), vacacionesController.crear);

// Notificaciones Médicas
app.get('/api/notificaciones-medicas', requireAuth, notificacionMedicaController.listar);
app.post('/api/notificaciones-medicas', verificarPermisos('administrador', 'rrhh', 'jefe_departamento'), notificacionMedicaController.crear);

// Reportes
app.get('/api/reportes/asistencia', requireAuth, verificarPermisos('administrador', 'rrhh', 'supervisor'), reporteController.reporteAsistencia);

// Auditoría
app.get('/api/auditoria', requireAuth, verificarPermisos('administrador', 'rrhh', 'supervisor'), auditoriaController.listar);

// Verificación de documentos (ruta pública - sin autenticación)
app.get('/api/reportes/verificar/:codigo', reporteController.verificarReporte);

// Ruta principal
app.get('/logo.webp', (req, res) => {
    res.sendFile(path.join(__dirname, '1758818616084-20250925_122353.webp'));
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Inicio del servidor (Render requiere escuchar en interfaz 0.0.0.0 explicitamente)
app.listen(PORT, '0.0.0.0', () => {
    console.log('========================================');
    console.log('  SISTEMA SIBCI GUARICO - MVC');
    console.log('  Servidor corriendo en http://localhost:' + PORT);
    console.log('========================================');
    console.log('✅ SEGURIDAD ACTIVADA:');
    console.log('   - Verificación de token en rutas sensibles');
    console.log('   - Validación de roles y permisos');
    console.log('   - Control de departamentos para jefes');
    console.log('========================================');
    console.log('Credenciales de acceso:');
    console.log('  Admin: admin@fundacion.com / admin123');
    console.log('  RRHH: rrhh@fundacion.com / rrhh123');
    console.log('========================================');
});
