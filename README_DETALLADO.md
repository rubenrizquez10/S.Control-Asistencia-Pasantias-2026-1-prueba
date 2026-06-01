# 📚 Sistema de Control y Gestión de Horarios del Personal — Fundación SIBCI GUARICO

> **Versión:** 1.0.0  
> **Arquitectura:** MVC (Modelo-Vista-Controlador)  
> **Backend:** Node.js + Express  
> **Frontend:** HTML5, CSS3, JavaScript Vanilla  
> **Base de Datos:** Sistema de archivos JSON / SQLite  
> **Licencia:** MIT  
> **Repositorio:** [https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git](https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git)

---

## 📑 Índice

1. [Resumen del Proyecto](#-resumen-del-proyecto)
2. [Contexto Institucional](#-contexto-institucional)
3. [Objetivos del Sistema](#-objetivos-del-sistema)
4. [Arquitectura del Sistema](#-arquitectura-del-sistema)
5. [Modelo de Datos](#-modelo-de-datos)
6. [Sistema de Roles y Permisos](#-sistema-de-roles-y-permisos)
7. [Módulos y Funcionalidades](#-módulos-y-funcionalidades)
8. [API REST — Endpoints](#-api-rest--endpoints)
9. [Sistema de Seguridad](#-sistema-de-seguridad)
10. [Sistema de Auditoría](#-sistema-de-auditoría)
11. [Frontend — Interfaz de Usuario](#-frontend--interfaz-de-usuario)
12. [Flujo de Autenticación](#-flujo-de-autenticación)
13. [Guía de Instalación y Ejecución](#-guía-de-instalación-y-ejecución)
14. [Guía de Despliegue](#-guía-de-despliegue)
15. [Estructura del Proyecto](#-estructura-del-proyecto)
16. [Credenciales de Acceso por Defecto](#-credenciales-de-acceso-por-defecto)
17. [Mantenimiento y Buenas Prácticas](#-mantenimiento-y-buenas-prácticas)
18. [Solución de Problemas Comunes](#-solución-de-problemas-comunes)
19. [Contribución y Desarrollo](#-contribución-y-desarrollo)
20. [Licencia y Contacto](#-licencia-y-contacto)

---

## 📌 Resumen del Proyecto

El **Sistema de Control y Gestión de Horarios del Personal** es una aplicación web diseñada específicamente para la **Fundación SIBCI GUARICO** (Sistema Integral de Bibliotecas, Centros de Información y Conocimiento del estado Guárico, Venezuela). Su propósito principal es digitalizar, centralizar y automatizar la administración de los horarios laborales del personal, reemplazando los métodos manuales tradicionales (hojas de cálculo, registros físicos) por una plataforma web moderna, segura y auditada.

El sistema permite la asignación de turnos por día, semana o mes, el registro de faltas, la gestión de vacaciones y notificaciones médicas, la generación de reportes administrativos, y mantiene un registro de auditoría completo de todas las operaciones realizadas, incluyendo la dirección IP del usuario que ejecutó cada acción.

---

## 🏢 Contexto Institucional

La **Fundación SIBCI GUARICO** es una institución pública del estado Guárico, Venezuela, encargada de administrar y coordinar los servicios bibliotecarios, centros de información y conocimiento en la región. La fundación cuenta con múltiples departamentos y un personal distribuido que requiere una gestión eficiente de sus horarios laborales para garantizar la continuidad operativa de sus servicios.

### Problemática Original
Antes de la implementación de este sistema, la gestión de horarios se realizaba mediante:
- Hojas de cálculo Excel compartidas, propensas a errores y conflictos de versiones.
- Registros físicos en papel, difíciles de consultar y auditar.
- Comunicación informal (correos, mensajes) para solicitar cambios de turno o reportar faltas.
- Falta de trazabilidad sobre quién y cuándo realizaba modificaciones en los horarios.
- Dificultad para generar reportes consolidados para la alta dirección.

### Solución Implementada
Este sistema web provee una plataforma centralizada con:
- Control de acceso basado en roles (RBAC) con 4 niveles de jerarquía.
- Interfaz web moderna y responsiva accesible desde cualquier navegador.
- Asignación y visualización de horarios en vistas diarias, semanales y mensuales.
- Registro estructurado de faltas, vacaciones y notificaciones médicas.
- Sistema completo de auditoría con registro de IP y marcas de tiempo.
- Generación de reportes exclusivos para Administradores y RRHH.
- Calendario interactivo para visualización de horarios.

---

## 🎯 Objetivos del Sistema

### Objetivo General
Desarrollar e implementar un sistema informático web que permita la gestión eficiente, segura y auditada de los horarios del personal de la Fundación SIBCI GUARICO.

### Objetivos Específicos
1. **Digitalizar** el proceso de asignación y consulta de horarios laborales.
2. **Automatizar** el registro de faltas, tardanzas, vacaciones y licencias médicas.
3. **Implementar** un sistema de roles y permisos que garantice que cada usuario acceda únicamente a las funcionalidades correspondientes a su nivel jerárquico.
4. **Establecer** un sistema de auditoría completo que registre todas las acciones realizadas en el sistema, incluyendo el usuario responsable y su dirección IP.
5. **Proporcionar** herramientas de generación de reportes para la toma de decisiones administrativas.
6. **Garantizar** que solo Administradores y Jefes de Departamento puedan crear y modificar horarios, manteniendo el control organizacional.
7. **Facilitar** la visualización de la distribución del personal mediante un calendario interactivo.

---

## 🏗️ Arquitectura del Sistema

### Patrón MVC (Modelo-Vista-Controlador)

El sistema sigue el patrón de arquitectura MVC, separando claramente las responsabilidades:

```
┌─────────────────────────────────────────────────────────┐
│                    INTERFAZ DE USUARIO                    │
│                    (Navegador Web)                        │
├─────────────────────────────────────────────────────────┤
│                      CONTROLADORES                        │
│  (authController, empleadoController, horarioController, │
│   departamentoController, turnoController,               │
│   faltaController, vacacionesController, usuarioController)│
├─────────────────────────────────────────────────────────┤
│                       MODELOS                             │
│       (Usuario, TurnoDefinido, CalendarioHorario, Rol)    │
├─────────────────────────────────────────────────────────┤
│                       VISTAS                              │
│           (public/index.html, public/app.js)              │
├─────────────────────────────────────────────────────────┤
│                      MIDDLEWARES                          │
│            (auth.js — autenticación y roles)              │
│            (security.js — permisos avanzados)             │
├─────────────────────────────────────────────────────────┤
│                     BASE DE DATOS                         │
│          (data/database.json) / (database.sqlite)         │
└─────────────────────────────────────────────────────────┘
```

### Componentes del Sistema

| Capa | Descripción | Tecnología |
|------|-------------|------------|
| **Frontend** | Interfaz de usuario SPA (Single Page Application) | HTML5, CSS3, JavaScript Vanilla, Bootstrap Icons |
| **Backend** | Servidor web con API REST | Node.js + Express |
| **Controladores** | Lógica de negocio y manejo de peticiones HTTP | JavaScript (Node.js) |
| **Modelos** | Abstracción de datos y lógica de dominio | Clases JavaScript |
| **Middlewares** | Capa de seguridad intermedia | JWT, Express-Session |
| **Base de Datos** | Almacenamiento persistente | Archivo JSON / SQLite |
| **Autenticación** | Sistema dual JWT + Session | jsonwebtoken, bcrypt |

### Flujo de Datos General

```
Cliente (Navegador) 
    ↓ ↑ JSON (HTTP)
Servidor Express (server.js / app.js)
    ↓ ↑
Middleware de Autenticación (auth.js / security.js)
    ↓ ↑
Controladores (controllers/)
    ↓ ↑
Modelos (models/) → Config (config/database.js) → Archivo JSON
```

---

## 💾 Modelo de Datos

### Estructura de la Base de Datos (JSON)

El sistema utiliza un archivo `data/database.json` como almacenamiento principal, con la siguiente estructura:

```json
{
  "usuarios": [ ... ],
  "departamentos": [ ... ],
  "empleados": [ ... ],
  "turnos": [ ... ],
  "horarios": [ ... ],
  "faltas": [ ... ],
  "vacaciones": [ ... ],
  "notificacionesMedicas": [ ... ],
  "auditoria": [ ... ]
}
```

### 5.1 Entidad: Usuario (`usuarios`)

Representa a las personas con acceso al sistema.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único del usuario |
| `nombre` | String | Nombre del usuario |
| `apellido` | String | Apellido del usuario |
| `cedula` | String | Número de cédula de identidad |
| `correo` | String | Correo electrónico (usado para login) |
| `password` | String | Hash bcrypt de la contraseña |
| `cargo` | String | Cargo que ocupa en la institución |
| `rol` | Enum | `administrador`, `rrhh`, `jefe_departamento`, `empleado` |
| `jerarquia` | Number (1-4) | Nivel jerárquico (1 = mayor, 4 = menor) |
| `departamentoId` | String | ID del departamento al que pertenece |
| `activo` | Boolean | Si el usuario está habilitado en el sistema |
| `fechaCreacion` | ISO Date | Fecha y hora de creación del registro |

### 5.2 Entidad: Departamento (`departamentos`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único |
| `nombre` | String | Nombre del departamento |
| `descripcion` | String | Descripción del departamento |
| `jefeDepartamentoId` | String | ID del usuario que es jefe del departamento |

### 5.3 Entidad: Empleado (`empleados`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único |
| `nombre` | String | Nombre del empleado |
| `apellido` | String | Apellido del empleado |
| `cedula` | String | Número de cédula |
| `correo` | String | Correo electrónico |
| `cargo` | String | Cargo en la institución |
| `departamentoId` | String | Departamento al que pertenece |
| `fechaIngreso` | Date | Fecha de ingreso a la institución |
| `activo` | Boolean | Si el empleado está activo |

### 5.4 Entidad: Turno Definido (`turnos`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único |
| `nombre` | String | Nombre del turno (Mañana, Tarde, Noche, Guardia) |
| `horaInicio` | String (HH:MM) | Hora de inicio del turno |
| `horaFin` | String (HH:MM) | Hora de finalización del turno |
| `color` | String (Hex) | Color para identificación visual en el calendario |
| `descripcion` | String | Descripción adicional del turno |

### 5.5 Entidad: Calendario Horario (`horarios`)

Representa la asignación de un turno a un empleado en una fecha específica.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único |
| `empleadoId` | String | ID del empleado asignado |
| `turnoId` | String | ID del turno asignado |
| `fecha` | Date (YYYY-MM-DD) | Fecha del horario |
| `observaciones` | String | Notas adicionales sobre el horario |

### 5.6 Entidad: Falta (`faltas`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único |
| `empleadoId` | String | ID del empleado que faltó |
| `fecha` | Date | Fecha de la falta |
| `tipo` | Enum | `falta`, `tardanza`, `permiso` |
| `justificada` | Boolean | Si la falta está justificada |
| `motivo` | String | Razón de la falta |
| `registradoPor` | String | ID del usuario que registró la falta |
| `fechaRegistro` | ISO Date | Fecha y hora del registro |

### 5.7 Entidad: Vacaciones (`vacaciones`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único |
| `empleadoId` | String | ID del empleado |
| `fechaInicio` | Date | Fecha de inicio del período vacacional |
| `fechaFin` | Date | Fecha de fin del período vacacional |
| `diasSolicitados` | Number | Cantidad de días solicitados |
| `aprobado` | Boolean | Si las vacaciones han sido aprobadas |
| `observaciones` | String | Notas adicionales |

### 5.8 Entidad: Auditoría (`auditoria`)

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String (UUID) | Identificador único del registro |
| `usuarioId` | String | ID del usuario que realizó la acción |
| `usuarioNombre` | String | Nombre completo del usuario |
| `accion` | String | Tipo de acción (LOGIN, LOGOUT, CREAR, ACTUALIZAR, ELIMINAR, etc.) |
| `detalle` | String | Descripción detallada de la acción |
| `ip` | String | Dirección IP desde donde se realizó la acción |
| `fecha` | ISO Date | Marca de tiempo exacta de la acción |

---

## 👥 Sistema de Roles y Permisos

### Jerarquía de Roles

El sistema implementa un modelo RBAC (Role-Based Access Control) con 4 niveles jerárquicos:

```
Jerarquía 1 — 👑 ADMINISTRADOR
    │
    │  Control total del sistema, gestión de usuarios,
    │  departamentos, horarios, reportes y auditoría.
    │
Jerarquía 2 — 👤 RECURSOS HUMANOS (RRHH)
    │
    │  Gestión de empleados, registro de faltas,
    │  vacaciones, generación de reportes.
    │
Jerarquía 3 — 👤 JEFE DE DEPARTAMENTO
    │
    │  Gestión de horarios de su departamento,
    │  registro de faltas de su personal.
    │  SOLO puede gestionar empleados de su departamento.
    │
Jerarquía 4 — 👤 EMPLEADO
    │
    │  Consulta de su propio horario.
    │  Visualización de su calendario personal.
    │  Sin permisos de escritura.
```

### Matriz de Permisos por Rol

| Funcionalidad | Admin | RRHH | Jefe Dpto. | Empleado |
|:---|---:|:---:|:---:|:---:|
| Iniciar sesión / Cerrar sesión | ✅ | ✅ | ✅ | ✅ |
| Ver su propio horario | ✅ | ✅ | ✅ | ✅ |
| Gestionar Usuarios del sistema | ✅ | ❌ | ❌ | ❌ |
| Gestionar Departamentos | ✅ | ❌ | ❌ | ❌ |
| Gestionar Empleados (CRUD) | ✅ | ✅ | ❌ | ❌ |
| Gestionar Turnos Definidos | ✅ | ❌ | ❌ | ❌ |
| **Crear/Editar/Eliminar Horarios** | ✅ | ❌ | ✅ (solo su dpto.) | ❌ |
| Ver todos los horarios | ✅ | ✅ | ✅ (solo su dpto.) | ❌ |
| Registrar Faltas | ✅ | ✅ | ✅ (solo su dpto.) | ❌ |
| Gestionar Vacaciones | ✅ | ✅ | ❌ | ❌ |
| Generar Reportes | ✅ | ✅ | ❌ | ❌ |
| Ver Auditoría | ✅ | ❌ | ❌ | ❌ |
| Ver Dashboard completo | ✅ | ✅ | Parcial | Mínimo |

### Sistema de Jerarquía

La jerarquía numérica (1-4) se utiliza para:
- Validar que un usuario no pueda modificar registros de usuarios de mayor jerarquía.
- Determinar qué datos puede visualizar cada rol.
- Controlar el acceso a funcionalidades administrativas críticas.
- Filtrar la información en los reportes y consultas.

---

## 🧩 Módulos y Funcionalidades

### Módulo 1: Autenticación y Sesión
- **Login** con correo electrónico y contraseña (hash bcrypt).
- **Logout** con destrucción de sesión.
- **Verificación de sesión activa** (JWT + Session dual).
- **Token JWT** con expiración de 24 horas.
- **Sesión persistente** con cookies seguras.

### Módulo 2: Panel Principal (Dashboard)
- Vista personalizada según el rol del usuario.
- Resumen de horarios del día actual.
- Accesos directos a las funcionalidades principales.
- Indicadores visuales del estado del sistema.

### Módulo 3: Gestión de Empleados
- **Alta** de nuevos empleados con todos sus datos.
- **Consulta** de empleados con filtros por departamento.
- **Edición** de datos personales y asignación departamental.
- **Baja lógica** (desactivación) de empleados.
- **Solo Administradores y RRHH** pueden gestionar empleados.

### Módulo 4: Gestión de Turnos
- **Definición** de tipos de turno (Mañana, Tarde, Noche, Guardia).
- Configuración de **horarios de inicio y fin** para cada turno.
- **Asignación de colores** para identificación visual.
- **Solo Administradores** pueden gestionar los tipos de turno.

### Módulo 5: Calendario de Horarios
- **Vista Diaria**: Muestra los horarios asignados para un día específico.
- **Vista Semanal**: Visualización de la semana completa con todos los turnos.
- **Vista Mensual**: Calendario mensual con la distribución del personal.
- **Asignación de horarios** a empleados en fechas específicas.
- **Edición y eliminación** de asignaciones existentes.
- **Filtrado por departamento**.
- **Restricción**: Solo Administradores y Jefes de Departamento pueden asignar horarios.

### Módulo 6: Control de Faltas
- **Registro** de faltas, tardanzas y permisos.
- **Clasificación** como justificada o no justificada.
- **Registro de motivo** detallado.
- **Consulta histórica** de faltas por empleado.
- Accesible para Administradores, RRHH y Jefes de Departamento.

### Módulo 7: Gestión de Vacaciones
- **Solicitud** de período vacacional (fecha inicio y fin).
- **Cálculo automático** de días solicitados.
- **Aprobación** de solicitudes.
- **Consulta** de historial vacacional por empleado.
- **Solo Administradores y RRHH** pueden gestionar vacaciones.

### Módulo 8: Notificaciones Médicas
- **Registro** de ausencias por razones médicas.
- **Seguimiento** de períodos de reposo médico.
- **Asociación** al empleado correspondiente.

### Módulo 9: Generación de Reportes
- **Reporte de Horarios**: Consolidado de horarios por período.
- **Reporte de Faltas**: Estadísticas de ausentismo.
- **Reporte de Vacaciones**: Períodos vacacionales del personal.
- **Exportación** de datos para análisis.
- **Disponible exclusivamente** para Administradores y RRHH.

### Módulo 10: Sistema de Auditoría
- **Registro automático** de todas las acciones del sistema.
- **Captura de IP** del usuario que realiza cada acción.
- **Almacenamiento** de marca de tiempo precisa.
- **Consulta del historial** completo de actividades.
- **Filtrado** por usuario, acción o fecha.
- **Solo Administradores** pueden acceder al registro de auditoría.

### Módulo 11: Gestión de Departamentos
- **Creación** de nuevos departamentos.
- **Asignación** de jefe de departamento.
- **Listado** de todos los departamentos.
- **Solo Administradores** pueden gestionar departamentos.

### Módulo 12: Administración de Usuarios del Sistema
- **CRUD completo** de usuarios del sistema.
- **Asignación de roles** y jerarquías.
- **Activación/desactivación** de cuentas.
- **Solo Administradores** tienen acceso.

---

## 🔌 API REST — Endpoints

El sistema expone una API RESTful completa. Todos los endpoints (excepto login) requieren autenticación.

### Autenticación

| Método | Endpoint | Descripción | Acceso |
|--------|----------|-------------|--------|
| `POST` | `/api/login` | Iniciar sesión | Público |
| `POST` | `/api/logout` | Cerrar sesión | Autenticado |
| `GET` | `/api/usuario-actual` | Obtener datos del usuario logueado | Autenticado |

### Departamentos

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/departamentos` | Listar todos los departamentos | Autenticado |
| `POST` | `/api/departamentos` | Crear un nuevo departamento | Administrador |

### Empleados

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/empleados` | Listar todos los empleados | Autenticado |
| `GET` | `/api/empleados/:id` | Obtener un empleado por ID | Autenticado |
| `POST` | `/api/empleados` | Crear un nuevo empleado | Admin, RRHH |
| `PUT` | `/api/empleados/:id` | Actualizar un empleado | Admin, RRHH |
| `DELETE` | `/api/empleados/:id` | Eliminar un empleado | Administrador |

### Turnos

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/turnos` | Listar todos los turnos | Autenticado |
| `GET` | `/api/turnos/:id` | Obtener un turno por ID | Autenticado |
| `POST` | `/api/turnos` | Crear un nuevo tipo de turno | Administrador |
| `PUT` | `/api/turnos/:id` | Actualizar un turno | Administrador |
| `DELETE` | `/api/turnos/:id` | Eliminar un turno | Administrador |

### Horarios (Calendario)

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/horarios` | Listar horarios (con filtros) | Autenticado |
| `POST` | `/api/horarios` | Asignar horario a empleado | Admin, Jefe Dpto. |
| `PUT` | `/api/horarios/:id` | Actualizar un horario | Admin, Jefe Dpto. |
| `DELETE` | `/api/horarios/:id` | Eliminar un horario | Admin, Jefe Dpto. |

### Faltas

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/faltas` | Listar todas las faltas | Autenticado |
| `POST` | `/api/faltas` | Registrar una falta | Admin, RRHH, Jefe Dpto. |

### Vacaciones

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/vacaciones` | Listar vacaciones | Autenticado |
| `POST` | `/api/vacaciones` | Crear registro vacacional | Admin, RRHH |

### Usuarios del Sistema

| Método | Endpoint | Descripción | Rol Requerido |
|--------|----------|-------------|---------------|
| `GET` | `/api/usuarios` | Listar usuarios del sistema | Administrador |
| `GET` | `/api/usuarios/:id` | Obtener usuario por ID | Administrador |
| `POST` | `/api/usuarios` | Crear nuevo usuario | Administrador |
| `PUT` | `/api/usuarios/:id` | Actualizar usuario | Administrador |
| `DELETE` | `/api/usuarios/:id` | Eliminar usuario | Administrador |

---

## 🔒 Sistema de Seguridad

### 1. Autenticación Dual (JWT + Sesión)

El sistema implementa un mecanismo de autenticación híbrido que combina:

- **JWT (JSON Web Token)**: Utilizado principalmente para autenticación vía API, con expiración de 24 horas. El token incluye en su payload: `id`, `nombre`, `email`, `rol`, `jerarquía` y `departamentoId`.
- **Express-Session**: Sesiones del lado del servidor con almacenamiento en memoria, con cookies configuradas con `httpOnly`, `sameSite: lax` y `maxAge: 24h`.

El middleware `requireAuth` primero intenta validar un token JWT del header `Authorization: Bearer <token>`. Si no encuentra token, verifica la sesión HTTP como fallback, asegurando compatibilidad con ambos métodos.

### 2. Hash de Contraseñas (bcrypt)

- Las contraseñas se almacenan **exclusivamente** como hash bcrypt con 12 rondas de sal (`SALT_ROUNDS = 12`).
- Nunca se almacenan contraseñas en texto plano.
- La verificación se realiza mediante `bcrypt.compare()`.
- El método `toPublicJSON()` del modelo Usuario excluye explícitamente el campo `password` al devolver datos al frontend.

### 3. Control de Acceso por Roles (RBAC)

El middleware `requireRole(...roles)` verifica que el usuario autenticado posea uno de los roles especificados. Se utiliza como una capa adicional después de `requireAuth`:

```javascript
app.post('/api/empleados', 
    requireAuth, 
    requireRole('administrador', 'rrhh'), 
    empleadoController.crear
);
```

### 4. Middleware de Seguridad Avanzada (`security.js`)

El middleware `verificarPermisos` combina autenticación y autorización en un solo paso, y `verificarDepartamentoEmpleado` asegura que un Jefe de Departamento solo pueda gestionar empleados de su propio departamento.

### 5. Protección de Rutas

- Todas las rutas de la API (excepto `/api/login`) requieren autenticación.
- Las rutas sensibles tienen verificación adicional de roles.
- El servidor Express configura `trust proxy` para entornos con proxy inverso (como Render).

### 6. Variables de Entorno

- `PORT`: Puerto del servidor (default: 3000).
- `SESSION_SECRET`: Secreto para firmar cookies de sesión.
- `NODE_ENV`: Entorno de ejecución (producción/desarrollo).

---

## 📋 Sistema de Auditoría

### Propósito
El sistema de auditoría tiene como objetivo mantener un registro inmutable y detallado de todas las acciones realizadas en el sistema, proporcionando trazabilidad completa para fines de control interno, seguridad y cumplimiento normativo.

### Datos Capturados por Cada Acción

| Campo | Descripción | Ejemplo |
|-------|-------------|---------|
| `id` | Identificador único (UUID v4) | `aud-001-abc123` |
| `usuarioId` | ID del usuario que ejecutó la acción | `user-1712345678901` |
| `usuarioNombre` | Nombre completo del usuario | `Juan Pérez` |
| `accion` | Tipo de acción realizada | `LOGIN`, `CREAR_EMPLEADO`, `ELIMINAR_HORARIO` |
| `detalle` | Descripción textual de la acción | `Usuario Juan Pérez inició sesión` |
| `ip` | Dirección IP del cliente | `192.168.1.100` o `::1` (localhost) |
| `fecha` | Marca de tiempo ISO 8601 | `2026-05-30T22:59:54.123Z` |

### Acciones Auditadas

- **LOGIN**: Inicio de sesión exitoso.
- **INTENTO_LOGIN_FALLIDO**: Intento de inicio de sesión con credenciales incorrectas.
- **LOGOUT**: Cierre de sesión.
- **CREAR_EMPLEADO**: Alta de un nuevo empleado.
- **ACTUALIZAR_EMPLEADO**: Modificación de datos de un empleado.
- **ELIMINAR_EMPLEADO**: Eliminación de un empleado.
- **CREAR_HORARIO**: Asignación de un turno a un empleado.
- **ACTUALIZAR_HORARIO**: Modificación de una asignación.
- **ELIMINAR_HORARIO**: Eliminación de una asignación.
- **CREAR_DEPARTAMENTO**: Creación de un nuevo departamento.
- **CREAR_FALTA**: Registro de una falta.
- **CREAR_VACACIONES**: Registro de vacaciones.
- Y cualquier otra acción definida en los controladores.

### Función de Registro

```javascript
function registrarAuditoria(req, accion, detalle) {
    const entrada = {
        id: uuidv4(),
        usuarioId: req.session.usuarioId || 'sistema',
        usuarioNombre: req.session.usuarioNombre || 'Sistema',
        accion: accion,
        detalle: detalle,
        ip: getClientIP(req),
        fecha: new Date().toISOString()
    };
    database.auditoria.push(entrada);
    db.writeDatabase(database);
}
```

### Captura de Dirección IP

La función `getClientIP()` intenta obtener la IP real del cliente considerando proxies:

```javascript
function getClientIP(req) {
    return req.headers['x-forwarded-for'] 
        || req.connection.remoteAddress 
        || req.socket.remoteAddress 
        || req.ip;
}
```

---

## 🖥️ Frontend — Interfaz de Usuario

### Tecnologías
- **HTML5**: Estructura semántica de la aplicación.
- **CSS3**: Estilos modernos con diseño responsivo (Inter font, Bootstrap Icons).
- **JavaScript Vanilla**: Lógica del cliente, manipulación del DOM y llamadas AJAX.
- **Bootstrap Icons**: Librería de iconos vectoriales.
- **Google Fonts (Inter)**: Tipografía moderna y legible.

### Características de la Interfaz

#### Pantalla de Login
- Diseño de dos paneles: branding institucional a la izquierda, formulario a la derecha.
- Panel izquierdo con logo institucional, nombre de la fundación y lista de funcionalidades del sistema.
- Panel derecho con formulario de inicio de sesión, campo de email y contraseña, y botón de acceso.
- Diseño responsivo que se adapta a dispositivos móviles.

#### Dashboard Principal
- Interfaz tipo SPA (Single Page Application) que carga diferentes vistas sin recargar la página.
- Barra de navegación superior con información del usuario logueado y botón de cierre de sesión.
- Menú lateral o superior con opciones según el rol del usuario.
- Secciones principales:
  - **Inicio**: Resumen y accesos rápidos.
  - **Empleados**: Tabla de empleados con opciones de CRUD.
  - **Turnos**: Gestión de tipos de turno.
  - **Horarios**: Calendario para asignación de horarios.
  - **Faltas**: Registro y consulta de faltas.
  - **Vacaciones**: Gestión de períodos vacacionales.
  - **Reportes**: Generación de reportes (Admin y RRHH).
  - **Auditoría**: Visualización del registro de auditoría (solo Admin).
  - **Usuarios**: Administración de usuarios del sistema (solo Admin).
  - **Departamentos**: Gestión de departamentos (solo Admin).

#### Calendario Interactivo
- Visualización de horarios en formato de calendario mensual.
- Codificación por colores para diferentes turnos.
- Navegación entre meses (anterior/siguiente).
- Vista de detalle al hacer clic en un día específico.
- Filtros por departamento y empleado.

#### Diseño Responsivo
- Adaptación a diferentes tamaños de pantalla (escritorio, tablet, móvil).
- Menú colapsable en dispositivos pequeños.
- Tablas con scroll horizontal en pantallas estrechas.
- Tipografía y espaciado adaptables.

---

## 🔐 Flujo de Autenticación

```
USUARIO                  SERVIDOR                       BASE DE DATOS
   │                        │                                │
   │── POST /api/login ────►│                                │
   │   {email, password}    │── Usuario.findByCorreo() ────►│
   │                        │◄── usuario data ──────────────│
   │                        │                                │
   │                        │── bcrypt.compare() ───────────►│
   │                        │   (verificar hash)             │
   │                        │                                │
   │                        │── Generar Token JWT ──────────►│
   │                        │   (payload: id, rol, jerarquía)│
   │                        │                                │
   │                        │── Crear sesión HTTP ──────────►│
   │                        │                                │
   │◄── 200 OK ─────────────│                                │
   │   {token, usuario}     │                                │
   │                        │                                │
   │── GET /api/empleados ──►│                                │
   │   Authorization:       │── requireAuth ────────────────►│
   │   Bearer <token>       │   (validar JWT o sesión)       │
   │                        │                                │
   │                        │── requireRole ────────────────►│
   │                        │   (verificar permisos)         │
   │                        │                                │
   │◄── 200 OK ─────────────│                                │
   │   {empleados[]}        │                                │
```

---

## 🚀 Guía de Instalación y Ejecución

### Requisitos del Sistema

- **Node.js**: v18.x o superior (recomendado v20.x LTS).
- **npm**: v9.x o superior (incluido con Node.js).
- **Sistema Operativo**: Windows 10+, Linux (Ubuntu 20.04+), macOS 12+.
- **Navegador**: Chrome 90+, Firefox 90+, Edge 90+, Safari 15+.

### Instalación Paso a Paso

#### 1. Clonar el Repositorio

```bash
git clone https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git
cd S.Control-Asistencia-Pasantias-2026-1-prueba
```

#### 2. Instalar Dependencias

```bash
npm install
```

Este comando instalará todas las dependencias listadas en `package.json`:

| Dependencia | Versión | Propósito |
|-------------|---------|-----------|
| `express` | ^4.18.2 | Framework web para Node.js |
| `bcrypt` | ^6.0.0 | Hash y verificación de contraseñas |
| `body-parser` | ^1.20.2 | Parseo de cuerpos de peticiones HTTP |
| `dotenv` | ^17.4.2 | Carga de variables de entorno |
| `express-session` | ^1.17.3 | Manejo de sesiones HTTP |
| `jsonwebtoken` | ^9.0.3 | Generación y verificación de tokens JWT |
| `uuid` | ^9.0.0 | Generación de identificadores únicos |
| `better-sqlite3` | ^12.9.0 | Base de datos SQLite (opcional) |
| `sqlite3` | ^6.0.1 | Driver SQLite alternativo |

#### 3. Configurar Variables de Entorno

Crear un archivo `.env` en la raíz del proyecto (ya incluido con valores por defecto):

```env
PORT=3000
SESSION_SECRET=sibci-guarico-secret-key-2026
NODE_ENV=development
```

#### 4. Iniciar el Servidor

```bash
npm start
# o
node server.js
```

El servidor se iniciará en `http://localhost:3000` y mostrará:

```
========================================
  SISTEMA SIBCI GUARICO - MVC
  Servidor corriendo en http://localhost:3000
========================================
✅ SEGURIDAD ACTIVADA:
   - Verificación de token en rutas sensibles
   - Validación de roles y permisos
   - Control de departamentos para jefes
========================================
Credenciales de acceso:
  Admin: admin@fundacion.com / admin123
  RRHH: rrhh@fundacion.com / rrhh123
========================================
```

#### 5. Acceder al Sistema

Abrir el navegador en: [http://localhost:3000](http://localhost:3000)

### Métodos Alternativos de Inicio

El proyecto incluye varios scripts de inicio alternativos:

| Archivo | Comando | Descripción |
|---------|---------|-------------|
| `iniciar.bat` | Doble clic | Script para Windows, abre el navegador automáticamente |
| `iniciar.cmd` | Doble clic | Script CMD alternativo para Windows |
| `iniciar.py` | `python iniciar.py` | Script Python multiplataforma |
| `iniciar.js` | `node iniciar.js` | Script Node.js que abre el navegador |

---

## ☁️ Guía de Despliegue

### Despliegue en Render (Plataforma Cloud)

1. Crear una cuenta en [render.com](https://render.com).
2. Conectar el repositorio de GitHub.
3. Crear un nuevo **Web Service**.
4. Configurar:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment Variables**: `NODE_ENV=production`
5. Render asignará automáticamente un puerto y dominio público.

### Despliegue en Servidor Linux (VPS)

```bash
# Instalar Node.js 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clonar repositorio
git clone https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git
cd S.Control-Asistencia-Pasantias-2026-1-prueba

# Instalar dependencias
npm install

# Iniciar con PM2 (gestor de procesos)
npm install -g pm2
pm2 start server.js --name sibci-horarios
pm2 save
pm2 startup
```

---

## 📁 Estructura del Proyecto

```
sistema-horarios-sibci/
│
├── 📄 server.js                  # ✅ Servidor principal (MVC completo)
├── 📄 app.js                     # 🔄 Servidor legacy (versión anterior)
│
├── 📁 config/
│   ├── 📄 database.js            # Módulo de lectura/escritura JSON
│   └── 📄 database.sqlite.js     # Configuración SQLite (alternativa)
│
├── 📁 controllers/
│   ├── 📄 authController.js       # Autenticación (login/logout/auditoría)
│   ├── 📄 empleadoController.js   # CRUD de empleados
│   ├── 📄 horarioController.js    # Asignación de horarios (calendario)
│   ├── 📄 departamentoController.js # Gestión de departamentos
│   ├── 📄 turnoController.js      # Tipos de turno
│   ├── 📄 usuarioController.js    # Usuarios del sistema (admin)
│   ├── 📄 faltaController.js      # Registro de faltas
│   └── 📄 vacacionesController.js # Gestión de vacaciones
│
├── 📁 models/
│   ├── 📄 Usuario.js              # Modelo de usuario con bcrypt
│   ├── 📄 TurnoDefinido.js        # Modelo de turno
│   ├── 📄 CalendarioHorario.js    # Modelo de horario-asignación
│   └── 📄 Rol.js                  # Definición de roles
│
├── 📁 middlewares/
│   ├── 📄 auth.js                 # requireAuth + requireRole (JWT+Session)
│   └── 📄 security.js             # verificarPermisos + verificarDepartamentoEmpleado
│
├── 📁 public/
│   ├── 📄 index.html              # Frontend SPA (login + dashboard)
│   ├── 📄 styles.css              # Estilos CSS completos
│   └── 📄 app.js                  # Lógica del frontend (AJAX, DOM)
│
├── 📁 data/
│   └── 📄 database.json           # Base de datos en archivo JSON
│
├── 📄 package.json                # Configuración del proyecto y dependencias
├── 📄 .env                        # Variables de entorno
├── 📄 .env.example                # Ejemplo de variables de entorno
├── 📄 .gitignore                  # Archivos ignorados por Git
│
├── 📄 README.md                   # Documentación resumida
├── 📄 README_DETALLADO.md         # Esta documentación
├── 📄 INSTRUCCIONES.md            # Instrucciones rápidas
├── 📄 Objetivos.md                # Objetivos del proyecto
│
├── 📄 migrar_usuarios.js          # Script de migración de usuarios
│
├── 📄 iniciar.bat                 # Script de inicio para Windows
├── 📄 iniciar.cmd                 # Script CMD alternativo
├── 📄 iniciar.py                  # Script Python multiplataforma
├── 📄 iniciar.js                  # Script Node.js con auto-apertura
│
└── 🌄 1758818616084-20250925_122353.webp  # Logo institucional
```

---

## 🔑 Credenciales de Acceso por Defecto

El sistema incluye usuarios predefinidos para pruebas y desarrollo:

| Rol | Jerarquía | Correo Electrónico | Contraseña |
|:---|:---:|:---|:---|
| 👑 **Administrador** | 1 | `admin@fundacion.com` | `admin123` |
| 👤 **Recursos Humanos** | 2 | `rrhh@fundacion.com` | `rrhh123` |
| 👤 **Jefe de Departamento** | 3 | `jefe@fundacion.com` | `jefe123` |
| 👤 **Empleado** | 4 | `empleado@fundacion.com` | `empleado123` |

> ⚠️ **IMPORTANTE**: Cambiar estas credenciales en producción. Las contraseñas por defecto son solo para fines de desarrollo y pruebas.

---

## 🛠️ Mantenimiento y Buenas Prácticas

### Seguridad

1. **Nunca modificar directamente** el archivo `data/database.json`. Siempre usar las APIs del sistema.
2. Las contraseñas se almacenan hasheadas con **bcrypt (12 rondas de sal)**. No existe forma de recuperar la contraseña original.
3. Todas las acciones importantes quedan registradas en el **módulo de auditoría**.
4. Los Jefes de Departamento **solo pueden gestionar** empleados de su propio departamento (validación en middleware `verificarDepartamentoEmpleado`).
5. En producción, configurar `NODE_ENV=production` y usar un `SESSION_SECRET` seguro.
6. Mantener actualizadas las dependencias con `npm audit fix`.

### Base de Datos

1. Realizar **copias de seguridad periódicas** del archivo `data/database.json`.
2. No editar manualmente el archivo JSON mientras el servidor está en ejecución.
3. El archivo `database.json` se puede migrar a SQLite usando la configuración alternativa en `config/database.sqlite.js`.

### Rendimiento

1. El archivo JSON se carga completamente en memoria en cada operación de lectura/escritura. Para grandes volúmenes de datos, considerar migrar a SQLite.
2. La sesión se almacena en memoria por defecto. En producción con múltiples instancias, usar un almacén de sesiones externo (Redis, base de datos).

---

## ❗ Solución de Problemas Comunes

### Error: `EADDRINUSE :::3000`

El puerto 3000 ya está en uso. Soluciones:
```bash
# Opción 1: Cambiar el puerto en .env
PORT=3001

# Opción 2: Detener el proceso en el puerto 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
# Linux/Mac:
lsof -i :3000
kill -9 <PID>
```

### Error: `Cannot find module 'bcrypt'`

Las dependencias no están instaladas correctamente:
```bash
npm install
```

### Error: `Token inválido o expirado`

El token JWT ha expirado (vigencia: 24 horas). El usuario debe iniciar sesión nuevamente.

### Error: `No autenticado, se requiere token de acceso`

La sesión ha expirado o no hay token válido. Redirigir al login.

### Error: `Usuario desactivado`

La cuenta del usuario ha sido desactivada por un administrador. Contactar al administrador del sistema.

### El servidor no responde después de iniciar

Verificar:
1. Que Node.js esté correctamente instalado: `node --version`
2. Que no haya firewalls bloqueando el puerto.
3. Los logs de la consola para mensajes de error específicos.

---

## 🤝 Contribución y Desarrollo

### Configuración del Entorno de Desarrollo

```bash
# Clonar el repositorio
git clone https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git
cd S.Control-Asistencia-Pasantias-2026-1-prueba

# Instalar dependencias
npm install

# Iniciar en modo desarrollo
node server.js
```

### Flujo de Trabajo Recomendado

1. **Ramas**: Trabajar en ramas separadas para cada funcionalidad.
2. **Commits**: Usar mensajes descriptivos (ej: "feat: agregar módulo de vacaciones").
3. **Pruebas**: Verificar manualmente que las rutas y permisos funcionan correctamente.
4. **Documentación**: Mantener actualizada la documentación con cada cambio.

### Áreas de Mejora Potenciales

- [ ] Migrar completamente a SQLite o PostgreSQL como base de datos principal.
- [ ] Implementar pruebas unitarias y de integración (Jest, Mocha).
- [ ] Agregar interfaz de usuario responsive mejorada con framework (React, Vue).
- [ ] Implementar notificaciones en tiempo real con WebSockets.
- [ ] Agregar exportación de reportes a PDF/Excel.
- [ ] Implementar recuperación de contraseña por correo electrónico.
- [ ] Agregar logs estructurados (Winston, Morgan).
- [ ] Implementar límites de tasa (rate limiting) en la API.
- [ ] Agregar almacén de sesiones Redis para escalabilidad horizontal.
- [ ] Implementar pruebas E2E con Cypress o Playwright.

---

## 📜 Licencia y Contacto

### Licencia
Este proyecto está licenciado bajo **MIT License**. Ver archivo `LICENSE` para más detalles.

### Autor
**Fundación SIBCI GUARICO** — Sistema Integral de Bibliotecas, Centros de Información y Conocimiento del estado Guárico.

### Repositorio Oficial
[https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git](https://github.com/rubenrizquez10/S.Control-Asistencia-Pasantias-2026-1-prueba.git)

### Soporte Técnico
Para reportar errores o solicitar asistencia:
1. Revisar la sección de [Solución de Problemas Comunes](#-solución-de-problemas-comunes).
2. Verificar los logs de la consola del servidor.
3. Reportar el problema en el repositorio oficial de GitHub.

---

<div align="center">

**Fundación SIBCI GUARICO** — *Tecnología al servicio de la gestión del conocimiento*

*Documentación generada el 30 de mayo de 2026 — Versión 1.0.0*

</div>