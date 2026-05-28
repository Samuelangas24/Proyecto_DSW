const express = require('express');
const Registro = require('../models/Registro');
const User = require('../models/User');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const filtro = {};

        if (req.user && !['administrador', 'oficialia'].includes(req.user.role)) {
            let departamentoUsuario = req.user.departamento;
            if (!departamentoUsuario) {
                const usuario = await User.findById(req.user.id).populate('departamento');
                departamentoUsuario = usuario?.departamento?._id || null;
            }
            if (!departamentoUsuario) {
                return res.status(403).json({ ok: false, error: 'No tienes departamento asignado' });
            }
            filtro.departamentoAsignado = departamentoUsuario;
        }

        const total = await Registro.countDocuments(filtro);

        const byEstadoAgg = await Registro.aggregate([
            { $match: filtro },
            { $group: { _id: '$estado', count: { $sum: 1 } } }
        ]);
        const byRemitenteAgg = await Registro.aggregate([
            { $match: filtro },
            { $group: { _id: '$remitente', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        const byEstado = {};
        byEstadoAgg.forEach(i => { byEstado[i._id || 'Desconocido'] = i.count; });

        const byRemitente = {};
        byRemitenteAgg.forEach(i => { byRemitente[i._id || 'Desconocido'] = i.count; });

        res.json({ ok: true, data: { total, byEstado, byRemitente } });
    } catch (err) {
        console.error('Error generando reportes', err);
        res.status(500).json({ ok: false, error: 'Error reportes' });
    }
});

module.exports = router;
