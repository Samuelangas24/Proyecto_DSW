import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';

const getDepartamentoNombre = (registro) => (
  registro.departamentoAsignado?.nombre ||
  registro.departamento?.nombre ||
  registro.departamento ||
  'Sin asignar'
);

const normalizeEstado = (estado) => (
  (estado || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
);

const CERRADO_ESTADOS = new Set(['atendido', 'completado', 'archivado']);

const createEmptyFilters = () => ({
  folio: '',
  estadoDocumento: '',
  departamento: '',
  desde: '',
  hasta: '',
  soloAbiertos: false
});

const formatLocalDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const buildFiltersFromParams = (search) => {
  const params = new URLSearchParams(search);
  const nextFilters = createEmptyFilters();
  nextFilters.folio = params.get('folio') || '';
  nextFilters.estadoDocumento = params.get('estado') || params.get('estadoDocumento') || '';
  nextFilters.departamento = params.get('departamento') || '';
  nextFilters.desde = params.get('desde') || '';
  nextFilters.hasta = params.get('hasta') || '';

  const abiertosParam = (params.get('abiertos') || '').toLowerCase();
  nextFilters.soloAbiertos = abiertosParam === '1' || abiertosParam === 'true' || abiertosParam === 'si';

  const context = (params.get('context') || '').toLowerCase();
  if (context === 'incidencias' || context === 'urgentes' || context === 'proximos') {
    const dias = context === 'incidencias' ? 5 : 3;
    if (!nextFilters.hasta) {
      const date = new Date();
      date.setDate(date.getDate() - dias);
      nextFilters.hasta = formatLocalDateInput(date);
    }
    nextFilters.soloAbiertos = true;
    if (context === 'proximos' && !nextFilters.desde) {
      const date = new Date();
      date.setDate(date.getDate() - (dias + 1));
      nextFilters.desde = formatLocalDateInput(date);
    }
  }

  if (context === 'pendientes-archivo') {
    nextFilters.estadoDocumento = nextFilters.estadoDocumento || 'Atendido';
  }

  return nextFilters;
};

const getEstadoBadgeClass = (estado) => {
  switch (normalizeEstado(estado)) {
    case 'recibido':
      return 'bg-emerald-100 text-emerald-700';
    case 'turnado':
      return 'bg-amber-100 text-amber-700';
    case 'en atencion':
    case 'en proceso':
      return 'bg-sky-100 text-sky-700';
    case 'atendido':
      return 'bg-blue-100 text-blue-700';
    case 'completado':
      return 'bg-indigo-100 text-indigo-700';
    case 'archivado':
      return 'bg-slate-200 text-slate-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

const Reportes = () => {
  const [stats, setStats] = useState(null);
  const [registros, setRegistros] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(createEmptyFilters);
  const location = useLocation();
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, registrosRes, departamentosRes] = await Promise.all([
        axios.get('http://localhost:3001/reportes'),
        axios.get('http://localhost:3001/bandeja', { params: { limite: 1000 } }),
        axios.get('http://localhost:3001/departamentos')
      ]);
      setStats(statsRes.data.data);
      setRegistros(registrosRes.data.data || []);
      setDepartamentos(departamentosRes.data.data || []);
    } catch (err) {
      console.error('Error cargando reportes', err);
      setStats(null);
      setRegistros([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!location.search) {
      setFilters(createEmptyFilters());
      return;
    }
    setFilters(buildFiltersFromParams(location.search));
  }, [location.search]);

  const filteredData = useMemo(() => {
    return registros.filter((registro) => {
      const fecha = new Date(registro.createdAt || registro.fecha);
      const deptoId = registro.departamentoAsignado?._id || registro.departamentoAsignado || '';
      const matchesFolio = filters.folio
        ? registro.folio?.toLowerCase().includes(filters.folio.toLowerCase())
        : true;
      const matchesEstado = filters.estadoDocumento ? registro.estado === filters.estadoDocumento : true;
      const matchesDepto = filters.departamento ? deptoId === filters.departamento : true;
      const matchesDesde = filters.desde ? fecha >= new Date(filters.desde) : true;
      const matchesHasta = filters.hasta ? fecha <= new Date(`${filters.hasta}T23:59:59`) : true;
      const matchesAbiertos = filters.soloAbiertos
        ? !CERRADO_ESTADOS.has(normalizeEstado(registro.estado))
        : true;
      return matchesFolio && matchesEstado && matchesDepto && matchesDesde && matchesHasta && matchesAbiertos;
    });
  }, [registros, filters]);

  const estadoCounts = useMemo(() => {
    return registros.reduce((acc, registro) => {
      const estado = registro.estado || 'Desconocido';
      acc[estado] = (acc[estado] || 0) + 1;
      return acc;
    }, {});
  }, [registros]);

  const estados = useMemo(() => Object.keys(estadoCounts).sort(), [estadoCounts]);

  const exportRows = () => filteredData.map((registro) => ({
    folio: registro.folio || 'N/A',
    remitente: registro.remitente || 'N/A',
    asunto: registro.asunto || 'N/A',
    estado: registro.estado || 'N/A',
    departamento: getDepartamentoNombre(registro),
    fecha: registro.createdAt ? new Date(registro.createdAt).toLocaleDateString('es-ES') : 'N/A'
  }));

  const descargarCSV = () => {
    const rows = exportRows();
    if (rows.length === 0) {
      alert('No hay datos para descargar');
      return;
    }

    const headers = ['Folio', 'Remitente', 'Asunto', 'Estado', 'Departamento', 'Fecha'];
    const csvRows = rows.map((row) => [
      row.folio,
      row.remitente,
      row.asunto,
      row.estado,
      row.departamento,
      row.fecha
    ].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','));

    const blob = new Blob([[headers.join(','), ...csvRows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reportes-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const descargarTXT = () => {
    const rows = exportRows();
    if (rows.length === 0) {
      alert('No hay datos para descargar');
      return;
    }

    let contenido = 'REPORTE DE DOCUMENTOS\n';
    contenido += '='.repeat(80) + '\n';
    contenido += `Fecha: ${new Date().toLocaleDateString('es-ES')}\n`;
    contenido += `Total de registros: ${rows.length}\n`;
    contenido += '='.repeat(80) + '\n\n';

    rows.forEach((row, index) => {
      contenido += `${index + 1}. Folio: ${row.folio}\n`;
      contenido += `   Remitente: ${row.remitente}\n`;
      contenido += `   Asunto: ${row.asunto}\n`;
      contenido += `   Estado: ${row.estado}\n`;
      contenido += `   Departamento: ${row.departamento}\n`;
      contenido += `   Fecha: ${row.fecha}\n`;
      contenido += '-'.repeat(80) + '\n\n';
    });

    const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-documentos-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const descargarJSON = () => {
    const rows = exportRows();
    if (rows.length === 0) {
      alert('No hay datos para descargar');
      return;
    }

    const data = {
      generadoEl: new Date().toISOString(),
      filtros: filters,
      total: rows.length,
      estadisticas: stats,
      documentos: rows
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-dsw-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reportes y Analisis</h1>
          <p className="mt-2 text-slate-500">Visualiza, filtra y descarga estadisticas del sistema.</p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="rounded-3xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <StatCard title="Total" value={stats?.total || registros.length} color="bg-emerald-500" iconClass="fa-solid fa-layer-group" />
        <StatCard title="Recibidos" value={estadoCounts.Recibido || stats?.byEstado?.Recibido || 0} color="bg-sky-500" iconClass="fa-solid fa-inbox" />
        <StatCard title="Turnados" value={estadoCounts.Turnado || stats?.byEstado?.Turnado || 0} color="bg-amber-500" iconClass="fa-solid fa-paper-plane" />
        <StatCard title="Archivados" value={estadoCounts.Archivado || stats?.byEstado?.Archivado || 0} color="bg-slate-700" iconClass="fa-solid fa-box-open" />
      </div>

      <div className="grid gap-4 rounded-3xl bg-white p-6 shadow lg:grid-cols-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Folio</label>
          <input
            value={filters.folio}
            onChange={(e) => setFilters((prev) => ({ ...prev, folio: e.target.value }))}
            className="w-full rounded-3xl border border-slate-200 px-4 py-3"
            placeholder="Buscar folio"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Desde</label>
          <input
            type="date"
            value={filters.desde}
            onChange={(e) => setFilters((prev) => ({ ...prev, desde: e.target.value }))}
            className="w-full rounded-3xl border border-slate-200 px-4 py-3"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Hasta</label>
          <input
            type="date"
            value={filters.hasta}
            onChange={(e) => setFilters((prev) => ({ ...prev, hasta: e.target.value }))}
            className="w-full rounded-3xl border border-slate-200 px-4 py-3"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Departamento</label>
          <select
            value={filters.departamento}
            onChange={(e) => setFilters((prev) => ({ ...prev, departamento: e.target.value }))}
            className="w-full rounded-3xl border border-slate-200 px-4 py-3"
          >
            <option value="">Todos</option>
            {departamentos.map((depto) => <option key={depto._id} value={depto._id}>{depto.nombre}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Estado</label>
          <select
            value={filters.estadoDocumento}
            onChange={(e) => setFilters((prev) => ({ ...prev, estadoDocumento: e.target.value }))}
            className="w-full rounded-3xl border border-slate-200 px-4 py-3"
          >
            <option value="">Todos</option>
            {estados.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Seguimiento</label>
          <label className="flex items-center gap-3 rounded-3xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
            <input
              type="checkbox"
              className="h-4 w-4 accent-slate-900"
              checked={filters.soloAbiertos}
              onChange={(e) => setFilters((prev) => ({ ...prev, soloAbiertos: e.target.checked }))}
            />
            Solo abiertos
          </label>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Resultados del Reporte</h2>
            <p className="text-sm text-slate-500">Total de registros: {filteredData.length}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => {
                setFilters(createEmptyFilters());
                if (location.search) {
                  navigate('/reportes', { replace: true });
                }
              }}
              className="rounded-3xl border border-slate-200 px-5 py-3 text-slate-700 hover:bg-slate-50"
            >
              Limpiar Filtros
            </button>
            <button onClick={descargarCSV} className="rounded-3xl bg-emerald-600 px-5 py-3 text-white hover:bg-emerald-700">CSV</button>
            <button onClick={descargarTXT} className="rounded-3xl bg-red-600 px-5 py-3 text-white hover:bg-red-700">TXT</button>
            <button onClick={descargarJSON} className="rounded-3xl bg-slate-800 px-5 py-3 text-white hover:bg-slate-900">JSON</button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Cargando datos...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="p-4">Folio</th>
                  <th className="p-4">Fecha</th>
                  <th className="p-4">Remitente</th>
                  <th className="p-4">Asunto</th>
                  <th className="p-4">Departamento</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Dias</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-6 text-center text-slate-500">No hay registros que coincidan con los filtros.</td>
                  </tr>
                ) : (
                  filteredData.map((row) => (
                    <tr key={row._id || row.folio} className="transition-colors hover:bg-slate-50">
                      <td className="p-4 font-medium text-slate-900">{row.folio}</td>
                      <td className="p-4 text-slate-500">{new Date(row.createdAt || row.fecha).toLocaleDateString()}</td>
                      <td className="p-4">{row.remitente}</td>
                      <td className="max-w-[22rem] truncate p-4">{row.asunto}</td>
                      <td className="p-4">{getDepartamentoNombre(row)}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          getEstadoBadgeClass(row.estado)
                        }`}>
                          {row.estado}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500">{Math.max(0, Math.floor((new Date() - new Date(row.createdAt || row.fecha)) / (1000 * 60 * 60 * 24)))}</td>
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

export default Reportes;
