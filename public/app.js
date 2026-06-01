// ====================================
// SIBCI GUARICO - Sistema de Horarios
// JavaScript Application
// ====================================

let currentUser = null;
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let datosReporte = [];
let authToken = localStorage.getItem('authToken');

// Interceptar todas las solicitudes fetch para enviar el token JWT
const originalFetch = window.fetch;
window.fetch = function(url, options = {}) {
    if (authToken) {
        options.headers = options.headers || {};
        options.headers['Authorization'] = `Bearer ${authToken}`;
    }
    return originalFetch(url, options);
};

// ====================================
// INICIALIZACIÓN
// ====================================

document.addEventListener('DOMContentLoaded', function() {
    verificarSesion();
    setupEventListeners();
});

function setupEventListeners() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Forms
    document.getElementById('horario-form').addEventListener('submit', handleHorarioSubmit);
    document.getElementById('falta-form').addEventListener('submit', handleFaltaSubmit);
    document.getElementById('vacaciones-form').addEventListener('submit', handleVacacionesSubmit);
    document.getElementById('notificacion-medica-form').addEventListener('submit', handleNotificacionMedicaSubmit);
    document.getElementById('empleado-form').addEventListener('submit', handleEmpleadoSubmit);
    document.getElementById('departamento-form').addEventListener('submit', handleDepartamentoSubmit);
    document.getElementById('usuario-form').addEventListener('submit', handleUsuarioSubmit);
    document.getElementById('turno-form').addEventListener('submit', handleTurnoSubmit);
}

// ====================================
// AUTENTICACIÓN
// ====================================

async function verificarSesion() {
    try {
        const response = await fetch('/api/usuario-actual');
        if (response.ok) {
            const usuario = await response.json();
            currentUser = usuario;
            mostrarApp(usuario);
        }
    } catch (error) {
        mostrarLogin();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Guardar token JWT
            authToken = data.token;
            localStorage.setItem('authToken', authToken);
            
            currentUser = data.usuario;
            mostrarApp(data.usuario);
        } else {
            const msg = data.error || 'Error al iniciar sesión';
            errorDiv.querySelector('span').textContent = msg;
            errorDiv.style.display = 'flex';
        }
    } catch (error) {
        errorDiv.querySelector('span').textContent = 'Error de conexión';
        errorDiv.style.display = 'flex';
    }
}

async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
    }
    // Eliminar token JWT
    authToken = null;
    localStorage.removeItem('authToken');
    currentUser = null;
    mostrarLogin();
}

function mostrarLogin() {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('app-screen').style.display = 'none';
}

function mostrarApp(usuario) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-screen').style.display = 'flex';
    
    // Actualizar header
    document.getElementById('user-info').textContent = usuario.nombre;
    document.getElementById('user-role').textContent = getRolDisplay(usuario.rol);
    
    // Configurar navegación según rol
    configurarNavegacion(usuario.rol);
    
    // Cargar dashboard
    cargarDashboard();
    
    // Inicializar calendario
    inicializarCalendario();
}

function getRolDisplay(rol) {
    const roles = {
        'administrador': 'Administrador',
        'rrhh': 'Recursos Humanos',
        'jefe_departamento': 'Jefe de Departamento',
        'empleado': 'Empleado'
    };
    return roles[rol] || rol;
}

function configurarNavegacion(rol) {
    const nav = document.getElementById('app-nav');
    let items = [];
    
    // Todos pueden ver dashboard
    items.push({ id: 'dashboard', label: '<i class="bi bi-grid-1x2-fill"></i> Dashboard', section: 'dashboard' });
    
    // Horarios para todos
    items.push({ id: 'horarios', label: '<i class="bi bi-calendar3"></i> Horarios', section: 'horarios' });
    
    // Faltas para todos
    items.push({ id: 'faltas', label: '<i class="bi bi-x-octagon"></i> Faltas', section: 'faltas' });
    
    // Vacaciones
    items.push({ id: 'vacaciones', label: '<i class="bi bi-sun"></i> Vacaciones', section: 'vacaciones' });
    
    // Notificaciones médicas
    items.push({ id: 'notificaciones-medicas', label: '<i class="bi bi-hospital"></i> Incapacidades', section: 'notificaciones-medicas' });
    
    // Empleados - Admin y RRHH
    if (rol === 'administrador' || rol === 'rrhh') {
        items.push({ id: 'empleados', label: '<i class="bi bi-people-fill"></i> Empleados', section: 'empleados' });
    }
    
    // Departamentos - Admin
    if (rol === 'administrador') {
        items.push({ id: 'departamentos', label: '<i class="bi bi-building"></i> Departamentos', section: 'departamentos' });
        items.push({ id: 'usuarios', label: '<i class="bi bi-person-gear"></i> Usuarios', section: 'usuarios' });
        items.push({ id: 'turnos', label: '<i class="bi bi-clock-history"></i> Turnos', section: 'turnos' });
    }
    
    // Reportes - Admin y RRHH
    if (rol === 'administrador' || rol === 'rrhh') {
        items.push({ id: 'reportes', label: '<i class="bi bi-file-earmark-bar-graph"></i> Reportes', section: 'reportes' });
        items.push({ id: 'auditoria', label: '<i class="bi bi-clipboard2-data"></i> Auditoría', section: 'auditoria' });
    }
    
    nav.innerHTML = items.map(item => 
        `<div class="nav-item" onclick="mostrarSeccion('${item.section}')">${item.label}</div>`
    ).join('');
    
    // Marcar dashboard como activo
    document.querySelector('.nav-item').classList.add('active');
}

