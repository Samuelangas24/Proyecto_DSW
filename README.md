## EQUIPO 2C 
-Celis Delgado Jorge Eduardo 21160599

-Ramirez Garcia Yaxche Itzamna  22161216

-Pérez Carrasco Samuel 20161293

-Manzano Pablo Diego 19161331

-Diego Vargas Jiménez 20161360

-Sebastian Ochoa Jose Angel 22161249

# LINK DE PROYECTO FINAL 
https://equipo2c.itolab.lat/



# 📋 Sistema de Gestión Documental - Oficialía DSW

Este proyecto es una aplicación web Full-Stack diseñada para la modernización del proceso de oficialía de partes, permitiendo el registro, turno y seguimiento de documentos institucionales.

## 🚀 Características Implementadas (Proyecto Integrador 7)

- **Servicio de Documentos:** Registro de documentos con generación automática de folio único (ej. `DOC-2026-001`) y consulta en bandeja.
- **Servicio de Departamentos:** Creación y visualización de departamentos de la institución.
- **Servicio de Turnos y Seguimiento:** Capacidad para turnar un documento a un departamento, cambiar su estado, añadir observaciones y mantener un historial detallado de movimientos.
- **Servicio de Usuarios (Roles):** Sistema de seguridad con JWT y encriptación (bcrypt). Soporta roles (`administrador`, `oficialia`, `departamento`) para ocultar menús y proteger rutas.
- **Arquitectura MERN:** React (Frontend) + Node.js/Express (Backend) + MongoDB (Base de datos).

---

## 🔐 Cuentas de Prueba (Pre-configuradas)

La base de datos se inicializa con los siguientes usuarios de prueba para verificar los diferentes niveles de acceso:

| Rol                                    | Correo / Email                  | Contraseña | Permisos                                                   |
| :------------------------------------- | :------------------------------ | :--------- | :--------------------------------------------------------- |
| **Administrador**                      | `admin@local`                   | `admin123` | Acceso total (crear documentos, departamentos y usuarios). |
| **Oficialia**                          | `oficialia@tec.local`           | `demo123`  | Puede crear documentos y turnarlos.                        |
| **Departamento (Sistemas)**            | `jefatura.sistemas@tec.local`   | `demo123`  | Puede atender documentos del departamento asignado.        |
| **Departamento (Servicios Escolares)** | `servicios.escolares@tec.local` | `demo123`  | Puede atender documentos del departamento asignado.        |
| **Usuario**                            | `analista@tec.local`            | `demo123`  | Acceso basico de consulta.                                 |

---

## 🔧 Requisitos Previos

1. **Node.js** (v14 o superior)
2. **MongoDB** (Instalado y corriendo localmente en el puerto `27017`, o configurar `MONGO_URI` en un archivo `.env`).
3. **Git**

---

## 📁 Estructura del Proyecto

```text
Proyecto_DSW/
├── backend/               # Lógica del servidor (Node.js + Express)
│   ├── models/            # Esquemas de MongoDB (User, Registro, Departamento, Turno)
│   ├── server.js          # Punto de entrada, API REST y Middlewares
│   └── package.json
├── src/                   # Lógica del cliente (React)
│   ├── components/        # Componentes UI (Sidebar, Navbar)
│   ├── page/              # Pantallas (Bandeja, Departamentos, Registro, Login)
│   └── App.jsx            # Enrutamiento principal
└── package.json
```

---

## 🎯 Tecnologías Utilizadas

- **Frontend:** React, React Router, TailwindCSS, Axios.
- **Backend:** Node.js, Express, jsonwebtoken, bcryptjs, cors.
- **Base de Datos:** MongoDB y Mongoose.

