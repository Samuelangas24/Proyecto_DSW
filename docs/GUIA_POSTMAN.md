# 🧪 Guía de Pruebas con Postman

Esta guía te ayudará a probar todos los endpoints del sistema usando Postman o curl.

---

## 📥 Importar en Postman

### Opción 1: Copiar la Colección (Recomendado)

1. Abre Postman
2. Clic en **Import**
3. Selecciona **Raw text**
4. Copia y pega el contenido JSON debajo
5. Clic en **Import**

### Opción 2: Crear Manualmente

Sigue los ejemplos que se muestran a continuación.

---

## 🔑 Configuración Inicial

### 1. Base URL
En Postman, crea una variable global:
- **Variable:** `baseUrl`
- **Value:** `http://localhost:3001`

### 2. Token de Autenticación
Después de hacer login exitoso, guardarás un token en:
- **Variable:** `authToken`
- Este token se usará en todos los requests posteriores

---

## 📋 Pruebas Paso a Paso

### PASO 1: Registrar un Usuario Administrador

**Método:** POST
**URL:** `http://localhost:3001/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "testadmin@dsw.edu",
  "password": "admin123",
  "role": "administrador"
}
```

**Respuesta esperada (201):**
```json
{
  "ok": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "email": "testadmin@dsw.edu",
    "role": "administrador"
  }
}
```

✅ **Test:** Verificar que `ok` sea `true` y que `role` sea `administrador`

---

### PASO 2: Iniciar Sesión

**Método:** POST
**URL:** `http://localhost:3001/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "testadmin@dsw.edu",
  "password": "admin123"
}
```

**Respuesta esperada (200):**
```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjUwN2YxZjc3YmNmODZjZDc5OTQzOTAxMSIsImVtYWlsIjoidGVzdGFkbWluQGRzdy5lZHUiLCJyb2xlIjoiYWRtaW5pc3RyYWRvciIsImlhdCI6MTcxNTQyNDAwMH0..."
  }
}
```

**⚠️ IMPORTANTE:** Copia el token (`eyJhbGc...`) y guárdalo. Lo necesitarás para los próximos requests.

✅ **Test:** Verificar que `ok` sea `true` y que exista un `token`

---

### PASO 3: Crear un Departamento

**Método:** POST
**URL:** `http://localhost:3001/departamentos`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body (JSON):**
```json
{
  "nombre": "Vicerrectoría Académica",
  "responsable": "Dr. Juan García"
}
```

**Respuesta esperada (201):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "nombre": "Vicerrectoría Académica",
    "responsable": "Dr. Juan García",
    "createdAt": "2026-05-11T14:30:00Z"
  }
}
```

✅ **Test:** Verificar que se devuelva `_id` y que `nombre` coincida

---

### PASO 4: Registrar un Documento

**Método:** POST
**URL:** `http://localhost:3001/registro`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body (JSON):**
```json
{
  "remitente": "Rectoría - Dr. Carlos López",
  "asunto": "Solicitud de autorización para evento académico",
  "descripcion": "Se requiere autorización para realizar una conferencia internacional sobre innovación tecnológica.",
  "departamento": "Rectoría",
  "estado": "Recibido"
}
```

**Respuesta esperada (201):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "folio": "DOC-2026-001",
    "remitente": "Rectoría - Dr. Carlos López",
    "asunto": "Solicitud de autorización para evento académico",
    "estado": "Recibido",
    "createdAt": "2026-05-11T14:35:00Z"
  }
}
```

**⚠️ IMPORTANTE:** Nota el `folio` (`DOC-2026-001`) y el `_id`. Los necesitarás para turnar el documento.

✅ **Test:** Verificar que:
- `ok` sea `true`
- `folio` tenga formato `DOC-YYYY-NNN`
- `estado` sea `Recibido`

---

### PASO 5: Consultar Documento por Folio

**Método:** GET
**URL:** `http://localhost:3001/registro/DOC-2026-001`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body:** (vacío)

**Respuesta esperada (200):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "folio": "DOC-2026-001",
    "remitente": "Rectoría - Dr. Carlos López",
    "asunto": "Solicitud de autorización para evento académico",
    "estado": "Recibido"
  }
}
```

✅ **Test:** Verificar que el documento retornado corresponda al folio consultado

---

### PASO 6: Obtener Lista de Departamentos

**Método:** GET
**URL:** `http://localhost:3001/departamentos`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body:** (vacío)

**Respuesta esperada (200):**
```json
{
  "ok": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "nombre": "Vicerrectoría Académica",
      "responsable": "Dr. Juan García"
    },
    /* más departamentos */
  ]
}
```

✅ **Test:** Verificar que se devuelva un array de departamentos

---

### PASO 7: Turnar Documento

**Método:** POST
**URL:** `http://localhost:3001/turnos`

