# 📡 Documentación de Endpoints API REST

## Base URL
```
http://localhost:3001
```

---

## 🔐 Autenticación

### 1. Registrar Usuario
**POST** `/auth/register`

Crea un nuevo usuario en el sistema con un rol específico.

**Parámetros:**
```json
{
  "email": "usuario@dsw.edu",
  "password": "contraseña123",
  "role": "officialia"  // valores: 'usuario', 'officialia', 'administrador'
}
```

**Respuesta (201):**
```json
{
  "ok": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "email": "usuario@dsw.edu",
    "role": "officialia"
  }
}
```

**Errores:**
- 400: Email o contraseña faltantes
- 400: Usuario ya existe
- 500: Error del servidor

---

### 2. Iniciar Sesión
**POST** `/auth/login`

Autentica un usuario y devuelve un JWT token.

**Parámetros:**
```json
{
  "email": "usuario@dsw.edu",
  "password": "contraseña123"
}
```

**Respuesta (200):**
```json
{
  "ok": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Headers para requests posteriores:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📄 Servicio de Documentos

### 3. Registrar Documento
**POST** `/registro`

Crea un nuevo documento y genera un folio único automáticamente.

**Autenticación:** ✅ Requerida (roles: `officialia`, `administrador`)

**Parámetros:**
```json
{
  "remitente": "Rectoría - Dr. Carlos López",
  "asunto": "Solicitud de autorización para evento académico",
  "descripcion": "Se requiere autorización para realizar una conferencia internacional...",
  "departamento": "Rectoría",
  "estado": "Recibido"
}
```

**Respuesta (201):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "folio": "DOC-2026-001",
    "remitente": "Rectoría - Dr. Carlos López",
    "asunto": "Solicitud de autorización para evento académico",
    "estado": "Recibido",
    "createdAt": "2026-05-11T14:30:00Z"
  }
}
```

---

### 4. Consultar Documento por Folio
**GET** `/registro/:folio`

Obtiene la información completa de un documento.

**Ejemplo:**
```
GET /registro/DOC-2026-001
```

