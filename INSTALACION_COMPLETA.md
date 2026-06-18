# 🏛️ Sistema de Gestión Documental - Oficialía DSW

## 📝 Descripción del Proyecto

Sistema de oficialía de partes para seguimiento de documentos institucionales. Permite registrar, turnar y hacer seguimiento a documentos que circulan por diferentes departamentos de una institución educativa.

### Problemática Resuelta
- ✅ Pérdida de documentos
- ✅ Retrasos en la atención de oficios
- ✅ Falta de trazabilidad entre departamentos
- ✅ Desconocimiento del estado actual de documentos
- ✅ Duplicidad de registros
- ✅ Ausencia de historial de turnos
- ✅ Dificultad para generar reportes

---

## 🎯 Funcionalidades Principales

### 1. Gestión de Usuarios
- Registro de usuarios con diferentes roles
- Autenticación con JWT
- Contraseña encriptada con bcrypt
- Control de acceso basado en roles

### 2. Registro de Documentos
- Creación de documentos con folio único automático
- Información del remitente y asunto
- Estados configurables (Recibido, En Proceso, Completado, Archivado)
- Búsqueda por folio

### 3. Gestión de Departamentos
- Registro de departamentos institucionales
- Asignación de responsables
- Relación con documentos

### 4. Turnos y Seguimiento
- Turnar documentos a otros departamentos
- Registrar observaciones
- Cambiar estado del documento
- Historial completo de movimientos

### 5. Reportes
- Estadísticas por estado
- Análisis por remitente
- Exportación en CSV y TXT
- Visualización de tendencias

---

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **JWT** - Autenticación
- **bcryptjs** - Encriptación de contraseñas
- **CORS** - Control de acceso

### Frontend
- **React** - Librería UI
- **React Router** - Enrutamiento
- **Axios** - Cliente HTTP
- **TailwindCSS** - Estilos CSS

### Herramientas
- **Git** - Control de versiones
- **GitHub** - Repositorio remoto
- **Postman** - Testing de APIs
- **VS Code** - Editor de código

---

## 📋 Requisitos Previos

1. **Node.js** v14 o superior
   ```bash
   node --version
   ```

2. **MongoDB** instalado y ejecutándose
   ```bash
   mongod
   ```
   O usar MongoDB Atlas (nube)

3. **Git** instalado
   ```bash
   git --version
   ```

4. **npm** o **yarn**
   ```bash
   npm --version
   ```

---

## 🚀 Instalación y Ejecución

### Paso 1: Clonar el Repositorio

```bash
git clone https://github.com/tu-usuario/oficialía-dsw.git
cd oficialía-dsw
```

### Paso 2: Instalar Dependencias del Backend

```bash
cd backend
npm install
```

**Dependencias principales:**
- express
- mongoose
- cors
- bcryptjs
- jsonwebtoken
- dotenv

### Paso 3: Configurar Variables de Entorno

Crear archivo `.env` en la carpeta `backend/`:

```env
MONGO_URI=mongodb://localhost:27017/oficialía-dsw
JWT_SECRET=tu_secret_key_aqui
PORT=3001
```

### Paso 4: Iniciar el Backend

```bash
npm start
# o
node server.js
```

✅ Backend corriendo en: `http://localhost:3001`

### Paso 5: Instalar Dependencias del Frontend

En otra terminal:

```bash
cd frontend
npm install
```

**Dependencias principales:**
- react
- react-router-dom
- axios
- tailwindcss

### Paso 6: Iniciar el Frontend

```bash
npm start
```

✅ Frontend disponible en: `http://localhost:3000`

---

## 👤 Cuentas de Prueba

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Administrador | `admin@dsw.edu` | `admin123` |
| Oficialía | `oficialista@dsw.edu` | `oficialía123` |

**Primera vez:**
1. Inicia sesión con `admin@dsw.edu`
2. Usa el botón "Nuevo Usuario" para crear más cuentas
3. Asigna roles según sea necesario

---