**Headers:**
```
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body (JSON):**
```json
{
  "documentoId": "507f1f77bcf86cd799439013",
  "estadoNuevo": "Turnado",
  "departamentoDestino": "507f1f77bcf86cd799439012",
  "observaciones": "Favor de dar respuesta en 3 días hábiles"
}
```

**Respuesta esperada (201):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "documentoId": "507f1f77bcf86cd799439013",
    "estadoNuevo": "Turnado",
    "departamentoDestino": {
      "_id": "507f1f77bcf86cd799439012",
      "nombre": "Vicerrectoría Académica"
    },
    "observaciones": "Favor de dar respuesta en 3 días hábiles",
    "usuario": {
      "email": "testadmin@dsw.edu"
    },
    "createdAt": "2026-05-11T14:40:00Z"
  }
}
```

✅ **Test:** Verificar que:
- `ok` sea `true`
- `estadoNuevo` sea `Turnado`
- Se incluya la información del departamento destino

---

### PASO 8: Obtener Historial de Turnos

**Método:** GET
**URL:** `http://localhost:3001/turnos/507f1f77bcf86cd799439013`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body:** (vacío)

**Respuesta esperada (200):**
```json
{
  "ok": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "documentoId": "507f1f77bcf86cd799439013",
      "estadoNuevo": "Turnado",
      "departamentoDestino": {
        "nombre": "Vicerrectoría Académica"
      },
      "observaciones": "Favor de dar respuesta en 3 días hábiles",
      "usuario": {
        "email": "testadmin@dsw.edu"
      },
      "createdAt": "2026-05-11T14:40:00Z"
    }
  ]
}
```

✅ **Test:** Verificar que se devuelva el historial completo de movimientos

---

### PASO 9: Obtener Bandeja (Todos los Documentos)

**Método:** GET
**URL:** `http://localhost:3001/bandeja`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body:** (vacío)

**Respuesta esperada (200):**
```json
{
  "ok": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "folio": "DOC-2026-001",
      "remitente": "Rectoría - Dr. Carlos López",
      "asunto": "Solicitud de autorización para evento académico",
      "estado": "Turnado",
      "createdAt": "2026-05-11T14:35:00Z"
    }
  ]
}
```

✅ **Test:** Verificar que se devuelva un array de documentos

---

### PASO 10: Generar Reporte

**Método:** GET
**URL:** `http://localhost:3001/reportes`

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Body:** (vacío)

**Respuesta esperada (200):**
```json
{
  "ok": true,
  "data": {
    "total": 1,
    "byEstado": {
      "Turnado": 1
    },
    "byRemitente": {
      "Rectoría - Dr. Carlos López": 1
    }
  }
}
```

✅ **Test:** Verificar que:
- `total` sea mayor que 0
- `byEstado` incluya los estados de los documentos
- `byRemitente` muestre los remitentes registrados

---

## 🚨 Casos de Error

### Error: Token Inválido

**Respuesta (401):**
```json
{
  "ok": false,
  "error": "Inicia sesión para continuar"
}
```

**Solución:** Asegúrate de incluir el token en el header `Authorization`

---

### Error: Sin Permisos

**Respuesta (403):**
```json
{
  "ok": false,
  "error": "No tienes permisos suficientes (Requiere rol: administrador)"
}
```

**Solución:** Usa una cuenta con el rol adecuado para la acción

---

### Error: Documento No Encontrado

**Respuesta (400):**
```json
{
  "ok": false,
  "error": "Documento no encontrado"
}
```

**Solución:** Verifica que el folio o ID exista en la base de datos

---

## 📊 Resumen de Pruebas

| # | Endpoint | Método | Rol Requerido | Estado |
|---|----------|--------|---------------|--------|
| 1 | /auth/register | POST | Público | ✅ |
| 2 | /auth/login | POST | Público | ✅ |
| 3 | /departamentos | POST | Administrador | ✅ |
| 4 | /registro | POST | Officialia/Admin | ✅ |
| 5 | /registro/:folio | GET | Autenticado | ✅ |
| 6 | /departamentos | GET | Autenticado | ✅ |
| 7 | /turnos | POST | Autenticado | ✅ |
| 8 | /turnos/:id | GET | Autenticado | ✅ |
| 9 | /bandeja | GET | Autenticado | ✅ |
| 10 | /reportes | GET | Autenticado | ✅ |

---

## 💡 Consejos para Postman

1. **Organiza en Carpetas:** Agrupa requests por servicio
2. **Usa Variables:** Define `baseUrl`, `token`, etc.
3. **Tests Automáticos:** Escribe tests para validar respuestas
4. **Genera Documentación:** Postman puede generar docs automáticamente
5. **Exporta la Colección:** Guarda para compartir con el equipo

