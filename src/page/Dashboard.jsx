import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';

const atendidoStates = new Set(['atendido', 'completado']);
const cerradoStates = new Set(['atendido', 'completado', 'archivado']);
const DIAS_ALERTA = 3;
const DIAS_RETRASO = 5;

const formatLocalDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getFechaDiasAtras = (dias) => {
  const date = new Date();
  date.setDate(date.getDate() - dias);
  return formatLocalDateInput(date);
};

const normalizeEstado = (estado) => (
  (estado || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
);

const getEstadoBadgeClass = (estado, overdue) => {
  if (overdue) return 'bg-rose-100 text-rose-700';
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

const getDiasTranscurridos = (fecha) => {
  if (!fecha) return 0;
  const diff = Date.now() - new Date(fecha).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
};

const startOfWeek = (date) => {
  const d = new Date(date);
  const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d;
};

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    registrados: 0,
    pendientes: 0,
    enProceso: 0,
    turno: 0,
    atendidos: 0,
    archivados: 0,
    promedioAtencion: 'N/A',
    proximosVencimientos: 0
  });
  const [indicadores, setIndicadores] = useState({
    pendientes: 0,
    enProceso: 0,
    cerrados: 0
  });
  const [incidencias, setIncidencias] = useState({
    retrasados: 0,
    pendientesArchivo: 0
  });
  const [weeklyCompliance, setWeeklyCompliance] = useState({
    current: 0,
    previous: 0,
    delta: 0,
    currentClosed: 0,
    currentTotal: 0
  });
  const [incidenciasDetalle, setIncidenciasDetalle] = useState({
    retrasados: [],
    proximos: [],
    pendientesArchivo: []
  });
  const [proximosMensaje, setProximosMensaje] = useState('');
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [topDepartamentos, setTopDepartamentos] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [searchRecent, setSearchRecent] = useState('');
  const [pageRecent, setPageRecent] = useState(1);
  const [error, setError] = useState(null);

  const fetchDashboard = async () => {
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      const [reportesRes, bandejaRes, departamentosRes] = await Promise.all([
        axios.get('http://localhost:3001/reportes', config),
        axios.get('http://localhost:3001/bandeja', { ...config, params: { limite: 1000 } }),
        axios.get('http://localhost:3001/departamentos', config)
      ]);

      const registros = bandejaRes.data.data || [];
      const departamentos = departamentosRes.data.data || [];
      const total = reportesRes.data.data?.total || registros.length;

      const counts = registros.reduce((acc, doc) => {
        const estado = normalizeEstado(doc.estado);
        acc[estado] = (acc[estado] || 0) + 1;
        return acc;
      }, {});

      const docsAtendidos = registros.filter((doc) => atendidoStates.has(normalizeEstado(doc.estado)));
      const avgDias = docsAtendidos.length
        ? docsAtendidos.reduce((sum, doc) => sum + getDiasTranscurridos(doc.createdAt), 0) / docsAtendidos.length
        : 0;

      const retrasadosDocs = registros.filter((doc) => {
        const dias = getDiasTranscurridos(doc.createdAt);
        return !cerradoStates.has(normalizeEstado(doc.estado)) && dias >= DIAS_RETRASO;
      });

      const retrasados = retrasadosDocs.length;

      const proximosDocs = registros.filter((doc) => {
        const dias = getDiasTranscurridos(doc.createdAt);
        return !cerradoStates.has(normalizeEstado(doc.estado)) && dias >= DIAS_ALERTA && dias < DIAS_RETRASO;
      });

      const proximos = proximosDocs.length;
      let proximosTexto = 'Sin vencimientos cercanos';
      if (proximosDocs.length > 0) {
        const restantes = proximosDocs.map((doc) => {
          const dias = getDiasTranscurridos(doc.createdAt);
          return Math.max(1, DIAS_RETRASO - dias);
        });
        const min = Math.min(...restantes);
        const max = Math.max(...restantes);
        proximosTexto = min === max ? `Vencen en ${min} dias` : `Vencen en ${min}-${max} dias`;
      }

      const pendientesArchivoDocs = registros.filter((doc) => normalizeEstado(doc.estado) === 'atendido');
      const pendientesArchivo = pendientesArchivoDocs.length;

      const deptoCounts = registros.reduce((acc, doc) => {
        if (!atendidoStates.has(normalizeEstado(doc.estado))) return acc;
        const nombre = doc.departamentoAsignado?.nombre || 'Sin asignar';
        acc[nombre] = (acc[nombre] || 0) + 1;
        return acc;
      }, {});

      let topDeptos = Object.entries(deptoCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
        .map(([nombre, atendidos]) => ({ nombre, atendidos }));

      if (topDeptos.length === 0 && departamentos.length > 0) {
        topDeptos = departamentos.slice(0, 4).map((d) => ({ nombre: d.nombre, atendidos: 0 }));
      }

      const ordenados = [...registros].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const recent = ordenados.slice(0, 5).map((doc) => {
        const dias = getDiasTranscurridos(doc.createdAt);
        const overdue = !cerradoStates.has(normalizeEstado(doc.estado)) && dias >= DIAS_RETRASO;
        return {
          folio: doc.folio,
          fecha: doc.createdAt,
          remitente: doc.remitente,
          asunto: doc.asunto,
          estado: doc.estado,
          overdue
        };
      });

      const tareas = ordenados
        .filter((doc) => !cerradoStates.has(normalizeEstado(doc.estado)))
        .map((doc) => {
          const dias = getDiasTranscurridos(doc.createdAt);
          const restante = DIAS_RETRASO - dias;
          const status = restante <= 0 ? 'Urgente' : restante <= 1 ? 'Media' : 'Baja';
          const due = restante <= 0
            ? (Math.abs(restante) === 0 ? 'Vence hoy' : `Vencio hace ${Math.abs(restante)} dias`)
            : `Vence en ${restante} dias`;
          const prioridad = status === 'Urgente' ? 0 : status === 'Media' ? 1 : 2;
          return {
            id: doc._id || doc.folio,
            title: `Revisar folio ${doc.folio}`,
            due,
            status,
            prioridad,
            restante
          };
        })
        .sort((a, b) => {
          if (a.prioridad !== b.prioridad) return a.prioridad - b.prioridad;
          return a.restante - b.restante;
        })
        .slice(0, 3);

      const enProcesoCount = (counts['en atencion'] || 0) + (counts['en proceso'] || 0);
      const atendidosCount = (counts.atendido || 0) + (counts.completado || 0);
      const cerradosCount = atendidosCount + (counts.archivado || 0);
      const pendientesCount = counts.recibido || 0;
      const procesoTotal = (counts.turnado || 0) + enProcesoCount;
      const porcentajePendientes = total ? Math.round((pendientesCount / total) * 100) : 0;
      const porcentajeProceso = total ? Math.round((procesoTotal / total) * 100) : 0;
      const porcentajeCerrados = total ? Math.round((cerradosCount / total) * 100) : 0;

      setStats({
        registrados: total,
        pendientes: counts.recibido || 0,
        enProceso: enProcesoCount,
        turno: counts.turnado || 0,
        atendidos: atendidosCount,
        archivados: counts.archivado || 0,
        promedioAtencion: avgDias ? `${avgDias.toFixed(1)} dias` : 'N/A',
        proximosVencimientos: proximos
      });
      setIndicadores({
        pendientes: porcentajePendientes,
        enProceso: porcentajeProceso,
        cerrados: porcentajeCerrados
      });
      setIncidencias({ retrasados, pendientesArchivo });
      const weekStart = startOfWeek(new Date());
      const weekEnd = addDays(weekStart, 7);
      const prevWeekStart = addDays(weekStart, -7);
      const prevWeekEnd = weekStart;

      const calcCompliance = (start, end) => {
        const items = registros.filter((doc) => {
          const fecha = new Date(doc.createdAt || doc.fecha);
          return fecha >= start && fecha < end;
        });
        const closed = items.filter((doc) => cerradoStates.has(normalizeEstado(doc.estado)));
        const percentage = items.length ? Math.round((closed.length / items.length) * 100) : 0;
        return { percentage, total: items.length, closed: closed.length };
      };

      const currentWeek = calcCompliance(weekStart, weekEnd);
      const previousWeek = calcCompliance(prevWeekStart, prevWeekEnd);

      setWeeklyCompliance({
        current: currentWeek.percentage,
        previous: previousWeek.percentage,
        delta: currentWeek.percentage - previousWeek.percentage,
        currentClosed: currentWeek.closed,
        currentTotal: currentWeek.total
      });
      setIncidenciasDetalle({
        retrasados: retrasadosDocs.slice(0, 6).map((doc) => ({
          id: doc._id || doc.folio,
          folio: doc.folio,
          remitente: doc.remitente,
          dias: getDiasTranscurridos(doc.createdAt)
        })),
        proximos: proximosDocs.slice(0, 4).map((doc) => ({
          id: doc._id || doc.folio,
          folio: doc.folio,
          remitente: doc.remitente,
          dias: Math.max(1, DIAS_RETRASO - getDiasTranscurridos(doc.createdAt))
        })),
        pendientesArchivo: pendientesArchivoDocs.slice(0, 4).map((doc) => ({
          id: doc._id || doc.folio,
          folio: doc.folio,
          remitente: doc.remitente,
          dias: getDiasTranscurridos(doc.createdAt)
        }))
      });
      setProximosMensaje(proximosTexto);
      setTopDepartamentos(topDeptos);
      setRecentDocuments(recent);
      setTasks(tareas);
    } catch (err) {
      console.error('Error cargando dashboard', err);
      setError('No se pudieron cargar los datos del dashboard.');
      setTopDepartamentos([]);
      setRecentDocuments([]);
      setTasks([]);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const filteredRecent = useMemo(() => {
    const query = searchRecent.trim().toLowerCase();
    if (!query) return recentDocuments;
    return recentDocuments.filter((doc) => {
      return doc.folio?.toLowerCase().includes(query) || doc.remitente?.toLowerCase().includes(query);
    });
  }, [recentDocuments, searchRecent]);

  const Math_ceil = Math.ceil;
  const totalPagesRecent = Math.max(1, Math_ceil(filteredRecent.length / 10));
  const paginatedRecent = useMemo(() => {
    const start = (pageRecent - 1) * 10;
    return filteredRecent.slice(start, start + 10);
  }, [filteredRecent, pageRecent]);

  const incidenciasQuery = `/reportes?context=incidencias&abiertos=1&hasta=${getFechaDiasAtras(DIAS_RETRASO)}`;
  const proximosQuery = `/reportes?context=proximos&abiertos=1`;
  const urgentesQuery = `/reportes?context=urgentes&abiertos=1&hasta=${getFechaDiasAtras(DIAS_ALERTA)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-2 text-slate-600">Vista general de la gestion documental para Oficialia.</p>
          {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        </div>
        <div className="flex flex-wrap gap-3" />
      </div>

      <div className="grid gap-6 lg:grid-cols-6">
        <Link to="/bandeja" className="transition hover:-translate-y-1 hover:shadow-lg rounded-3xl block">
          <StatCard title="Documentos Registrados" value={stats.registrados} color="bg-emerald-500" iconClass="fa-solid fa-file-lines" />
        </Link>
        <Link to="/bandeja?estado=Recibido" className="transition hover:-translate-y-1 hover:shadow-lg rounded-3xl block">
          <StatCard title="Pendientes" value={stats.pendientes} color="bg-amber-500" iconClass="fa-solid fa-hourglass-half" />
        </Link>
        <Link to="/bandeja?estado=En Proceso" className="transition hover:-translate-y-1 hover:shadow-lg rounded-3xl block">
          <StatCard title="En Proceso" value={stats.enProceso} color="bg-sky-500" iconClass="fa-solid fa-spinner" />
        </Link>
        <Link to="/bandeja?estado=Turnado" className="transition hover:-translate-y-1 hover:shadow-lg rounded-3xl block">
          <StatCard title="Turnos Abiertos" value={stats.turno} color="bg-cyan-500" iconClass="fa-solid fa-arrows-rotate" />
        </Link>
        <Link to="/bandeja?estado=Atendido" className="transition hover:-translate-y-1 hover:shadow-lg rounded-3xl block">
          <StatCard title="Atendidos" value={stats.atendidos} color="bg-indigo-500" iconClass="fa-solid fa-clipboard-check" />
        </Link>
        <Link to="/bandeja?estado=Archivado" className="transition hover:-translate-y-1 hover:shadow-lg rounded-3xl block">
          <StatCard title="Archivados" value={stats.archivados} color="bg-slate-700" iconClass="fa-solid fa-box-archive" />
        </Link>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <div className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Resumen de Gestion</h2>
                <p className="mt-1 text-sm text-slate-500">Un vistazo a los principales indicadores de proceso.</p>
              </div>
              <div className="rounded-3xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700">Promedio atencion: {stats.promedioAtencion}</div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                  <span>Pendientes</span>
                  <span className="font-semibold text-slate-900">{indicadores.pendientes}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-amber-500" style={{ width: `${indicadores.pendientes}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                  <span>En proceso</span>
                  <span className="font-semibold text-slate-900">{indicadores.enProceso}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-sky-500" style={{ width: `${indicadores.enProceso}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
                  <span>Cerrados</span>
                  <span className="font-semibold text-slate-900">{indicadores.cerrados}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${indicadores.cerrados}%` }} />
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-3xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">Cumplimiento semanal</p>
                  <p className="mt-1 text-sm text-slate-600">{weeklyCompliance.currentClosed}/{weeklyCompliance.currentTotal} cerrados</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-semibold text-slate-900">{weeklyCompliance.current}%</p>
                  <p className={`text-xs ${weeklyCompliance.delta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {weeklyCompliance.delta >= 0 ? '+' : ''}{weeklyCompliance.delta}% vs semana pasada
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Top Departamentos Atendidos</h2>
                <p className="text-xs text-slate-400">Atendidos + completados</p>
              </div>
            </div>
            {topDepartamentos.length === 0 ? (
              <p className="text-sm text-slate-500">Sin departamentos para mostrar.</p>
            ) : (
              <div className="space-y-3">
                {topDepartamentos.map((dept) => (
                  <div key={dept.nombre} className="flex items-center justify-between rounded-3xl border border-slate-100 px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{dept.nombre}</p>
                      <p className="text-xs text-slate-500">Documentos atendidos</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">{dept.atendidos}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-6">
          <Link
            to={incidenciasQuery}
            aria-label="Ver reporte de incidencias"
            className="block rounded-3xl bg-white p-6 shadow transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-rose-200"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Incidencias</h2>
                <p className="text-sm font-semibold text-rose-600">Seguimiento inmediato</p>
              </div>
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">{incidencias.retrasados} Retrasados</span>
            </div>
            <p className="text-sm leading-6 text-slate-600">Documentos abiertos con {DIAS_RETRASO} dias o mas sin cierre. Prioriza el seguimiento para evitar retrasos en los turnos.</p>
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Proximos vencimientos</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{stats.proximosVencimientos}</p>
                <p className="mt-1 text-xs text-slate-500">{proximosMensaje}</p>
                {incidenciasDetalle.proximos.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {incidenciasDetalle.proximos.map((doc) => (
                      <Link
                        key={doc.id}
                        to={proximosQuery}
                        className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        <span>{doc.folio}</span>
                        <span>{doc.dias} dias</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-400">Sin documentos por vencer.</p>
                )}
              </div>
              {incidenciasDetalle.retrasados.length > 0 && (
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Retrasos ({incidencias.retrasados})</p>
                  <div className="mt-3 space-y-2">
                    {incidenciasDetalle.retrasados.map((doc) => (
                      <Link
                        key={doc.id}
                        to={incidenciasQuery}
                        className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        <span>{doc.folio}</span>
                        <span>{doc.dias} dias</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Link>

          <Link
            to={urgentesQuery}
            aria-label="Ver reporte de tareas urgentes"
            className="block rounded-3xl bg-white p-6 shadow transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Tareas Urgentes</h2>
              <span className="text-xs text-slate-400">Prioridad</span>
            </div>
            <p className="text-sm text-slate-500">Documentos abiertos con {DIAS_ALERTA} dias o mas sin cierre.</p>
            {tasks.length === 0 ? (
              <p className="text-sm text-slate-500">No hay tareas pendientes.</p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="rounded-3xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-900">{task.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{task.due}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        task.status === 'Urgente'
                          ? 'bg-rose-100 text-rose-700'
                          : task.status === 'Media'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-slate-100 text-slate-700'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Link>
        </aside>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Ultimos Documentos</h2>
            <p className="text-sm text-slate-500">Actualiza el estado o turna documentos desde la bandeja.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              value={searchRecent}
              onChange={(e) => setSearchRecent(e.target.value)}
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm"
              placeholder="Buscar folio o remitente"
            />
            <Link to="/bandeja" className="inline-flex items-center rounded-2xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 transition">Abrir Bandeja</Link>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="p-3">Folio</th>
                <th className="p-3">Remitente</th>
                <th className="p-3">Asunto</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRecent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">No hay documentos recientes.</td>
                </tr>
              ) : (
                paginatedRecent.map((doc) => (
                  <tr key={doc.folio} className="transition-colors hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-900">{doc.folio}</td>
                    <td className="p-3 text-slate-500">{doc.remitente}</td>
                    <td className="max-w-[20rem] truncate p-3">{doc.asunto}</td>
                    <td className="p-3">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        getEstadoBadgeClass(doc.estado, doc.overdue)
                      }`}>
                        {doc.estado}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500">{doc.fecha ? new Date(doc.fecha).toLocaleString() : '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="text-sm text-slate-500">Pagina {pageRecent} de {totalPagesRecent}</div>
          <div className="flex gap-2">
            <button
              onClick={() => setPageRecent((p) => Math.max(1, p - 1))}
              disabled={pageRecent === 1}
              className="rounded-xl border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              onClick={() => setPageRecent((p) => Math.min(totalPagesRecent, p + 1))}
              disabled={pageRecent === totalPagesRecent}
              className="rounded-xl border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
