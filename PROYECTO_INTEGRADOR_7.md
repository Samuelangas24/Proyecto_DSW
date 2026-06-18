# 📋 PROYECTO INTEGRADOR 7: SISTEMA DE GESTIÓN DOCUMENTAL

## Sistema de Oficialía de Partes para Seguimiento de Documentos Institucionales

---

## 📝 Descripción

**Sistema de oficialía de partes** diseñado para modernizar el proceso de recepción, envío y seguimiento de documentos en instituciones educativas.

**Problemática resuelta:**
- Pérdida de documentos
- Retrasos en atención de oficios
- Falta de trazabilidad
- Desconocimiento del estado de documentos
- Duplicidad de registros
- Ausencia de historial de turnos
- Dificultad en consultas y reportes

---

## ✅ Requisitos del Proyecto

### Arquitectura
- ✅ API REST con métodos GET, POST, PUT, DELETE
- ✅ Separación por módulos/servicios
- ✅ Control de versiones Git

### Bases de Datos
- ✅ MongoDB real para persistencia

### Intercambio de Datos
- ✅ JSON para todas las respuestas

### Peticiones HTTP
- ✅ GET, POST, PUT/PATCH, DELETE
- ✅ Síncrono y asincrónico

### Servicios
- ✅ Consumo de servicios con Axios
- ✅ Endpoints REST

### Testing
- ✅ Pruebas con Postman
- ✅ Manejo de errores

### Despliegue
- ✅ Sistema funcional local
- ✅ Servidor corriendo

---

## 🛠️ Tecnologías Utilizadas

| Componente | Tecnología |
|-----------|-----------|
| **Frontend** | React + Axios + TailwindCSS |
| **Backend** | Node.js + Express |
| **Base de Datos** | MongoDB |
| **Autenticación** | JWT + bcryptjs |
| **HTTP Client** | Axios (asincrónico) |
| **Testing** | Postman |
| **Control Versión** | Git/GitHub |

---

## 📂 Servicios Implementados

### 1. **Servicio de Documentos**
- ✅ Registrar documentos
- ✅ Generar folio único automático
- ✅ Consultar por folio/fecha/remitente
- ✅ Actualizar información básica

**Endpoints:**
```
POST   /registro           - Crear documento
GET    /registro/:folio    - Consultar por folio
PUT    /registro/:id       - Actualizar documento
GET    /bandeja            - Obtener todos
```

### 2. **Servicio de Departamentos**
- ✅ Registrar departamentos
- ✅ Consultar responsables
- ✅ Relación departamento-documento

**Endpoints:**
```
POST   /departamentos      - Crear departamento
GET    /departamentos      - Listar departamentos
```

### 3. **Servicio de Turnos y Seguimiento**
- ✅ Turnar documentos
- ✅ Registrar observaciones
- ✅ Cambiar estado del documento
- ✅ Consultar historial de movimientos

**Estados disponibles:**
- Recibido
- En Proceso
- Completado
- Archivado

**Endpoints:**
```
POST   /turnos             - Turnar documento
GET    /turnos/:documentoId - Ver historial
```

### 4. **Servicio de Usuarios**
- ✅ Registro de usuarios
- ✅ Roles: usuario, officialia, administrador
- ✅ Control de permisos

**Endpoints:**
```
POST   /auth/register      - Registrar usuario
POST   /auth/login         - Iniciar sesión
```

### 5. **Servicio de Reportes**
- ✅ Consultar documentos por departamento
- ✅ Documentos pendientes
- ✅ Exportar en CSV/TXT
- ✅ Estadísticas por estado y remitente

**Endpoints:**
```
GET    /reportes           - Obtener estadísticas
```

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────┐
│           CAPA DE PRESENTACIÓN (Frontend)       │
│    React Components + React Router + Axios     │
│              http://localhost:3000              │
└──────────────┬──────────────────────────────────┘
               │ HTTP (Async/Await)
               │
