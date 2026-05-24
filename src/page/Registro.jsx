import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Registro = () => {
  const [form, setForm] = useState({
    remitente: '',
    asunto: '',
    descripcion: '',
    departamentoAsignado: '',
    estado: 'Recibido'
  });
  const [departamentos, setDepartamentos] = useState([]);
  const [loadingDeptos, setLoadingDeptos] = useState(false);
  const [status, setStatus] = useState(null);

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
    setForm((s) => ({ ...s, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.remitente.trim() || !form.asunto.trim()) {
      setStatus({ ok: false, error: 'Remitente y asunto son requeridos' });
      return;
    }
    setStatus('enviando');
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const payload = {
        remitente: form.remitente,
        asunto: form.asunto,
        descripcion: form.descripcion,
        departamentoAsignado: form.departamentoAsignado || null,
        estado: 'Recibido'
      };

      const res = await axios.post('http://localhost:3001/registro', payload, config);
      setStatus('ok');
      console.log('Respuesta backend:', res.data);
      setForm({ remitente: '', asunto: '', descripcion: '', departamentoAsignado: '', estado: 'Recibido' });
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        setStatus({ ok: false, error: 'No autorizado. Por favor, inicia sesion de nuevo.' });
      } else {
        const msg = err.response?.data?.error || 'Error al crear';
        setStatus({ ok: false, error: msg });
      }
    }
  };

  const handleReset = () => {
    setForm({ remitente: '', asunto: '', descripcion: '', departamentoAsignado: '', estado: 'Recibido' });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <h1 className="mb-2 text-4xl font-bold text-slate-800">Crear Nuevo Registro</h1>
        <p className="text-slate-600">Complete el formulario para registrar un nuevo documento en el sistema</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-8 shadow-lg">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">Remitente *</label>
            <input
              name="remitente"
              value={form.remitente}
              onChange={handleChange}
              placeholder="Ej: Juan Perez"
              className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">Departamento</label>
            <select
              name="departamentoAsignado"
              value={form.departamentoAsignado}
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
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Asunto *</label>
          <input
            name="asunto"
            value={form.asunto}
            onChange={handleChange}
            placeholder="Ej: Solicitud de informacion academica"
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">Detalles adicionales</label>
          <textarea
            name="descripcion"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Ej: incluir copia de credencial, fecha limite 15/06, contacto del area"
            rows="5"
            className="w-full rounded-lg border-2 border-slate-300 p-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-bold text-slate-700">Estado</label>
            <div className="rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm font-semibold text-slate-700">
              Recibido (por defecto)
            </div>
          </div>
        </div>

        {status === 'enviando' && (
          <div className="rounded-lg border-l-4 border-blue-600 bg-blue-50 px-4 py-3 text-blue-700">
            Enviando formulario...
          </div>
        )}
        {status === 'ok' && (
          <div className="rounded-lg border-l-4 border-green-600 bg-green-50 px-4 py-3 font-semibold text-green-700">
            Registro creado exitosamente.
          </div>
        )}
        {status && status.ok === false && (
          <div className="rounded-lg border-l-4 border-red-600 bg-red-50 px-4 py-3 text-red-700">
            {status.error}
          </div>
        )}

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={status === 'enviando'}
            className="flex-1 rounded-lg bg-green-600 py-3 text-lg font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === 'enviando' ? 'Guardando...' : 'Guardar Registro'}
          </button>
          <button
            type="reset"
            onClick={handleReset}
            className="flex-1 rounded-lg bg-slate-400 py-3 text-lg font-bold text-white transition hover:bg-slate-500"
          >
            Limpiar
          </button>
        </div>

        <p className="text-center text-xs text-slate-500">Los campos marcados con * son obligatorios</p>
      </form>
    </div>
  );
};

export default Registro;
