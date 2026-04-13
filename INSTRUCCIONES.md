# 📋 INSTRUCCIONES SISTEMA SIBCI GUARICO

## 🚀 INICIAR EL SISTEMA

### ✅ Método Recomendado:
```bash
npm start
```

✅ **Ya está implementado y funcionando**

El comando `npm start`:
- Inicia el servidor automáticamente
- Carga todas las configuraciones
- Muestra mensajes de estado
- Abre el navegador automáticamente

---

## 📌 CREDENCIALES DE ACCESO

| Rol                     | Usuario                  | Contraseña |
|-------------------------|--------------------------|------------|
| 🔴 Administrador        | admin@fundacion.com      | admin123   |
| 🟠 Recursos Humanos     | rrhh@fundacion.com       | rrhh123    |
| 🟡 Jefe Departamento    | jefe@fundacion.com       | jefe123    |
| 🟢 Empleado             | empleado@fundacion.com   | empleado123|

---

## 📂 TABLAS IMPLEMENTADAS EN EL SISTEMA

### ✅ **Usuarios**
| Campo               | Descripción                      |
|---------------------|----------------------------------|
| `ID`                | Identificador único              |
| `nombre`            | Nombre del usuario               |
| `apellido`          | Apellido del usuario             |
| `cédula`            | Número de identificación         |
| `correo`            | Correo electrónico               |
| `contraseña`        | HASH bcrypt (nunca texto plano)  |
| `cargo`             | Cargo en la fundación            |

---

### ✅ **Turnos Definidos**
| Campo               | Descripción                      |
|---------------------|----------------------------------|
| `nombre`            | Mañana, Tarde, Noche, Guardia    |
| `horaInicio`        | Hora de inicio HH:MM             |
| `horaFin`           | Hora de fin HH:MM                |

---

### ✅ **Calendario Horarios**
| Campo               | Descripción                      |
|---------------------|----------------------------------|
| `ID_Usuario`        | Usuario asignado                 |
| `ID_Turno`          | Turno asignado                   |
| `Fecha`             | Fecha del horario                |
| `Observaciones`     | Notas adicionales                |

---

### ✅ **Roles y Permisos**
| Nivel | Rol                     |
|-------|-------------------------|
| 1     | Administrador           |
| 2     | Recursos Humanos        |
| 3     | Jefe de Departamento    |
| 4     | Empleado                |

---

## 📋 FUNCIONALIDADES ACTIVAS

✅ Control de horarios por día, semana y mes
✅ Registro de faltas y tardanzas
✅ Gestión de vacaciones y licencias médicas
✅ Calendario visual interactivo
✅ Reportes administrativos (Admin y RRHH)
✅ Auditoría completa de todas las acciones
✅ Registro automático de IP de cada usuario
✅ Control de accesos por rol

---

## ⚠️ NOTAS IMPORTANTES

1. **Nunca modificar directamente la base de datos**
2. Las contraseñas se almacenan hasheadas con `bcrypt`
3. Todas las acciones quedan registradas en auditoría
4. Jefes de Departamento solo pueden gestionar su personal
5. Para detener el servidor presiona `Ctrl + C`

---

## 📞 Soporte
En caso de errores revisa la consola del servidor y reporta los detalles.