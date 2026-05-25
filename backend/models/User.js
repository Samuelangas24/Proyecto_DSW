const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  nombre: { type: String },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['usuario', 'oficialia', 'departamento', 'administrador'], default: 'oficialia' },
  departamento: { type: mongoose.Schema.Types.ObjectId, ref: 'Departamento' },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
