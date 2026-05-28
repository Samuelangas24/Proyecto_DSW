import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose, onLogout }) => {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payloadBase64 = token.split('.')[1];
        const decodedJson = atob(payloadBase64);
        const decoded = JSON.parse(decodedJson);
        setUserRole(decoded.role);
      } catch (e) {
        console.error('Error decodificando token', e);
      }
    }
  }, []);

  const linkClass = ({ isActive }) => (
    `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
      isActive ? 'bg-sky-100 text-sky-900 shadow-sm' : 'text-slate-600 hover:bg-white/80 hover:text-slate-950'
    }`
  );

  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-full w-[19rem] max-w-[86vw] flex-col overflow-hidden border-r border-white/70 bg-white/85 text-slate-900 shadow-2xl shadow-slate-900/15 backdrop-blur-2xl transition-transform duration-300 ease-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex items-start justify-between gap-4 border-b border-sky-100/80 p-6">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-sky-700">Instituto Educativo Innovacion</p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950">Sistema de Oficialia</h2>
          <p className="mt-1 text-xs text-slate-500">Panel administrativo</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-sky-100 bg-white/70 text-xl leading-none text-slate-600 shadow-sm transition hover:bg-white hover:text-slate-950"
        >
          x
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-6 text-sm">
        <div className="space-y-1">
          <p className="px-4 pb-2 text-[10px] uppercase tracking-[0.2em] text-slate-500">Navegacion</p>
          <NavLink to="/" onClick={onClose} className={linkClass}>
            <span>Inicio</span>
          </NavLink>
          {(userRole === 'administrador' || userRole === 'oficialia') && (
            <NavLink to="/registro" onClick={onClose} className={linkClass}>
              <span>Nuevo Registro</span>
            </NavLink>
          )}
          <NavLink to="/bandeja" onClick={onClose} className={linkClass}>
            <span>Bandeja de Entrada</span>
          </NavLink>
          <NavLink to="/reportes" onClick={onClose} className={linkClass}>
            <span>Reportes</span>
          </NavLink>
        </div>

        {userRole === 'administrador' && (
          <div className="mt-6 space-y-1">
            <p className="px-4 pb-2 text-[10px] uppercase tracking-[0.2em] text-slate-500">Administracion</p>
            <NavLink to="/departamentos" onClick={onClose} className={linkClass}>
              <span>Departamentos</span>
            </NavLink>
            <NavLink to="/usuarios" onClick={onClose} className={linkClass}>
              <span>Gestion Usuarios</span>
            </NavLink>
            <NavLink to="/register" onClick={onClose} className={linkClass}>
              <span>Crear Usuario</span>
            </NavLink>
          </div>
        )}
      </nav>

      <div className="space-y-3 border-t border-sky-100/80 bg-sky-50/70 px-6 py-4 text-xs text-slate-500">
        <div>
          <p className="font-semibold text-slate-800">Rol actual</p>
          <p>{userRole ? userRole.toUpperCase() : 'INVITADO'}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Cerrar Sesion
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
