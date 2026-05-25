const express = require('express');
const User = require('../models/User');
const { requireRole } = require('../middlewares/auth');

const router = express.Router();

router.get('/', requireRole(['administrador', 'oficialia']), async (req, res) => {
    try {
        const usuarios = await User.find()
            .select('-passwordHash')
            .populate('departamento', 'nombre responsable')
            .sort({ createdAt: -1 });
        res.json({ ok: true, data: usuarios });
    } catch (err) {
        res.status(500).json({ ok: false, error: 'Error obteniendo usuarios' });
    }
});

router.put('/:id', requireRole(['administrador']), async (req, res) => {
    try {
        const { nombre, email, role, departamento } = req.body;

        if (email && !email.includes('@')) {
            return res.status(400).json({ ok: false, error: 'Email no valido' });
        }

        const actualizado = await User.findByIdAndUpdate(
            req.params.id,
            {
                ...(nombre !== undefined ? { nombre } : {}),
                ...(email !== undefined ? { email } : {}),
                ...(role !== undefined ? { role } : {}),
                ...(departamento !== undefined ? { departamento: departamento || null } : {})
            },
            { new: true }
        ).select('-passwordHash').populate('departamento', 'nombre responsable');

        if (!actualizado) return res.status(404).json({ ok: false, error: 'Usuario no encontrado' });
        res.json({ ok: true, data: actualizado });
    } catch (err) {
        console.error('Error actualizando usuario', err);
        res.status(500).json({ ok: false, error: 'Error actualizando usuario' });
    }
});

router.patch('/:id/baja', requireRole(['administrador']), async (req, res) => {
    try {
        const actualizado = await User.findByIdAndUpdate(
            req.params.id,
            { activo: false },
            { new: true }
        ).select('-passwordHash').populate('departamento', 'nombre responsable');

        if (!actualizado) return res.status(404).json({ ok: false, error: 'Usuario no encontrado' });
        res.json({ ok: true, data: actualizado });
    } catch (err) {
        console.error('Error dando de baja usuario', err);
        res.status(500).json({ ok: false, error: 'Error dando de baja usuario' });
    }
});

module.exports = router;
