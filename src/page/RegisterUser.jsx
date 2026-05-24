import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RegisterUser = () => {
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'oficialia',
    departamento: ''
  });
  const [departamentos, setDepartamentos] = useState([]);
  const [loadingDeptos, setLoadingDeptos] = useState(false);
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();

  const fetchDepartamentos = async () => {
    setLoadingDeptos(true);
    try {
      const res = await axios.get('http://localhost:3001/departamentos');
      setDepartamentos(res.data.data || []);
    } catch (err) {
      console.error('Error cargando departamentos', err);
      setDepartamentos([]);
    } finally {
      setLoadingDeptos(false);
    }
  };

  useEffect(() => {
    fetchDepartamentos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password || !form.confirmPassword) {
      setStatus({ ok: false, error: 'Todos los campos son requeridos' });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setStatus({ ok: false, error: 'Las contrasenas no coinciden' });
      return;
    }

    if (form.password.length < 6) {
      setStatus({ ok: false, error: 'La contrasena debe tener al menos 6 caracteres' });
      return;
    }

    if (form.role === 'departamento' && !form.departamento) {
      setStatus({ ok: false, error: 'Selecciona un departamento para este usuario' });
      return;
    }

    setStatus('enviando');
    try {
      await axios.post('http://localhost:3001/auth/register', {
        nombre: form.nombre,
        email: form.email,
        password: form.password,
        role: form.role,
        departamento: form.departamento || null
      });

      setStatus('ok');
      setForm({
        nombre: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'oficialia',
        departamento: ''
      });
      setTimeout(() => {
        setStatus(null);
      }, 3000);
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || 'Error al crear usuario';
      setStatus({ ok: false, error: errorMsg });
    }
  };

  const goBack = () => {
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6">
        <h1 className="mb-2 text-4xl font-bold text-slate-800">Crear Nuevo Usuario</h1>
        <p className="text-slate-600">Registra un nuevo miembro en el sistema</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-8 shadow-lg">
        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Nombre</label>
          <input
            type="text"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Nombre completo"
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Email *</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="usuario@dsw.edu"
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Contrasena *</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimo 6 caracteres"
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Confirmar Contrasena *</label>
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Repite la contrasena"
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Rol *</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="usuario">Usuario Regular</option>
            <option value="oficialia">Oficialia</option>
            <option value="departamento">Departamento</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Departamento</label>
          <select
            name="departamento"
            value={form.departamento}
            onChange={handleChange}
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            disabled={loadingDeptos}
          >
            <option value="">Sin asignar</option>
            {departamentos.map((depto) => (
              <option key={depto._id} value={depto._id}>
                {depto.nombre}
              </option>
            ))}
          </select>
        </div>

        {status === 'enviando' && (
          <div className="rounded-lg border-l-4 border-blue-600 bg-blue-50 px-4 py-3 text-blue-700">
            Creando usuario...
          </div>
        )}
        {status === 'ok' && (
          <div className="rounded-lg border-l-4 border-green-600 bg-green-50 px-4 py-3 font-semibold text-green-700">
            Usuario creado exitosamente.
          </div>
        )}
        {status && status.ok === false && (
          <div className="rounded-lg border-l-4 border-red-600 bg-red-50 px-4 py-3 text-red-700">
            {status.error}
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={status === 'enviando'}
            className="flex-1 rounded-lg bg-green-600 py-3 text-lg font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === 'enviando' ? 'Creando...' : 'Crear Usuario'}
          </button>
          <button
            type="button"
            onClick={goBack}
            className="flex-1 rounded-lg bg-slate-400 py-3 text-lg font-bold text-white transition hover:bg-slate-500"
          >
            Cancelar
          </button>
        </div>

        <p className="text-center text-xs text-slate-500">Los campos marcados con * son obligatorios</p>
      </form>
    </div>
  );
};

export default RegisterUser;