┌──────────────▼──────────────────────────────────┐
│     CAPA DE APLICACIÓN (Backend - REST API)    │
│          Express.js + Middlewares               │
│              http://localhost:3001              │
│                                                  │
│  • Rutas GET, POST, PUT, DELETE                │
│  • JWT Authentication                          │
│  • Control de Acceso por Roles                 │
│  • CORS habilitado                             │
└──────────────┬──────────────────────────────────┘
               │ Mongoose ODM
               │
┌──────────────▼──────────────────────────────────┐
│     CAPA DE BASE DE DATOS (MongoDB)            │
│          Colecciones:                          │
│  • users         - Usuarios del sistema        │
│  • registros     - Documentos recibidos        │
│  • departamentos - Departamentos               │
│  • turnos        - Historial de movimientos    │
└─────────────────────────────────────────────────┘
```

---

## 🚀 Instalación Rápida

### Requisitos Previos
```bash
Node.js v14+
MongoDB local o Atlas
Git
npm o yarn
```

### Paso 1: Backend
```bash
cd backend
npm install
npm start
# Backend en http://localhost:3001
```

### Paso 2: Frontend (otra terminal)
```bash
npm install
npm start
# Frontend en http://localhost:3000
```

### Credenciales de Prueba
```
Email: admin@dsw.edu
Password: admin123
Rol: administrador
```

---

## 📡 Endpoints Principales

### Autenticación (Pública)
```
POST /auth/register  - Crear usuario
POST /auth/login     - Obtener token JWT
```

### Documentos (Autenticado)
```
POST /registro              - Crear documento (Officialia/Admin)
GET  /registro/:folio       - Consultar por folio
GET  /bandeja               - Obtener todos
PUT  /registro/:id          - Actualizar
```

### Departamentos (Autenticado)
```
POST /departamentos         - Crear (Admin)
GET  /departamentos         - Listar
```

### Turnos (Autenticado)
```
POST /turnos                - Turnar documento
GET  /turnos/:documentoId   - Ver historial
```

### Reportes (Autenticado)
```
GET /reportes               - Estadísticas completas
```

---

## 🔐 Estándares REST Implementados

✅ **Métodos HTTP:**
- GET - Obtener recursos (idempotente)
- POST - Crear nuevos recursos
- PUT - Actualizar completo
- DELETE - Eliminar (preparado para futuro)

✅ **JSON:**
- Todas las respuestas en formato JSON
- Estructura consistente

✅ **Status Codes:**
```
200 OK - Éxito
201 Created - Recurso creado
400 Bad Request - Parámetros inválidos
401 Unauthorized - Sin autenticación
403 Forbidden - Sin permisos
404 Not Found - Recurso no existe
500 Server Error - Error interno
```

✅ **Autenticación:**
- JWT con expiración
- Bearer tokens en headers
- Encriptación bcrypt de contraseñas

✅ **Autorización:**
- Roles basados en acceso
- Middleware de validación
- Control granular de permisos

---

## 📊 Modelos de Datos

### Usuario
```javascript
{
  email: String (único),
  passwordHash: String,
  role: String (usuario|officialia|administrador),
  createdAt: Date
}
```

### Documento
```javascript
{
  folio: String (único, auto-generado),
  remitente: String,
  asunto: String,
  descripcion: String,
  departamento: String,
  estado: String,
  createdAt: Date
}
```

### Departamento
```javascript
{
  nombre: String,
  responsable: String,
  createdAt: Date
}
```

### Turno
```javascript
{
  documentoId: ObjectId,
  estadoNuevo: String,
  departamentoDestino: ObjectId,
  observaciones: String,
  usuario: {id, email},
  createdAt: Date
}
```

---

## 🧪 Testing

### Con Postman
1. Descargar Postman
2. Crear requests para cada endpoint
3. Validar respuestas
4. Ver en: [docs/GUIA_POSTMAN.md](docs/GUIA_POSTMAN.md)

### Con curl
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dsw.edu","password":"admin123"}'
```

### Con Cliente HTTP (Frontend)
```javascript
const response = await axios.post('/registro', {
  remitente: 'Rectoría',
  asunto: 'Solicitud...',
  estado: 'Recibido'
}, {
  headers: { Authorization: `Bearer ${token}` }
});
```