**Respuesta (200):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "folio": "DOC-2026-001",
    "remitente": "Rectoría - Dr. Carlos López",
    "asunto": "Solicitud de autorización...",
    "estado": "Recibido",
    "createdAt": "2026-05-11T14:30:00Z"
  }
}
```

---

### 5. Actualizar Documento
**PUT** `/registro/:id`

Actualiza la información básica de un documento.

**Autenticación:** ✅ Requerida

**Parámetros:**
```json
{
  "estado": "En Proceso",
  "asunto": "Nuevo asunto actualizado"
}
```

**Respuesta (200):**
```json
{
  "ok": true,
  "data": { /* documento actualizado */ }
}
```

---

### 6. Obtener Bandeja (Todos los Documentos)
**GET** `/bandeja`

Lista todos los documentos registrados con información completa.

**Respuesta (200):**
```json
{
  "ok": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "folio": "DOC-2026-001",
      "remitente": "Rectoría - Dr. Carlos López",
      "asunto": "Solicitud de autorización...",
      "estado": "Recibido",
      "createdAt": "2026-05-11T14:30:00Z"
    },
    /* más documentos */
  ]
}
```

---

## 🏢 Servicio de Departamentos

### 7. Crear Departamento
**POST** `/departamentos`

Registra un nuevo departamento en el sistema.

**Autenticación:** ✅ Requerida (rol: `administrador`)

**Parámetros:**
```json
{
  "nombre": "Vicerrectoría Académica",
  "responsable": "Dr. Juan García"
}
```

**Respuesta (201):**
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

---

### 8. Obtener Departamentos
**GET** `/departamentos`

Lista todos los departamentos registrados.

**Respuesta (200):**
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

---

## 🔄 Servicio de Turnos y Seguimiento

### 9. Turnar Documento
**POST** `/turnos`

Registra un turno/movimiento de un documento a otro departamento.

**Autenticación:** ✅ Requerida

**Parámetros:**
```json
{
  "documentoId": "507f1f77bcf86cd799439011",
  "estadoNuevo": "Turnado",
  "departamentoDestino": "507f1f77bcf86cd799439012",
  "observaciones": "Favor de dar respuesta en 3 días hábiles"
}
```

**Respuesta (201):**
```json
{
  "ok": true,
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "documentoId": "507f1f77bcf86cd799439011",
    "estadoNuevo": "Turnado",
    "departamentoDestino": {
      "_id": "507f1f77bcf86cd799439012",
      "nombre": "Vicerrectoría Académica"
    },
    "observaciones": "Favor de dar respuesta en 3 días hábiles",
    "usuario": { "email": "admin@dsw.edu" },
    "createdAt": "2026-05-11T14:35:00Z"
  }
}
```

---

### 10. Obtener Historial de Turnos
**GET** `/turnos/:idDocumento`

Obtiene el historial completo de movimientos de un documento.

**Ejemplo:**
```
GET /turnos/507f1f77bcf86cd799439011
```

**Respuesta (200):**
```json
{
  "ok": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "documentoId": "507f1f77bcf86cd799439011",
      "estadoNuevo": "Turnado",
      "departamentoDestino": { "nombre": "Vicerrectoría Académica" },
      "observaciones": "Favor de dar respuesta en 3 días hábiles",
      "usuario": { "email": "admin@dsw.edu" },
      "createdAt": "2026-05-11T14:35:00Z"
    }
  ]
}
```

---

## 📊 Servicio de Reportes

### 11. Obtener Reportes
**GET** `/reportes`

Genera un resumen estadístico de documentos.

**Respuesta (200):**
```json
{
  "ok": true,
  "data": {
    "total": 15,
    "byEstado": {
      "Recibido": 5,
      "En Proceso": 7,
      "Atendido": 2,
      "Archivado": 1
    },
    "byRemitente": {
      "Rectoría": 5,
      "Vicerrectoría Académica": 4,
      "Bienestar Universitario": 3,
      "Investigación": 3
    }
  }
}
```

---

## 🔑 Códigos HTTP de Respuesta

| Código | Significado |
|--------|-------------|
| **200** | OK - Solicitud exitosa |
| **201** | Created - Recurso creado exitosamente |
| **400** | Bad Request - Parámetros inválidos |
| **401** | Unauthorized - Sin autenticación o token inválido |
| **403** | Forbidden - Sin permisos suficientes |
| **404** | Not Found - Recurso no encontrado |
| **500** | Internal Server Error - Error del servidor |

---

## 🔐 Control de Acceso por Rol

| Endpoint | Público | Usuario | Officialia | Administrador |
|----------|---------|---------|-----------|---------------|
| POST /auth/register | ✅ | ✅ | ✅ | ✅ |
| POST /auth/login | ✅ | ✅ | ✅ | ✅ |
| POST /registro | ❌ | ❌ | ✅ | ✅ |
| GET /registro/:folio | ❌ | ✅ | ✅ | ✅ |
| GET /bandeja | ❌ | ✅ | ✅ | ✅ |
| POST /departamentos | ❌ | ❌ | ❌ | ✅ |
| GET /departamentos | ❌ | ✅ | ✅ | ✅ |
| POST /turnos | ❌ | ✅ | ✅ | ✅ |
| GET /turnos/:id | ❌ | ✅ | ✅ | ✅ |
| GET /reportes | ❌ | ✅ | ✅ | ✅ |

---

## 📝 Ejemplo de Flujo Completo

### 1. Registrar usuario (Administrador)
```bash
POST /auth/register
{
  "email": "admin@dsw.edu",
  "password": "admin123",
  "role": "administrador"
}
```

### 2. Iniciar sesión
```bash
POST /auth/login
{
  "email": "admin@dsw.edu",
  "password": "admin123"
}
→ Guarda el token retornado
```

### 3. Crear departamento
```bash
POST /departamentos
Headers: Authorization: Bearer {token}
{
  "nombre": "Vicerrectoría Académica",
  "responsable": "Dr. García"
}
```

### 4. Registrar documento
```bash
POST /registro
Headers: Authorization: Bearer {token}
{
  "remitente": "Rectoría",
  "asunto": "Solicitud de evento",
  "estado": "Recibido"
}
```

### 5. Turnar documento
```bash
POST /turnos
Headers: Authorization: Bearer {token}
{
  "documentoId": "507f...",
  "estadoNuevo": "Turnado",
  "departamentoDestino": "507f...",
  "observaciones": "Favor de atender"
}
```

### 6. Consultar historial
```bash
GET /turnos/507f...
Headers: Authorization: Bearer {token}
```

### 7. Generar reporte
```bash
GET /reportes
Headers: Authorization: Bearer {token}
```

---

## 🔗 Estándares REST Utilizados

- ✅ **GET**: Obtener recursos (no modifica datos)
- ✅ **POST**: Crear nuevos recursos
- ✅ **PUT**: Actualizar recursos existentes
- ✅ **JSON**: Formato de intercambio de datos
- ✅ **HTTP Status Codes**: Manejo correcto de códigos
- ✅ **JWT**: Autenticación segura con tokens
- ✅ **Roles basados en acceso**: Control de permisos