## 📂 Estructura del Proyecto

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
│   ├── package.json
│   └── node_modules/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── StatCard.jsx
│   │   ├── page/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Registro.jsx
│   │   │   ├── Bandeja.jsx
│   │   │   ├── Reportes.jsx
│   │   │   ├── Departamentos.jsx
│   │   │   └── RegisterUser.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── index.js
│   ├── package.json
│   └── node_modules/
│
├── docs/
│   ├── arquitectura.md
│   ├── API_ENDPOINTS.md
│   ├── MODELOS_DATOS.md
│   ├── GUIA_POSTMAN.md
│   └── INSTALACION.md
│
├── .git/
├── .gitignore
├── README.md
└── package.json
```

---

## 🔄 Flujo de Uso del Sistema

### 1. Login
```
Usuario accede → Ingresa email/contraseña → Obtiene JWT token
```

### 2. Crear Documento
```
Oficialía → Click "Nuevo Registro" → Completa formulario → Sistema genera folio (DOC-2026-001)
```

### 3. Turnar Documento
```
Documento en bandeja → Click "Gestionar" → Selecciona departamento → Cambia estado → Registra observaciones
```

### 4. Seguimiento
```
Historial de movimientos → Ver todos los cambios y quién los realizó → Generar reporte
```

---

## 📡 Endpoints principales

### Autenticación
- `POST /auth/register` - Registrar usuario
- `POST /auth/login` - Iniciar sesión

### Documentos
- `POST /registro` - Crear documento
- `GET /registro/:folio` - Consultar por folio
- `GET /bandeja` - Obtener todos

### Departamentos
- `POST /departamentos` - Crear departamento
- `GET /departamentos` - Listar departamentos

### Turnos
- `POST /turnos` - Crear turno
- `GET /turnos/:documentoId` - Ver historial

### Reportes
- `GET /reportes` - Obtener estadísticas

> Ver documentación completa en [docs/API_ENDPOINTS.md](docs/API_ENDPOINTS.md)

---

## 🧪 Testing con Postman

1. Descargar Postman desde https://www.postman.com/
2. Seguir la guía en [docs/GUIA_POSTMAN.md](docs/GUIA_POSTMAN.md)
3. Probar todos los endpoints
4. Validar respuestas y códigos HTTP

---

## 🔐 Seguridad

- **JWT**: Tokens seguros con expiración
- **bcryptjs**: Contraseñas encriptadas
- **CORS**: Control de acceso entre dominios
- **Roles**: Control basado en permisos
- **Validaciones**: Entrada validada en servidor

---

## 🐛 Troubleshooting

### Error: "Cannot connect to MongoDB"
```
Solución: Asegúrate que MongoDB está ejecutándose
mongod
```

### Error: "Port 3001 already in use"
```
Solución: Cambia el puerto en .env o cierra el proceso
lsof -i :3001  (Linux/Mac)
netstat -ano | findstr :3001  (Windows)
```

### Error: "CORS error"
```
Solución: Verifica que CORS está habilitado en server.js
```

### Error: "Invalid token"
```
Solución: Asegúrate de copiar correctamente el token del login
```

---

## 📊 Arquitectura

```
┌─────────────────────────────────────────────────┐
│              CAPA DE PRESENTACIÓN                │
│  React UI (Componentes, Páginas, Estilos)      │
│         http://localhost:3000                   │
└──────────────┬──────────────────────────────────┘
               │ Axios (HTTP)
               │
┌──────────────▼──────────────────────────────────┐
│         CAPA DE API REST                         │
│  Express.js - Rutas y Controladores             │
│         http://localhost:3001                   │
│                                                  │
│  GET, POST, PUT, DELETE                         │
│  JWT Authentication                             │
│  CORS habilitado                                │
└──────────────┬──────────────────────────────────┘
               │ Mongoose
               │
┌──────────────▼──────────────────────────────────┐
│         CAPA DE BASE DE DATOS                    │
│         MongoDB - Colecciones                    │
│                                                  │
│  - users                                        │
│  - registros                                    │
│  - departamentos                                │
│  - turnos                                       │
└─────────────────────────────────────────────────┘
```

---

## 📈 Casos de Uso

### 1. Registrar un Documento
1. Login como Officialia
2. Click en "Nuevo Registro"
3. Completa: Remitente, Asunto, Descripción
4. Click "Guardar"
5. Sistema genera folio automático

### 2. Turnar a Departamento
1. Ir a "Bandeja de Entrada"
2. Click en "Gestionar"
3. Seleccionar nuevo estado
4. Seleccionar departamento destino
5. Agregar observaciones
6. Click "Guardar Movimiento"

### 3. Generar Reporte
1. Click en "Reportes"
2. Ver estadísticas en tiempo real
3. Filtrar por estado (opcional)
4. Click "Descargar como CSV"
5. Analizar en Excel

---

## 🚢 Despliegue

### Local (Desarrollo)
Ya configurado - Ejecuta `npm start` en ambas carpetas

### Online (Producción)
Se puede desplegar usando:
- **Backend**: Heroku, Railway, Render
- **Frontend**: Vercel, Netlify
- **Base de datos**: MongoDB Atlas

---

## 📝 Commits y Control de Versiones

```bash
# Ver historial
git log

# Ver ramas
git branch

# Cambiar de rama
git checkout desarrollo

# Crear rama nueva
git checkout -b feature/nuevo-modulo

# Commit
git commit -m "feat: nuevo módulo de notificaciones"

# Push
git push origin feature/nuevo-modulo
```

---

## 🤝 Contribuciones

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Commit cambios (`git commit -m 'Add mejora'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

---

## 📄 Licencia

MIT License - Ver archivo LICENSE

---

## 👨‍💻 Autor

**Samuel** - Proyecto Integrador 7 - Servicios Web

---

## 📞 Soporte

Para reportar problemas o sugerencias:
1. Abre un Issue en GitHub
2. Incluye descripción detallada
3. Adjunta capturas de pantalla si es necesario

---

## ✅ Requisitos Cumplidos

- ✅ Arquitectura MERN (MongoDB, Express, React, Node)
- ✅ API REST con GET, POST, PUT, DELETE
- ✅ Autenticación JWT
- ✅ Control de versiones Git
- ✅ Base de datos real (MongoDB)
- ✅ Consumo de servicios con Axios
- ✅ Peticiones asíncronas
- ✅ Reportes y exportación
- ✅ Sistema funcional local
- ✅ Documentación completa

