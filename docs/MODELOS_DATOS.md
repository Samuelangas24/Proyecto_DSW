# 📊 Modelos de Datos - MongoDB

## Estructura de Datos del Sistema

---

## 1. Colección: `users`

### Descripción
Almacena información de usuarios del sistema con autenticación JWT.

### Schema JSON
```javascript
{
  _id: ObjectId,
  email: {
    type: String,
    unique: true,
    required: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/  // Validación email
  },
  passwordHash: {
    type: String,
    required: true
    // Encriptado con bcryptjs (10 salt rounds)
  },
  role: {
    type: String,
    enum: ['usuario', 'officialia', 'administrador'],
    default: 'usuario',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Ejemplo de Documento
```json
{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "email": "admin@dsw.edu",
  "passwordHash": "$2b$10$abcdefghijklmnopqrstuvwxyz...",
  "role": "administrador",
  "createdAt": "2026-01-15T10:00:00Z",
  "updatedAt": "2026-01-15T10:00:00Z"
}
```

### Validaciones
- Email único en todo el sistema
- Email en minúsculas obligatorias
- Contraseña mínimo 6 caracteres
- Rol debe ser uno de los 3 valores especificados
- Timestamps automáticos

### Índices
```javascript
db.users.createIndex({ email: 1 }, { unique: true })
```

---

## 2. Colección: `registros` (Documentos)

### Descripción
Almacena todos los documentos recibidos en la oficialía de partes.

### Schema JSON
```javascript
{
  _id: ObjectId,
  folio: {
    type: String,
    unique: true,
    required: true,
    format: "DOC-YYYY-NNN"  // Ej: DOC-2026-001
  },
  remitente: {
    type: String,
    required: true
    // Puede ser: "Rectoría", "Vicerrectoría...", "Facultad", etc.
  },
  asunto: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 200
  },
  descripcion: {
    type: String,
    default: ""
  },
  departamento: {
    type: String,
    enum: [
      'Rectoría',
      'Vicerrectoría Académica',
      'Vicerrectoría Administrativa',
      'Secretaría General',
      'Bienestar Universitario',
      'Investigación'
    ],
    required: true
  },
  estado: {
    type: String,
    enum: ['Recibido', 'En Proceso', 'Completado', 'Archivado'],
    default: 'Recibido'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### Ejemplo de Documento
```json
{
  "_id": ObjectId("507f1f77bcf86cd799439012"),
  "folio": "DOC-2026-001",
  "remitente": "Rectoría",
  "asunto": "Solicitud de aprobación presupuestaria",
  "descripcion": "Presupuesto para el año 2026",
  "departamento": "Vicerrectoría Administrativa",
  "estado": "En Proceso",
  "createdAt": "2026-01-15T10:30:00Z",
  "updatedAt": "2026-01-15T11:45:00Z"
}
```

### Validaciones
- Folio único en todo el sistema
- Folio autogenerado al crear
- Remitente obligatorio
- Asunto entre 5 y 200 caracteres
- Departamento debe existir
- Estado debe ser uno de los 4 valores
- Timestamps automáticos

### Índices
```javascript
db.registros.createIndex({ folio: 1 }, { unique: true })
db.registros.createIndex({ departamento: 1 })
db.registros.createIndex({ estado: 1 })
db.registros.createIndex({ createdAt: -1 })
```

### Generación de Folio
```javascript
// Formato: DOC-YYYY-NNN
// DOC: Prefijo
// YYYY: Año actual
// NNN: Número secuencial (001, 002, 003...)
```

---

## 3. Colección: `departamentos`

### Descripción
Almacena los departamentos de la institución.

### Schema JSON
```javascript
{
  _id: ObjectId,
  nombre: {
    type: String,
    unique: true,
    required: true,
    enum: [
      'Rectoría',
      'Vicerrectoría Académica',
      'Vicerrectoría Administrativa',
      'Secretaría General',
      'Bienestar Universitario',
      'Investigación'
    ]
  },
  responsable: {
    type: String,
    default: ""
  },
  contacto: {
    type: String,
    default: ""
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}
```

### Ejemplo de Documento
```json
{
  "_id": ObjectId("507f1f77bcf86cd799439013"),
  "nombre": "Rectoría",
  "responsable": "Dr. Juan Pérez",
  "contacto": "juan.perez@dsw.edu",
  "createdAt": "2026-01-01T08:00:00Z"
}
```

### Validaciones
- Nombre único en el sistema
- Nombre debe ser uno de los 6 departamentos predefinidos
- Responsable opcional
- Contacto opcional
- Timestamps automáticos

### Índices
```javascript
db.departamentos.createIndex({ nombre: 1 }, { unique: true })
```

---

## 4. Colección: `turnos`

### Descripción
Registra el historial de movimientos y turnos de documentos entre departamentos.

### Schema JSON
```javascript
{
  _id: ObjectId,
  documentoId: {
    type: ObjectId,
    ref: "registros",
    required: true,
    index: true
  },
  estadoNuevo: {
    type: String,
    enum: ['Recibido', 'En Proceso', 'Completado', 'Archivado'],
    required: true
  },
  departamentoDestino: {
    type: String,
    required: true
  },
  observaciones: {
    type: String,
    default: ""
  },
  usuario: {
    id: {
      type: ObjectId,
      ref: "users"
    },
    email: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}
```

### Ejemplo de Documento
```json
{
  "_id": ObjectId("507f1f77bcf86cd799439014"),
  "documentoId": ObjectId("507f1f77bcf86cd799439012"),
  "estadoNuevo": "En Proceso",
  "departamentoDestino": "Secretaría General",
  "observaciones": "Revisar y autorizar presupuesto",
  "usuario": {
    "id": ObjectId("507f1f77bcf86cd799439011"),
    "email": "admin@dsw.edu"
  },
  "createdAt": "2026-01-15T11:45:00Z"
}
```

### Validaciones
- DocumentoId debe existir en colección registros
- EstadoNuevo debe ser uno de los 4 valores
- DepartamentoDestino obligatorio
- Usuario opcional pero recomendado
- Timestamps automáticos

### Índices
```javascript
db.turnos.createIndex({ documentoId: 1 })
db.turnos.createIndex({ createdAt: -1 })
db.turnos.createIndex({ "usuario.email": 1 })
```

---

## 🔗 Relaciones Entre Entidades

### Diagrama de Relaciones
```
┌─────────────────┐
│     users       │
│  (Usuarios)     │
│ (id, email)     │
└────────┬────────┘
         │
         │ Crea turnos
         │
         ▼
┌─────────────────┐      Referencias      ┌──────────────────┐
│    turnos       │◄─────────────────────►│   registros      │
│ (Historial)     │                       │  (Documentos)    │
│ (documentoId)   │                       │ (folio, asunto)  │
└─────────────────┘                       └──────┬───────────┘
                                                  │
                                                  │ Pertenece a
                                                  │
                                          ┌───────▼───────┐
                                          │ departamentos │
                                          │   (Destino)   │
                                          └───────────────┘
```

### Relaciones
1. **users → turnos:** Un usuario puede crear múltiples turnos
2. **registros → turnos:** Un documento tiene múltiples turnos
3. **registros → departamentos:** Un documento pertenece a un departamento
4. **turnos → departamentos:** Un turno va hacia un departamento

---

## 📝 Flujo de Datos

### 1. Creación de Documento
```
Usuario loguea → POST /registro → 
Valida datos → 
Genera folio (DOC-2026-001) → 
Crea en BD → 
Retorna documento con folio
```

### 2. Turno de Documento
```
Officialia selecciona documento →
POST /turnos con documentoId →
Valida permisos → 
Crea registro en turnos → 
Actualiza estado en registros → 
Retorna confirmación
```

### 3. Consulta de Historial
```
Usuario solicita GET /turnos/:documentoId → 
Busca en colección turnos → 
Ordena por fecha descendente → 
Retorna array de turnos
```

### 4. Generación de Reportes
```
Usuario solicita GET /reportes →
Agrega desde registros por estado →
Cuenta documentos pendientes →
Retorna estadísticas JSON
```

---

## 💾 Volumen de Datos

### Estimación de Almacenamiento
```
Documentos por año: ~5000
Turnos por documento: ~3
Departamentos: 6 (fijos)
Usuarios: ~50

Total registros: ~20,000
Tamaño estimado: ~50 MB
```

---

## 🔐 Índices Creados

```javascript
// Usuarios
db.users.createIndex({ email: 1 }, { unique: true })

// Documentos
db.registros.createIndex({ folio: 1 }, { unique: true })
db.registros.createIndex({ departamento: 1 })
db.registros.createIndex({ estado: 1 })
db.registros.createIndex({ createdAt: -1 })

// Departamentos
db.departamentos.createIndex({ nombre: 1 }, { unique: true })

// Turnos
db.turnos.createIndex({ documentoId: 1 })
db.turnos.createIndex({ createdAt: -1 })
db.turnos.createIndex({ "usuario.email": 1 })
```

---

## 📂 Estructura de Archivos Modelos

```
backend/
├── models/
│   ├── User.js           # Esquema de usuarios
│   ├── Registro.js       # Esquema de documentos
│   ├── Departamento.js   # Esquema de departamentos
│   └── Turno.js          # Esquema de turnos
│
└── server.js             # Express app con conexión
```

---

## 🔄 Ciclo de Vida de un Documento

```
1. CREACIÓN
   └─ Nuevo registro en colección "registros"
   └─ Folio auto-generado
   └─ Estado inicial: "Recibido"

2. PROCESAMIENTO
   └─ Se crean registros en "turnos"
   └─ Estado cambia a "En Proceso"
   └─ Se registran observaciones

3. FINALIZACIÓN
   └─ Estado cambia a "Completado"
   └─ Último turno registrado
   └─ Se mantiene en BD

4. ARCHIVADO
   └─ Estado cambiar a "Archivado"
   └─ Sigue siendo consultable
   └─ No se elimina de BD
```

---

## ✅ Validaciones de Integridad

```javascript
// Email único y válido
email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Folio único y con formato correcto
folio: /^DOC-\d{4}-\d{3}$/

// Asunto con longitud mínima
asunto: minlength 5, maxlength 200

// Estados predefinidos
enum: ['Recibido', 'En Proceso', 'Completado', 'Archivado']

// Departamentos predefinidos
enum: ['Rectoría', 'Vicerrectoría Académica', ...]

// Roles predefinidos
enum: ['usuario', 'officialia', 'administrador']
```

---

## 🧪 Ejemplo de Consultas

### Buscar documento por folio
```javascript
db.registros.findOne({ folio: "DOC-2026-001" })
```

### Obtener todos los documentos en proceso
```javascript
db.registros.find({ estado: "En Proceso" }).sort({ createdAt: -1 })
```

### Ver historial de un documento
```javascript
db.turnos.find({ documentoId: ObjectId("...") }).sort({ createdAt: -1 })
```

### Estadísticas por departamento
```javascript
db.registros.aggregate([
  { $group: { _id: "$departamento", count: { $sum: 1 } } }
])
```

---

## 📊 Resumen

| Colección | Documentos | Propósito |
|-----------|-----------|----------|
| **users** | ~50 | Usuarios del sistema |
| **registros** | ~5000/año | Documentos recibidos |
| **departamentos** | 6 | Departamentos inst. |
| **turnos** | ~15000/año | Historial de movtos. |

**Total Índices:** 9  
**Relaciones:** 4  
**Validaciones:** 30+  

