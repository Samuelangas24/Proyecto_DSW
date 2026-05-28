import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentRole, setCurrentRole] = useState(null);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    nombre: '',
    email: '',
    role: 'usuario',
    departamento: ''
  });
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    departamento: '',
    estado: ''
  });

  const fetchUsuarios = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Sesion no valida. Inicia sesion nuevamente.');
        setUsuarios([]);
        return;
      }
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [usuariosRes, departamentosRes] = await Promise.all([
        axios.get('http://localhost:3001/usuarios', config),
        axios.get('http://localhost:3001/departamentos')
      ]);
      setUsuarios(usuariosRes.data.data || []);
      setDepartamentos(departamentosRes.data.data || []);
    } catch (err) {
      console.error('Error cargando usuarios', err);
      if (err.response?.status === 401) {
        setError('Sesion expirada o no autorizada. Cierra sesion e inicia de nuevo.');
      } else {
        setError('No se pudieron cargar los usuarios.');
      }
      setUsuarios([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentRole(payload.role || null);
      } catch (e) {
        setCurrentRole(null);
      }
    }
    fetchUsuarios();
  }, []);

  const getEstadoClass = (activo) => (
    activo ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
  );

  const handleEditOpen = (user) => {
    setActionError(null);
    setEditingUser(user);
    setEditForm({
      nombre: user.nombre || '',
      email: user.email || '',
      role: user.role || 'usuario',
      departamento: user.departamento?._id || ''
    });
  };

  const handleEditSave = async () => {
    if (!editingUser) return;
    setSaving(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.put(
        `http://localhost:3001/usuarios/${editingUser._id}`,
        {
          nombre: editForm.nombre,
          email: editForm.email,
          role: editForm.role,
          departamento: editForm.departamento || null
        },
        config
      );
      const updated = res.data.data;
      setUsuarios((prev) => prev.map((u) => (u._id === updated._id ? updated : u)));
      setEditingUser(null);
    } catch (err) {
      console.error('Error actualizando usuario', err);
      setActionError(err.response?.data?.error || 'No se pudo actualizar el usuario.');
    } finally {
      setSaving(false);
    }
  };

  const handleBaja = async (user) => {
    if (!user?.activo) return;
    if (!window.confirm(`Dar de baja a ${user.email}?`)) return;
    setSaving(true);
    setActionError(null);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.patch(
        `http://localhost:3001/usuarios/${user._id}/baja`,
        {},
        config
      );
      const updated = res.data.data;
      setUsuarios((prev) => prev.map((u) => (u._id === updated._id ? updated : u)));
    } catch (err) {
      console.error('Error dando de baja', err);
      setActionError(err.response?.data?.error || 'No se pudo dar de baja el usuario.');
    } finally {
      setSaving(false);
    }
  };

  const filteredUsuarios = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return usuarios.filter((user) => {
      const matchesQuery = query
        ? user.email?.toLowerCase().includes(query) ||
          user.nombre?.toLowerCase().includes(query)
        : true;
      const matchesRole = filters.role ? user.role === filters.role : true;
      const deptoId = user.departamento?._id || user.departamento;
      const matchesDepto = filters.departamento ? deptoId === filters.departamento : true;
      const matchesEstado = filters.estado
        ? (filters.estado === 'activo' ? user.activo !== false : user.activo === false)
        : true;
      return matchesQuery && matchesRole && matchesDepto && matchesEstado;
    });
  }, [usuarios, filters]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Gestion de Usuarios</h1>
          <p className="mt-2 text-slate-500">Administra usuarios, roles y departamentos asignados.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/register"
            className="rounded-2xl bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
          >
            + Crear Usuario
          </Link>
          <button
            onClick={fetchUsuarios}
            disabled={loading}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {error}
        </div>
      )}

      {actionError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {editingUser && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Editar usuario</h2>
              <p className="text-sm text-slate-500">Actualiza los datos y guarda cambios.</p>
            </div>
            <button
              onClick={() => setEditingUser(null)}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Nombre</label>
              <input
                value={editForm.nombre}
                onChange={(e) => setEditForm((prev) => ({ ...prev, nombre: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
              <input
                value={editForm.email}
                onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Rol</label>
              <select
                value={editForm.role}
                onChange={(e) => setEditForm((prev) => ({ ...prev, role: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              >
                <option value="administrador">Administrador</option>
                <option value="oficialia">Oficialia</option>
                <option value="departamento">Departamento</option>
                <option value="usuario">Usuario</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Departamento</label>
              <select
                value={editForm.departamento}
                onChange={(e) => setEditForm((prev) => ({ ...prev, departamento: e.target.value }))}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3"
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

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleEditSave}
              disabled={saving}
              className="rounded-2xl bg-slate-900 px-5 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-white p-6 shadow">
        <div className="grid gap-4 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Buscar</label>
            <input
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
              placeholder="Buscar por nombre o email"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Rol</label>
            <select
              value={filters.role}
              onChange={(e) => setFilters((prev) => ({ ...prev, role: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              <option value="">Todos</option>
              <option value="administrador">Administrador</option>
              <option value="oficialia">Oficialia</option>
              <option value="departamento">Departamento</option>
              <option value="usuario">Usuario</option>
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Departamento</label>
            <select
              value={filters.departamento}
              onChange={(e) => setFilters((prev) => ({ ...prev, departamento: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              <option value="">Todos</option>
              {departamentos.map((depto) => (
                <option key={depto._id} value={depto._id}>
                  {depto.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Estado</label>
            <select
              value={filters.estado}
              onChange={(e) => setFilters((prev) => ({ ...prev, estado: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            >
              <option value="">Todos</option>
              <option value="activo">Activos</option>
              <option value="baja">Baja</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Usuarios Registrados</h2>
            <p className="text-sm text-slate-500">Total: {filteredUsuarios.length}</p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Cargando usuarios...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="p-4">Nombre</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Rol</th>
                  <th className="p-4">Departamento</th>
                  <th className="p-4">Creado</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsuarios.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-500">
                      No hay usuarios con esos filtros. Si acabas de cargar la base, ejecuta el seed o crea uno nuevo.
                    </td>
                  </tr>
                ) : (
                  filteredUsuarios.map((user) => (
                    <tr key={user._id} className="transition-colors hover:bg-slate-50">
                      <td className="p-4 font-medium text-slate-900">{user.nombre || '-'}</td>
                      <td className="p-4 text-slate-600">{user.email}</td>
                      <td className="p-4 text-slate-600">{user.role}</td>
                      <td className="p-4 text-slate-600">{user.departamento?.nombre || 'Sin asignar'}</td>
                      <td className="p-4 text-slate-500">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getEstadoClass(user.activo !== false)}`}>
                          {user.activo === false ? 'Baja' : 'Activo'}
                        </span>
                      </td>
                      <td className="p-4">
                        {currentRole === 'administrador' ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleEditOpen(user)}
                              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => handleBaja(user)}
                              disabled={saving || user.activo === false}
                              className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Dar de baja
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Sin permisos</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Usuarios;