function mostrarSeccion(seccionId) {
    // Ocultar todas las secciones
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    
    // Mostrar la sección seleccionada
    const seccion = document.getElementById(`section-${seccionId}`);
    if (seccion) {
        seccion.style.display = 'block';
    }
    
    // Actualizar navegación activa
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    event.target.classList.add('active');
    
    // Cargar datos según sección
    switch(seccionId) {
        case 'dashboard':
            cargarDashboard();
            break;
        case 'horarios':
            cargarHorarios();
            break;
        case 'faltas':
            cargarFaltas();
            break;
        case 'vacaciones':
            cargarVacaciones();
            break;
        case 'notificaciones-medicas':
            cargarNotificacionesMedicas();
            break;
        case 'empleados':
            cargarEmpleados();
            break;
        case 'departamentos':
            cargarDepartamentos();
            break;
        case 'usuarios':
            cargarUsuarios();
            break;
        case 'turnos':
            cargarTurnos();
            break;
        case 'reportes':
            cargarDepartamentosReporte();
            break;
        case 'auditoria':
            cargarAuditoria();
            break;
    }
}

// ====================================
// DASHBOARD
// ====================================

async function cargarDashboard() {
    try {
        const hoy = new Date().toISOString().split('T')[0];
        const filtroDepartamento = document.getElementById('dashboard-filter-departamento').value;
        
        const [empleados, departamentos, horarios, faltas, horariosHoy] = await Promise.all([
            fetch('/api/empleados').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json()),
            fetch('/api/horarios').then(r => r.json()),
            fetch('/api/faltas').then(r => r.json()),
            fetch(`/api/horarios?fecha=${hoy}`).then(r => r.json())
        ]);
        
        // Llenar filtro de departamentos
        const selectDepto = document.getElementById('dashboard-filter-departamento');
        selectDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}" ${filtroDepartamento == d.id ? 'selected' : ''}>${d.nombre}</option>`).join('');
        
        // Filtrar horarios de hoy por departamento si se seleccionó
        let personalHoy = horariosHoy;
        if (filtroDepartamento) {
            personalHoy = horariosHoy.filter(h => h.empleado && h.empleado.departamentoId == filtroDepartamento);
        }
        
        // Estadísticas generales
        const stats = document.getElementById('dashboard-stats');
        stats.innerHTML = `
            <div class="stat-card empleados">
                <div class="stat-card-icon"><i class="bi bi-people-fill"></i></div>
                <div class="stat-card-body">
                    <h4>Total Empleados</h4>
                    <div class="stat-value">${empleados.length}</div>
                </div>
            </div>
            <div class="stat-card departamentos">
                <div class="stat-card-icon"><i class="bi bi-building"></i></div>
                <div class="stat-card-body">
                    <h4>Departamentos</h4>
                    <div class="stat-value">${departamentos.length}</div>
                </div>
            </div>
            <div class="stat-card horarios">
                <div class="stat-card-icon"><i class="bi bi-calendar-check"></i></div>
                <div class="stat-card-body">
                    <h4>Horarios Asignados</h4>
                    <div class="stat-value">${horarios.length}</div>
                </div>
            </div>
            <div class="stat-card faltas">
                <div class="stat-card-icon"><i class="bi bi-exclamation-triangle"></i></div>
                <div class="stat-card-body">
                    <h4>Faltas Registradas</h4>
                    <div class="stat-value">${faltas.length}</div>
                </div>
            </div>
        `;
        
        // Resumen personal hoy
        const summary = document.getElementById('today-summary');
        summary.innerHTML = `
            <div class="summary-card">
                <div class="summary-icon"><i class="bi bi-check-circle-fill"></i></div>
                <div>
                    <div class="summary-number">${personalHoy.length}</div>
                    <div class="summary-label">Personas asignadas hoy</div>
                </div>
            </div>
            <div class="summary-card">
                <div class="summary-icon"><i class="bi bi-calendar-date"></i></div>
                <div>
                    <div class="summary-number">${new Date().toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    <div class="summary-label">Fecha actual</div>
                </div>
            </div>
        `;
        
        // Lista de personal hoy
        const listaHoy = document.getElementById('personal-hoy-list');
        if (personalHoy.length === 0) {
            listaHoy.innerHTML = '<div class="empty-state"><div class="empty-icon"><i class="bi bi-inbox"></i></div><p>No hay personal asignado para hoy</p></div>';
        } else {
            listaHoy.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Empleado</th>
                            <th style="padding: 12px;">Departamento</th>
                            <th style="padding: 12px;">Turno</th>
                            <th style="padding: 12px;">Horario</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${personalHoy.map(h => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${h.empleado?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${departamentos.find(d => d.id === h.empleado?.departamentoId)?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${h.turno?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${h.turno?.horaInicio || ''} - ${h.turno?.horaFin || ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
        
        // Acciones rápidas
        const quickActions = document.getElementById('quick-actions');
        if (currentUser.rol === 'administrador' || currentUser.rol === 'jefe_departamento') {
            quickActions.innerHTML = `
                <h4>Acciones Rápidas</h4>
                <div class="quick-actions-grid">
                    <button class="btn btn-primary" onclick="mostrarFormularioHorario()">+ Asignar Horario</button>
                    <button class="btn btn-secondary" onclick="mostrarSeccion('horarios'); cambiarMes(0)">Ver Calendario</button>
                </div>
            `;
        } else {
            quickActions.innerHTML = '';
        }
    } catch (error) {
        console.error('Error cargando dashboard:', error);
    }
}

// ====================================
// CALENDARIO
// ====================================

function inicializarCalendario() {
    actualizarMesAnio();
    generarCalendario();
}

function cambiarMes(direccion) {
    currentMonth += direccion;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    } else if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    actualizarMesAnio();
    generarCalendario();
}

function actualizarMesAnio() {
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                   'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    document.getElementById('calendar-month-year').textContent = `${meses[currentMonth]} ${currentYear}`;
}

async function generarCalendario() {
    const grid = document.getElementById('calendar-grid');
    const fecha = new Date(currentYear, currentMonth, 1);
    const primerDia = fecha.getDay();
    const diasEnMes = new Date(currentYear, currentMonth + 1, 0).getDate();
    const hoy = new Date();
    
    // Encabezados de días
    const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    let html = diasSemana.map(d => `<div class="calendar-day-header">${d}</div>`).join('');
    
    // Días del mes anterior
    const diasPrevio = new Date(currentYear, currentMonth, 0).getDate();
    for (let i = primerDia - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month"><div class="day-number">${diasPrevio - i}</div></div>`;
    }
    
    // Días del mes actual
    for (let dia = 1; dia <= diasEnMes; dia++) {
        const fechaStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
        const esHoy = dia === hoy.getDate() && currentMonth === hoy.getMonth() && currentYear === hoy.getFullYear();
        
        // Contar horarios para este día
        try {
            const response = await fetch(`/api/horarios?fecha=${fechaStr}`);
            const horarios = await response.json();
            const count = horarios.length;
            
            html += `
                <div class="calendar-day ${esHoy ? 'today' : ''}" onclick="mostrarHorarioDia('${fechaStr}')">
                    <div class="day-number">${dia}</div>
                    ${count > 0 ? `<div class="day-count">${count} horario${count > 1 ? 's' : ''}</div>` : ''}
                </div>
            `;
        } catch (error) {
            html += `
                <div class="calendar-day ${esHoy ? 'today' : ''}" onclick="mostrarHorarioDia('${fechaStr}')">
                    <div class="day-number">${dia}</div>
                </div>
            `;
        }
    }
    
    // Días del próximo mes
    const diasRestantes = 42 - (primerDia + diasEnMes);
    for (let i = 1; i <= diasRestantes; i++) {
        html += `<div class="calendar-day other-month"><div class="day-number">${i}</div></div>`;
    }
    
    grid.innerHTML = html;
}

async function mostrarHorarioDia(fecha) {
    try {
        const response = await fetch(`/api/horarios?fecha=${fecha}`);
        const horarios = await response.json();
        
        const modal = document.getElementById('calendar-modal');
        const modalTitle = document.getElementById('modal-title');
        const modalContent = document.getElementById('modal-content');
        
        modalTitle.textContent = `Horarios del ${formatearFecha(fecha)}`;
        
        if (horarios.length === 0) {
            modalContent.innerHTML = '<p>No hay horarios asignados para este día.</p>';
        } else {
            modalContent.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 10px;">Empleado</th>
                            <th style="padding: 10px;">Turno</th>
                            <th style="padding: 10px;">Horario</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${horarios.map(h => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${h.empleado?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${h.turno?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${h.turno?.horaInicio || ''} - ${h.turno?.horaFin || ''}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
        
        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error mostrando horarios:', error);
    }
}

function cerrarModal() {
    document.getElementById('calendar-modal').style.display = 'none';
}

// ====================================
// HORARIOS
// ====================================

async function cargarHorarios() {
    try {
        const [horarios, empleados, turnos, departamentos] = await Promise.all([
            fetch('/api/horarios').then(r => r.json()),
            fetch('/api/empleados').then(r => r.json()),
            fetch('/api/turnos').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json())
        ]);
        
        // Llenar selects
        const selectEmpleado = document.getElementById('horario-empleado');
        selectEmpleado.innerHTML = `<option value="">Seleccionar empleado</option>` + 
            empleados.map(e => `<option value="${e.id}">${e.nombre} - ${e.cedula}</option>`).join('');
        
        const selectTurno = document.getElementById('horario-turno');
        selectTurno.innerHTML = `<option value="">Seleccionar turno</option>` + 
            turnos.map(t => `<option value="${t.id}">${t.nombre} (${t.horaInicio} - ${t.horaFin})</option>`).join('');
        
        const selectDepto = document.getElementById('filter-departamento');
        selectDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}">${d.nombre}</option>`).join('');
        
        // Mostrar lista de horarios
        const lista = document.getElementById('horarios-list');
        lista.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                        <th style="padding: 12px;">Fecha</th>
                        <th style="padding: 12px;">Empleado</th>
                        <th style="padding: 12px;">Departamento</th>
                        <th style="padding: 12px;">Turno</th>
                        <th style="padding: 12px;">Horario</th>
                        ${(currentUser.rol === 'administrador' || currentUser.rol === 'jefe_departamento') ? '<th style="padding: 12px;">Acciones</th>' : ''}
                    </tr>
                </thead>
                <tbody>
                    ${horarios.map(h => `
                        <tr style="border-bottom: 1px solid #eee; text-align: center;">
                            <td style="padding: 10px;">${formatearFecha(h.fecha)}</td>
                            <td style="padding: 10px;">${h.empleado?.nombre || 'N/A'}</td>
                            <td style="padding: 10px;">${h.departamento?.nombre || 'N/A'}</td>
                            <td style="padding: 10px;">${h.turno?.nombre || 'N/A'}</td>
                            <td style="padding: 10px;">${h.turno?.horaInicio || ''} - ${h.turno?.horaFin || ''}</td>
                            ${(currentUser.rol === 'administrador' || currentUser.rol === 'jefe_departamento') ? `
                                <td style="padding: 10px;">
                                    <button class="btn btn-danger btn-sm" onclick="eliminarHorario('${h.id}')">Eliminar</button>
                                </td>
                            ` : ''}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error cargando horarios:', error);
    }
}

function mostrarFormularioHorario() {
    mostrarSeccion('horarios');
    document.getElementById('horarios-form-container').style.display = 'block';
    document.getElementById('horario-id').value = '';
    document.getElementById('horario-form').reset();
}

function cancelarHorario() {
    document.getElementById('horarios-form-container').style.display = 'none';
}

async function handleHorarioSubmit(e) {
    e.preventDefault();
    
    const data = {
        empleadoId: document.getElementById('horario-empleado').value,
        turnoId: document.getElementById('horario-turno').value,
        fecha: document.getElementById('horario-fecha').value
    };
    
    try {
        const response = await fetch('/api/horarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Horario asignado correctamente');
            cancelarHorario();
            cargarHorarios();
            generarCalendario();
        } else {
            const error = await response.json();
            alert(error.error || 'Error al asignar horario');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión');
    }
}

async function eliminarHorario(id) {
    if (!confirm('¿Está seguro de eliminar este horario?')) return;
    
    try {
        const response = await fetch(`/api/horarios/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Horario eliminado');
            cargarHorarios();
            generarCalendario();
        } else {
            const error = await response.json();
            alert(error.error || 'Error al eliminar');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// FALTAS
// ====================================

async function cargarFaltas() {
    try {
        const [faltas, empleados, departamentos] = await Promise.all([
            fetch('/api/faltas').then(r => r.json()),
            fetch('/api/empleados').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json())
        ]);
        
        // Llenar filtro de departamentos
        const selectDepto = document.getElementById('faltas-filter-departamento');
        const filtroDepartamento = selectDepto.value;
        selectDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}" ${filtroDepartamento == d.id ? 'selected' : ''}>${d.nombre}</option>`).join('');
        
        // Llenar select de empleado en formulario
        const selectEmpleado = document.getElementById('falta-empleado');
        selectEmpleado.innerHTML = `<option value="">Seleccionar empleado</option>` + 
            empleados.map(e => `<option value="${e.id}">${e.nombre} - ${e.cedula}</option>`).join('');
        
        // Filtrar faltas por departamento
        let faltasFiltradas = faltas;
        if (filtroDepartamento) {
            const empleadosDepto = empleados.filter(e => e.departamentoId == filtroDepartamento).map(e => e.id);
            faltasFiltradas = faltas.filter(f => f.empleado && empleadosDepto.includes(f.empleado.id));
        }
        
        // Mostrar lista
        const lista = document.getElementById('faltas-list');
        if (faltasFiltradas.length === 0) {
            lista.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><p>No hay faltas registradas</p></div>';
        } else {
            lista.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Fecha</th>
                            <th style="padding: 12px;">Empleado</th>
                            <th style="padding: 12px;">Departamento</th>
                            <th style="padding: 12px;">Tipo</th>
                            <th style="padding: 12px;">Motivo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${faltasFiltradas.map(f => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${formatearFecha(f.fecha)}</td>
                                <td style="padding: 10px;">${f.empleado?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${f.empleado?.departamento?.nombre || '-'}</td>
                                <td style="padding: 10px;"><span class="badge badge-danger">${f.tipo}</span></td>
                                <td style="padding: 10px;">${f.motivo || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioFalta() {
    document.getElementById('faltas-form-container').style.display = 'block';
}

function cancelarFalta() {
    document.getElementById('faltas-form-container').style.display = 'none';
}

async function handleFaltaSubmit(e) {
    e.preventDefault();
    
    const data = {
        empleadoId: document.getElementById('falta-empleado').value,
        fecha: document.getElementById('falta-fecha').value,
        tipo: document.getElementById('falta-tipo').value,
        motivo: document.getElementById('falta-motivo').value
    };
    
    try {
        const response = await fetch('/api/faltas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Falta registrada');
            cancelarFalta();
            cargarFaltas();
        } else {
            const error = await response.json();
            alert(error.error || 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// VACACIONES
// ====================================

async function cargarVacaciones() {
    try {
        const [vacaciones, empleados, departamentos] = await Promise.all([
            fetch('/api/vacaciones').then(r => r.json()),
            fetch('/api/empleados').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json())
        ]);
        
        // Llenar filtro de departamentos
        const selectDepto = document.getElementById('vacaciones-filter-departamento');
        const filtroDepartamento = selectDepto.value;
        selectDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}" ${filtroDepartamento == d.id ? 'selected' : ''}>${d.nombre}</option>`).join('');
        
        // Llenar select de empleado en formulario
        const selectEmpleado = document.getElementById('vacaciones-empleado');
        selectEmpleado.innerHTML = `<option value="">Seleccionar empleado</option>` + 
            empleados.map(e => `<option value="${e.id}">${e.nombre} - ${e.cedula}</option>`).join('');
        
        // Filtrar vacaciones por departamento
        let vacacionesFiltradas = vacaciones;
        if (filtroDepartamento) {
            const empleadosDepto = empleados.filter(e => e.departamentoId == filtroDepartamento).map(e => e.id);
            vacacionesFiltradas = vacaciones.filter(v => v.empleado && empleadosDepto.includes(v.empleado.id));
        }
        
        // Mostrar lista
        const lista = document.getElementById('vacaciones-list');
        if (vacacionesFiltradas.length === 0) {
            lista.innerHTML = '<div class="empty-state"><div class="empty-icon">🏖️</div><p>No hay vacaciones registradas</p></div>';
        } else {
            lista.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Empleado</th>
                            <th style="padding: 12px;">Departamento</th>
                            <th style="padding: 12px;">Fecha Inicio</th>
                            <th style="padding: 12px;">Fecha Fin</th>
                            <th style="padding: 12px;">Estado</th>
                            <th style="padding: 12px;">Motivo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${vacacionesFiltradas.map(v => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${v.empleado?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${v.empleado?.departamento?.nombre || '-'}</td>
                                <td style="padding: 10px;">${formatearFecha(v.fechaInicio)}</td>
                                <td style="padding: 10px;">${formatearFecha(v.fechaFin)}</td>
                                <td style="padding: 10px;"><span class="badge badge-success">${v.estado}</span></td>
                                <td style="padding: 10px;">${v.motivo || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioVacaciones() {
    document.getElementById('vacaciones-form-container').style.display = 'block';
}

function cancelarVacaciones() {
    document.getElementById('vacaciones-form-container').style.display = 'none';
}

async function handleVacacionesSubmit(e) {
    e.preventDefault();
    
    const data = {
        empleadoId: document.getElementById('vacaciones-empleado').value,
        fechaInicio: document.getElementById('vacaciones-fecha-inicio').value,
        fechaFin: document.getElementById('vacaciones-fecha-fin').value,
        motivo: document.getElementById('vacaciones-motivo').value
    };
    
    try {
        const response = await fetch('/api/vacaciones', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Vacaciones registradas');
            cancelarVacaciones();
            cargarVacaciones();
        } else {
            const error = await response.json();
            alert(error.error || 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// NOTIFICACIONES MÉDICAS
// ====================================

async function cargarNotificacionesMedicas() {
    try {
        const [notificaciones, empleados, departamentos] = await Promise.all([
            fetch('/api/notificaciones-medicas').then(r => r.json()),
            fetch('/api/empleados').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json())
        ]);
        
        // Llenar filtro de departamentos
        const selectDepto = document.getElementById('notificaciones-filter-departamento');
        const filtroDepartamento = selectDepto.value;
        selectDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}" ${filtroDepartamento == d.id ? 'selected' : ''}>${d.nombre}</option>`).join('');
        
        // Llenar select de empleado en formulario
        const selectEmpleado = document.getElementById('notificacion-empleado');
        selectEmpleado.innerHTML = `<option value="">Seleccionar empleado</option>` + 
            empleados.map(e => `<option value="${e.id}">${e.nombre} - ${e.cedula}</option>`).join('');
        
        // Filtrar notificaciones por departamento
        let notificacionesFiltradas = notificaciones;
        if (filtroDepartamento) {
            const empleadosDepto = empleados.filter(e => e.departamentoId == filtroDepartamento).map(e => e.id);
            notificacionesFiltradas = notificaciones.filter(n => n.empleado && empleadosDepto.includes(n.empleado.id));
        }
        
        // Mostrar lista
        const lista = document.getElementById('notificaciones-medicas-list');
        if (notificacionesFiltradas.length === 0) {
            lista.innerHTML = '<div class="empty-state"><div class="empty-icon">🏥</div><p>No hay incapacidades registradas</p></div>';
        } else {
            lista.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Fecha</th>
                            <th style="padding: 12px;">Empleado</th>
                            <th style="padding: 12px;">Departamento</th>
                            <th style="padding: 12px;">Tipo</th>
                            <th style="padding: 12px;">Duración</th>
                            <th style="padding: 12px;">Médico</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${notificacionesFiltradas.map(n => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${formatearFecha(n.fecha)}</td>
                                <td style="padding: 10px;">${n.empleado?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${n.empleado?.departamento?.nombre || '-'}</td>
                                <td style="padding: 10px;"><span class="badge badge-info">${n.tipoIncapacidad}</span></td>
                                <td style="padding: 10px;">${n.duracion} días</td>
                                <td style="padding: 10px;">${n.medico || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioNotificacionMedica() {
    document.getElementById('notificaciones-medicas-form-container').style.display = 'block';
}

function cancelarNotificacionMedica() {
    document.getElementById('notificaciones-medicas-form-container').style.display = 'none';
}

async function handleNotificacionMedicaSubmit(e) {
    e.preventDefault();
    
    const data = {
        empleadoId: document.getElementById('notificacion-empleado').value,
        fecha: document.getElementById('notificacion-fecha').value,
        tipoIncapacidad: document.getElementById('notificacion-tipo').value,
        duracion: document.getElementById('notificacion-duracion').value,
        medico: document.getElementById('notificacion-medico').value,
        observaciones: document.getElementById('notificacion-observaciones').value
    };
    
    try {
        const response = await fetch('/api/notificaciones-medicas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Incapacidad médica registrada');
            cancelarNotificacionMedica();
            cargarNotificacionesMedicas();
        } else {
            const error = await response.json();
            alert(error.error || 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// EMPLEADOS
// ====================================

async function cargarEmpleados() {
    try {
        const [empleados, departamentos] = await Promise.all([
            fetch('/api/empleados').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json())
        ]);
        
        // Llenar filtro de departamentos en toolbar
        const filterDepto = document.getElementById('empleados-filter-departamento');
        const filtroDepartamento = filterDepto.value;
        filterDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}" ${filtroDepartamento == d.id ? 'selected' : ''}>${d.nombre}</option>`).join('');
        
        // Llenar select en formulario
        const selectDepto = document.getElementById('empleado-departamento');
        selectDepto.innerHTML = `<option value="">Seleccionar departamento</option>` + 
            departamentos.map(d => `<option value="${d.id}">${d.nombre}</option>`).join('');
        
        // Filtrar empleados por departamento
        let empleadosFiltrados = empleados;
        if (filtroDepartamento) {
            empleadosFiltrados = empleados.filter(e => e.departamentoId == filtroDepartamento);
        }
        
        // Aplicar búsqueda si existe
        const searchTerm = document.getElementById('search-empleado').value.toLowerCase();
        if (searchTerm) {
            empleadosFiltrados = empleadosFiltrados.filter(e => 
                e.nombre.toLowerCase().includes(searchTerm) || 
                e.cedula.toLowerCase().includes(searchTerm) ||
                e.email.toLowerCase().includes(searchTerm)
            );
        }
        
        // Mostrar lista
        const lista = document.getElementById('empleados-list');
        if (empleadosFiltrados.length === 0) {
            lista.innerHTML = '<div class="empty-state"><div class="empty-icon">👥</div><p>No hay empleados registrados</p></div>';
        } else {
            lista.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Nombre</th>
                            <th style="padding: 12px;">Cédula</th>
                            <th style="padding: 12px;">Email</th>
                            <th style="padding: 12px;">Departamento</th>
                            <th style="padding: 12px;">Cargo</th>
                            <th style="padding: 12px;">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${empleadosFiltrados.map(e => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${e.nombre}</td>
                                <td style="padding: 10px;">${e.cedula}</td>
                                <td style="padding: 10px;">${e.email}</td>
                                <td style="padding: 10px;">${departamentos.find(d => d.id === e.departamentoId)?.nombre || 'N/A'}</td>
                                <td style="padding: 10px;">${e.cargo}</td>
                                <td style="padding: 10px;">
                                    <button class="btn btn-secondary btn-sm" onclick="editarEmpleado('${e.id}')">Editar</button>
                                    <button class="btn btn-danger btn-sm" onclick="eliminarEmpleado('${e.id}')">Eliminar</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioEmpleado() {
    document.getElementById('empleados-form-container').style.display = 'block';
    document.getElementById('empleado-id').value = '';
    document.getElementById('empleado-form').reset();
}

function cancelarEmpleado() {
    document.getElementById('empleados-form-container').style.display = 'none';
}

async function editarEmpleado(id) {
    try {
        const response = await fetch(`/api/empleados/${id}`);
        const empleado = await response.json();
        
        document.getElementById('empleado-id').value = empleado.id;
        document.getElementById('empleado-nombre').value = empleado.nombre;
        document.getElementById('empleado-cedula').value = empleado.cedula;
        document.getElementById('empleado-email').value = empleado.email;
        document.getElementById('empleado-telefono').value = empleado.telefono || '';
        document.getElementById('empleado-departamento').value = empleado.departamentoId;
        document.getElementById('empleado-cargo').value = empleado.cargo;
        document.getElementById('empleado-contrato').value = empleado.tipoContrato;
        
        document.getElementById('empleados-form-container').style.display = 'block';
    } catch (error) {
        console.error('Error:', error);
    }
}

async function handleEmpleadoSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('empleado-id').value;
    const data = {
        nombre: document.getElementById('empleado-nombre').value,
        cedula: document.getElementById('empleado-cedula').value,
        email: document.getElementById('empleado-email').value,
        telefono: document.getElementById('empleado-telefono').value,
        departamentoId: document.getElementById('empleado-departamento').value,
        cargo: document.getElementById('empleado-cargo').value,
        tipoContrato: document.getElementById('empleado-contrato').value
    };
    
    try {
        const url = id ? `/api/empleados/${id}` : '/api/empleados';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert(id ? 'Empleado actualizado' : 'Empleado creado');
            cancelarEmpleado();
            cargarEmpleados();
        } else {
            const error = await response.json();
            alert(error.error || 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function eliminarEmpleado(id) {
    if (!confirm('¿Está seguro de eliminar este empleado?')) return;
    
    try {
        const response = await fetch(`/api/empleados/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Empleado eliminado correctamente');
            cargarEmpleados();
        } else {
            const error = await response.json();
            alert(error.error || 'Error al eliminar empleado');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión');
    }
}

async function editarTurno(id) {
    try {
        const response = await fetch(`/api/turnos/${id}`);
        const turno = await response.json();
        
        document.getElementById('turno-id').value = turno.id;
        document.getElementById('turno-nombre').value = turno.nombre;
        document.getElementById('turno-hora-inicio').value = turno.horaInicio;
        document.getElementById('turno-hora-fin').value = turno.horaFin;
        document.getElementById('turno-descripcion').value = turno.descripcion || '';
        
        document.getElementById('turnos-form-container').style.display = 'block';
    } catch (error) {
        console.error('Error:', error);
    }
}

async function eliminarTurno(id) {
    if (!confirm('¿Está seguro de eliminar este turno?')) return;
    
    try {
        const response = await fetch(`/api/turnos/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Turno eliminado correctamente');
            cargarTurnos();
        } else {
            const error = await response.json();
            alert(error.error || 'Error al eliminar turno');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión');
    }
}

function filtrarEmpleados() {
    cargarEmpleados();
}

// ====================================
// DEPARTAMENTOS
// ====================================

async function cargarDepartamentos() {
    try {
        const departamentos = await fetch('/api/departamentos').then(r => r.json());
        
        const lista = document.getElementById('departamentos-list');
        lista.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Nombre</th>
                            <th style="padding: 12px;">Descripción</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${departamentos.map(d => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                            <td style="padding: 10px;">${d.nombre}</td>
                            <td style="padding: 10px;">${d.descripcion || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioDepartamento() {
    document.getElementById('departamentos-form-container').style.display = 'block';
    document.getElementById('departamento-id').value = '';
    document.getElementById('departamento-form').reset();
}

function cancelarDepartamento() {
    document.getElementById('departamentos-form-container').style.display = 'none';
}

async function handleDepartamentoSubmit(e) {
    e.preventDefault();
    
    const data = {
        nombre: document.getElementById('departamento-nombre').value,
        descripcion: document.getElementById('departamento-descripcion').value
    };
    
    try {
        const response = await fetch('/api/departamentos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Departamento creado');
            cancelarDepartamento();
            cargarDepartamentos();
        } else {
            const error = await response.json();
            alert(error.error || 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// USUARIOS
// ====================================

async function cargarUsuarios() {
    try {
        const [usuarios, departamentos] = await Promise.all([
            fetch('/api/usuarios').then(r => r.json()),
            fetch('/api/departamentos').then(r => r.json())
        ]);
        
        // Llenar filtro de departamentos
        const filterDepto = document.getElementById('usuarios-filter-departamento');
        const filtroDepartamento = filterDepto.value;
        filterDepto.innerHTML = `<option value="">Todos los departamentos</option>` + 
            departamentos.map(d => `<option value="${d.id}" ${filtroDepartamento == d.id ? 'selected' : ''}>${d.nombre}</option>`).join('');
        
        // Llenar select departamento en formulario
        const selectDepto = document.getElementById('usuario-departamento');
        selectDepto.innerHTML = `<option value="">Seleccionar departamento</option>` + 
            departamentos.map(d => `<option value="${d.id}">${d.nombre}</option>`).join('');
        
        // Filtrar usuarios por departamento
        let usuariosFiltrados = usuarios;
        if (filtroDepartamento) {
            usuariosFiltrados = usuarios.filter(u => u.departamentoId == filtroDepartamento);
        }
        
        // Mostrar lista
        const lista = document.getElementById('usuarios-list');
        if (usuariosFiltrados.length === 0) {
            lista.innerHTML = '<div class="empty-state"><div class="empty-icon">👤</div><p>No hay usuarios registrados</p></div>';
        } else {
            lista.innerHTML = `
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                            <th style="padding: 12px;">Nombre</th>
                            <th style="padding: 12px;">Email</th>
                            <th style="padding: 12px;">Departamento</th>
                            <th style="padding: 12px;">Rol</th>
                            <th style="padding: 12px;">Jerarquía</th>
                            <th style="padding: 12px;">Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${usuariosFiltrados.map(u => `
                            <tr style="border-bottom: 1px solid #eee; text-align: center;">
                                <td style="padding: 10px;">${u.nombre}</td>
                                <td style="padding: 10px;">${u.email}</td>
                                <td style="padding: 10px;">${departamentos.find(d => d.id === u.departamentoId)?.nombre || '-'}</td>
                                <td style="padding: 10px;">${getRolDisplay(u.rol)}</td>
                                <td style="padding: 10px;">Nivel ${u.jerarquia}</td>
                                <td style="padding: 10px;">
                                    <span class="badge ${u.activo ? 'badge-success' : 'badge-danger'}">${u.activo ? 'Activo' : 'Inactivo'}</span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioUsuario() {
    document.getElementById('usuarios-form-container').style.display = 'block';
    document.getElementById('usuario-id').value = '';
    document.getElementById('usuario-form').reset();
    actualizarJerarquia();
}

function cancelarUsuario() {
    document.getElementById('usuarios-form-container').style.display = 'none';
}

function actualizarJerarquia() {
    const rol = document.getElementById('usuario-rol').value;
    const jerarquiaInput = document.getElementById('usuario-jerarquia');
    const deptoGroup = document.getElementById('usuario-departamento-group');
    
    const jerarquias = {
        'administrador': 1,
        'rrhh': 2,
        'jefe_departamento': 3,
        'empleado': 4
    };
    
    jerarquiaInput.value = jerarquias[rol] || '';
    
    // Mostrar selector de departamento solo para jefes
    deptoGroup.style.display = rol === 'jefe_departamento' ? 'block' : 'none';
}

async function handleUsuarioSubmit(e) {
    e.preventDefault();
    
    const data = {
        nombre: document.getElementById('usuario-nombre').value,
        email: document.getElementById('usuario-email').value,
        password: document.getElementById('usuario-password').value,
        rol: document.getElementById('usuario-rol').value,
        jerarquia: parseInt(document.getElementById('usuario-jerarquia').value),
        departamentoId: document.getElementById('usuario-departamento').value || null
    };
    
    try {
        const response = await fetch('/api/usuarios', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert('Usuario creado correctamente');
            cancelarUsuario();
            cargarUsuarios();
        } else {
            const errorData = await response.json();
            // Mostrar mensaje de error detallado del servidor
            const errorMsg = errorData.error || errorData.mensaje || 'Error al crear usuario';
            alert(errorMsg);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor');
    }
}

// ====================================
// TURNOS
// ====================================

async function cargarTurnos() {
    try {
        const turnos = await fetch('/api/turnos').then(r => r.json());
        
        const lista = document.getElementById('turnos-list');
        lista.innerHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                        <th style="padding: 12px; text-align: left;">Nombre</th>
                        <th style="padding: 12px;">Hora Inicio</th>
                        <th style="padding: 12px;">Hora Fin</th>
                        <th style="padding: 12px; text-align: left;">Descripción</th>
                        <th style="padding: 12px;">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${turnos.map(t => `
                        <tr style="border-bottom: 1px solid #eee; text-align: center;">
                            <td style="padding: 10px; text-align: left;">${t.nombre}</td>
                            <td style="padding: 10px;">${t.horaInicio}</td>
                            <td style="padding: 10px;">${t.horaFin}</td>
                            <td style="padding: 10px; text-align: left;">${t.descripcion || '-'}</td>
                            <td style="padding: 10px;">
                                <button class="btn btn-secondary btn-sm" onclick="editarTurno('${t.id}')">Editar</button>
                                <button class="btn btn-danger btn-sm" onclick="eliminarTurno('${t.id}')">Eliminar</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarFormularioTurno() {
    document.getElementById('turnos-form-container').style.display = 'block';
    document.getElementById('turno-id').value = '';
    document.getElementById('turno-form').reset();
}

function cancelarTurno() {
    document.getElementById('turnos-form-container').style.display = 'none';
}

async function handleTurnoSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('turno-id').value;
    const data = {
        nombre: document.getElementById('turno-nombre').value,
        horaInicio: document.getElementById('turno-hora-inicio').value,
        horaFin: document.getElementById('turno-hora-fin').value,
        descripcion: document.getElementById('turno-descripcion').value
    };
    
    try {
        const url = id ? `/api/turnos/${id}` : '/api/turnos';
        const method = id ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert(id ? 'Turno actualizado correctamente' : 'Turno creado');
            cancelarTurno();
            cargarTurnos();
        } else {
            const error = await response.json();
            alert(error.error || 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// REPORTES
// ====================================

async function cargarDepartamentosReporte() {
    try {
        const departamentos = await fetch('/api/departamentos').then(r => r.json());
        const selectDepto = document.getElementById('reporte-departamento');
        selectDepto.innerHTML = `<option value="">Todos</option>` + 
            departamentos.map(d => `<option value="${d.id}">${d.nombre}</option>`).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

async function generarReporteAsistencia() {
    const mes = document.getElementById('reporte-mes').value;
    const anio = document.getElementById('reporte-anio').value;
    const departamentoId = document.getElementById('reporte-departamento').value;
    
    try {
        let url = `/api/reportes/asistencia?mes=${mes}&anio=${anio}`;
        if (departamentoId) url += `&departamentoId=${departamentoId}`;
        
        const response = await fetch(url);
        datosReporte = await response.json();
        
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                       'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        
        const resultado = document.getElementById('reporte-asistencia-result');
        resultado.innerHTML = `
            <h4>Reporte de Asistencia - ${meses[mes - 1]} ${anio}</h4>
            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <thead>
                    <tr style="background: #0f2744; color: rgba(255,255,255,0.9); text-align: center;">
                        <th style="padding: 12px;">Empleado</th>
                        <th style="padding: 12px;">Departamento</th>
                        <th style="padding: 12px;">Días Laborados</th>
                        <th style="padding: 12px;">Faltas</th>
                        <th style="padding: 12px;">Vacaciones</th>
                        <th style="padding: 12px;">Incapacidades</th>
                    </tr>
                </thead>
                <tbody>
                    ${datosReporte.map(r => `
                        <tr style="border-bottom: 1px solid #eee; text-align: center;">
                            <td style="padding: 10px;">${r.empleado?.nombre || 'N/A'}</td>
                            <td style="padding: 10px;">${r.departamento?.nombre || 'N/A'}</td>
                            <td style="padding: 10px;">${r.diasConHorario} / ${r.totalDiasLaborales}</td>
                            <td style="padding: 10px; color: #e74c3c;">${r.faltas}</td>
                            <td style="padding: 10px; color: #27ae60;">${r.vacaciones}</td>
                            <td style="padding: 10px; color: #3498db;">${r.incapacidades}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error:', error);
    }
}

function exportarReporte() {
    if (datosReporte.length === 0) {
        alert('Genere un reporte primero');
        return;
    }
    
    let csv = 'Empleado,Departamento,Días Laborados,Faltas,Vacaciones,Incapacidades\n';
    datosReporte.forEach(r => {
        csv += `${r.empleado?.nombre || 'N/A'},${r.departamento?.nombre || 'N/A'},${r.diasConHorario},${r.faltas},${r.vacaciones},${r.incapacidades}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_asistencia_${document.getElementById('reporte-mes').value}_${document.getElementById('reporte-anio').value}.csv`;
    a.click();
}

function imprimirReporte() {
    window.print();
}

// ====================================
// AUDITORÍA
// ====================================

async function cargarAuditoria() {
    try {
        const desde = document.getElementById('audit-desde').value;
        const hasta = document.getElementById('audit-hasta').value;
        const accion = document.getElementById('audit-accion').value;
        
        let url = '/api/auditoria?';
        if (desde) url += `desde=${desde}&`;
        if (hasta) url += `hasta=${hasta}&`;
        if (accion) url += `accion=${accion}`;
        
        const response = await fetch(url);
        const auditoria = await response.json();
        
        const lista = document.getElementById('auditoria-list');
        lista.innerHTML = auditoria.map(a => `
            <div class="audit-item">
                <div class="audit-header">
                    <span class="audit-action">${a.accion}</span>
                    <span class="audit-date">${formatearFechaHora(a.fecha)}</span>
                </div>
                <div class="audit-details">${a.detalle}</div>
                <div class="audit-ip">IP: ${a.ip} | Usuario: ${a.usuarioNombre}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// ====================================
// HELPERS
// ====================================

function formatearFecha(fechaStr) {
    if (!fechaStr) return '-';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-ES');
}

function formatearFechaHora(fechaStr) {
    if (!fechaStr) return '-';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleString('es-ES');
}

// ====================================
// DARK MODE
// ====================================

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const btns = document.querySelectorAll('#dark-mode-btn');
    
    if (document.body.classList.contains('dark-mode')) {
        btns.forEach(btn => {
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'bi bi-sun-fill';
            const text = btn.querySelector('span');
            if (text) text.textContent = 'Modo Claro';
            btn.title = 'Modo Claro';
        });
        localStorage.setItem('darkMode', 'enabled');
    } else {
        btns.forEach(btn => {
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'bi bi-moon-stars-fill';
            const text = btn.querySelector('span');
            if (text) text.textContent = 'Modo Oscuro';
            btn.title = 'Modo Oscuro';
        });
        localStorage.setItem('darkMode', 'disabled');
    }
}

// Cargar preferencia de modo oscuro al iniciar
document.addEventListener('DOMContentLoaded', function() {
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
        const btns = document.querySelectorAll('#dark-mode-btn');
        btns.forEach(btn => {
            const icon = btn.querySelector('i');
            if (icon) icon.className = 'bi bi-sun-fill';
            const text = btn.querySelector('span');
            if (text) text.textContent = 'Modo Claro';
            btn.title = 'Modo Claro';
        });
    }
});

// Cerrar modal al hacer clic fuera
document.addEventListener('click', function(e) {
    const modal = document.getElementById('calendar-modal');
    if (e.target === modal) {
        cerrarModal();
    }
});
