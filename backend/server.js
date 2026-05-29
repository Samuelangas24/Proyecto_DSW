if (typeof global.crypto !== 'object') {
    global.crypto = require('crypto');
}
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const mongoose = require('mongoose');
const http = require('http');
const bcrypt = require('bcryptjs');
const path = require('path'); // Movido arriba para mejor organización

const User = require('./models/User');
const { verifyToken } = require('./middlewares/auth');

const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const documentosRoutes = require('./routes/documentos');
const departamentosRoutes = require('./routes/departamentos');
const turnosRoutes = require('./routes/turnos');
const reportesRoutes = require('./routes/reportes');

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    console.log(new Date().toISOString(), req.method, req.path);
    next();
});

// 1. Archivos estáticos de React (PÚBLICOS)
// Esto permite que el navegador descargue el CSS y JS de tu página web sin pedir token.
app.use(express.static(path.join(__dirname, process.env.NODE_ENV === 'production' ? 'build' : '../build')));

// 2. Rutas API Públicas (Login/Registro)
app.use('/api/auth', authRoutes);

// 3. PROTECCIÓN DE API (¡Corrección Clave!)
// Al agregar '/api', le decimos a Express que SOLO pida token para los datos del backend,
// dejando que las URLs de la interfaz web funcionen libremente.
app.use('/api', verifyToken);

// 4. Rutas API Protegidas
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/registro', documentosRoutes);
app.use('/api/documentos', documentosRoutes);
app.use('/api/bandeja', documentosRoutes);
app.use('/api/departamentos', departamentosRoutes);
app.use('/api/turnos', turnosRoutes);
app.use('/api/reportes', reportesRoutes);

// 5. CATCH-ALL (React Router)
// Si la ruta no fue ninguna de las de arriba, devolvemos tu aplicación de React.
// Borramos el app.get('/') que tenías para que esto funcione correctamente.
app.use((req, res) => {
    if (req.method === 'GET') {
        res.sendFile(path.join(__dirname, process.env.NODE_ENV === 'production' ? 'build' : '../build', 'index.html'));
    } else {
        res.status(404).json({ error: 'Ruta no encontrada' });
    }
});

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/oficialia';

mongoose.connect(MONGO_URI).then(async () => {
    console.log('Conectado a MongoDB');

    try {
        const count = await User.countDocuments();
        if (count === 0) {
            const hash = await bcrypt.hash('admin123', 10);
            await User.create({
                email: 'admin@local',
                passwordHash: hash,
                role: 'administrador'
            });
            console.log('Usuario admin creado: admin@local / admin123');
        }
    } catch (err) {
        console.error('Error creando usuario admin', err);
    }

    const server = http.createServer(app);
    server.listen(PORT, () => {
        console.log(`Servidor backend corriendo en puerto ${PORT}`);
    });
}).catch((err) => {
    console.error('Error conectando a MongoDB', err);
    process.exit(1);
});