---

## 📈 Flujo Completo del Sistema

```
1. REGISTRO/LOGIN
   └─ Usuario se autentica
   └─ Recibe token JWT

2. CREAR DOCUMENTO
   └─ Officialia envía formulario
   └─ Backend valida y genera folio (DOC-2026-001)
   └─ Documento guardado en MongoDB

3. TURNAR DOCUMENTO
   └─ Selecciona departamento destino
   └─ Cambia estado y registra observaciones
   └─ Se crea registro en colección turnos

4. SEGUIMIENTO
   └─ Consulta historial de movimientos
   └─ Ve todos los cambios realizados

5. REPORTES
   └─ Genera estadísticas
   └─ Exporta en CSV/TXT
   └─ Analiza por estado, remitente, etc.
```

---

## 📁 Estructura del Proyecto

```
oficialía-dsw/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Registro.js
│   │   ├── Departamento.js
│   │   └── Turno.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── page/
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
│
├── docs/
│   ├── arquitectura.md
│   ├── API_ENDPOINTS.md
│   ├── MODELOS_DATOS.md
│   └── GUIA_POSTMAN.md
│
└── README.md
```

---

## 🔗 Documentación Detallada

- **[INSTALACION_COMPLETA.md](INSTALACION_COMPLETA.md)** - Guía paso a paso
- **[docs/arquitectura.md](docs/arquitectura.md)** - Diseño del sistema
- **[docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md)** - Referencia de endpoints
- **[docs/MODELOS_DATOS.md](docs/MODELOS_DATOS.md)** - Esquemas MongoDB
- **[docs/GUIA_POSTMAN.md](docs/GUIA_POSTMAN.md)** - Pruebas con Postman

---

## 📸 Funcionalidades en la UI

### Dashboard
- Tarjetas de estadísticas
- Últimos documentos
- Resumen del día

### Nuevo Registro
- Formulario con validaciones
- Genera folio automáticamente
- Selecciona estado inicial

### Bandeja de Entrada
- Lista de documentos
- Modal de gestión
- Historial de movimientos
- Turnar a departamentos

### Reportes
- Estadísticas por estado
- Top remitentes
- Descargar CSV/TXT
- Filtrado dinámico

### Gestión de Usuarios
- Crear nuevos usuarios
- Asignar roles
- Solo administrador

---

## ✨ Características Especiales

- ✅ Folio único automático (DOC-YYYY-NNN)
- ✅ Historial completo de movimientos
- ✅ Control de acceso por roles
- ✅ Exportación de reportes
- ✅ UI responsiva con TailwindCSS
- ✅ Validaciones en backend y frontend
- ✅ Manejo de errores estructurado
- ✅ JWT con expiración

---

## 🐛 Manejo de Errores

```javascript
// Ejemplo de respuesta de error
{
  "ok": false,
  "error": "Documento no encontrado"
}
```

Tipos de errores manejados:
- Validación de entrada
- Autenticación fallida
- Permisos insuficientes
- Recursos no encontrados
- Errores del servidor

---

## 🚢 Despliegue

### Local (Desarrollo)
```bash
npm start  # Backend y Frontend
```

### Producción
- Backend: Heroku, Railway, Render
- Frontend: Vercel, Netlify
- BD: MongoDB Atlas

---

## 📝 Control de Versiones

```bash
git clone <repositorio>
git branch                    # Ver ramas
git checkout -b feature/      # Crear rama
git add .
git commit -m "feat: ..."
git push origin feature/
```

---

## ✅ Checklist de Entregables

- ✅ Código fuente (Backend + Frontend)
- ✅ Repositorio GitHub con historial
- ✅ Documentación completa
- ✅ Pruebas en Postman
- ✅ Sistema ejecutando localmente
- ✅ Capturas de pantalla
- ✅ Manejo de errores
- ✅ Validaciones

---

## 📞 Contacto

**Autor:** Samuel  
**Proyecto:** Sistema de Gestión Documental - Oficialía DSW  
**Asignatura:** Servicios Web  

---

## 📄 Licencia

MIT License - Proyecto académico 2026

