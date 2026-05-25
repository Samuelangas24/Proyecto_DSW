if (typeof global.crypto !== 'object') {
  global.crypto = require('crypto');
}
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Departamento = require('./models/Departamento');
const User = require('./models/User');
const Registro = require('./models/Registro');
const Turno = require('./models/Turno');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/oficialia';

const departamentosSeed = [
  { nombre: 'Direccion del Plantel', responsable: 'Direccion General', descripcion: 'Area directiva del plantel' },
  { nombre: 'Subdireccion Academica', responsable: 'Subdireccion Academica', descripcion: 'Control academico' },
  { nombre: 'Subdireccion de Planeacion y Vinculacion', responsable: 'Subdireccion de Planeacion', descripcion: 'Planeacion institucional' },
  { nombre: 'Subdireccion de Servicios Administrativos', responsable: 'Subdireccion Administrativa', descripcion: 'Servicios administrativos' },
  { nombre: 'Departamento de Sistemas y Computacion', responsable: 'Jefatura de Sistemas', descripcion: 'Carrera y soporte' },
  { nombre: 'Departamento de Ciencias de la Tierra', responsable: 'Jefatura de Ciencias de la Tierra', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Ciencias Economico-Administrativas', responsable: 'Jefatura Economico-Administrativa', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Ingenieria Industrial', responsable: 'Jefatura de Ingenieria Industrial', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Ingenieria Quimica y Bioquimica', responsable: 'Jefatura Quimica', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Ingenieria Electrica y Electronica', responsable: 'Jefatura Electrica', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Metal-Mecanica', responsable: 'Jefatura Metal-Mecanica', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Ciencias Basicas', responsable: 'Jefatura de Ciencias Basicas', descripcion: 'Carrera academica' },
  { nombre: 'Departamento de Servicios Escolares', responsable: 'Servicios Escolares', descripcion: 'Tramites estudiantiles' },
  { nombre: 'Departamento de Recursos Humanos', responsable: 'Recursos Humanos', descripcion: 'Gestion de personal' },
  { nombre: 'Departamento de Recursos Financieros', responsable: 'Recursos Financieros', descripcion: 'Gestion financiera' },
  { nombre: 'Departamento de Gestion Tecnologica y Vinculacion', responsable: 'Gestion Tecnologica', descripcion: 'Vinculacion institucional' },
  { nombre: 'Departamento de Desarrollo Academico', responsable: 'Desarrollo Academico', descripcion: 'Mejora academica' },
  { nombre: 'Centro de Computo', responsable: 'Centro de Computo', descripcion: 'Servicios de computo' }
];

const ensureUser = async ({ nombre, email, password, role, departamento }) => {
  const existing = await User.findOne({ email });
  if (existing) return existing;

  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({
    nombre,
    email,
    passwordHash,
    role,
    departamento: departamento || null
  });
};

const seed = async () => {
  await mongoose.connect(MONGO_URI);

  const deptMap = {};
  for (const dept of departamentosSeed) {
    let existing = await Departamento.findOne({ nombre: dept.nombre });
    if (!existing) {
      existing = await Departamento.create(dept);
    }
    deptMap[dept.nombre] = existing;
  }

  const admin = await ensureUser({
    nombre: 'Administrador',
    email: 'admin@local',
    password: 'admin123',
    role: 'administrador'
  });

  const oficialia = await ensureUser({
    nombre: 'Oficialia',
    email: 'oficialia@tec.local',
    password: 'demo123',
    role: 'oficialia'
  });

  await ensureUser({
    nombre: 'Analista Documental',
    email: 'analista@tec.local',
    password: 'demo123',
    role: 'usuario'
  });

  await ensureUser({
    nombre: 'Apoyo Oficialia',
    email: 'apoyo.oficialia@tec.local',
    password: 'demo123',
    role: 'oficialia'
  });

  await ensureUser({
    nombre: 'Jefatura Sistemas',
    email: 'jefatura.sistemas@tec.local',
    password: 'demo123',
    role: 'departamento',
    departamento: deptMap['Departamento de Sistemas y Computacion']?._id
  });

  await ensureUser({
    nombre: 'Servicios Escolares',
    email: 'servicios.escolares@tec.local',
    password: 'demo123',
    role: 'departamento',
    departamento: deptMap['Departamento de Servicios Escolares']?._id
  });

  await ensureUser({
    nombre: 'Jefatura Industrial',
    email: 'jefatura.industrial@tec.local',
    password: 'demo123',
    role: 'departamento',
    departamento: deptMap['Departamento de Ingenieria Industrial']?._id
  });

  await ensureUser({
    nombre: 'Jefatura Ciencias Basicas',
    email: 'jefatura.basicas@tec.local',
    password: 'demo123',
    role: 'departamento',
    departamento: deptMap['Departamento de Ciencias Basicas']?._id
  });

  const registrosCount = await Registro.countDocuments();
  const registrosObjetivo = 44;
  const registrosPorCrear = Math.max(0, registrosObjetivo - registrosCount);
  if (registrosPorCrear > 0) {
    const asuntos = [
      'Solicitud de informacion academica',
      'Entrega de constancia de estudios',
      'Registro de servicio social',
      'Solicitud de prorroga de beca',
      'Requerimiento de documentos fiscales',
      'Informe de actividades semestrales',
      'Actualizacion de plan de estudios',
      'Solicitud de apoyo para proyecto',
      'Entrega de reporte de laboratorio',
      'Solicitud de evaluacion docente',
      'Solicitud de constancia de no adeudo',
      'Validacion de plan de trabajo',
      'Requisicion de materiales',
      'Solicitud de baja temporal',
      'Entrega de informe de comision',
      'Aviso de mantenimiento de laboratorio',
      'Solicitud de sala para evento',
      'Actualizacion de inventario',
      'Reporte de incidentes de seguridad',
      'Solicitud de acceso a plataforma institucional'
    ];

    const remitentes = [
      'Direccion General',
      'Recursos Humanos',
      'Servicios Escolares',
      'Docente Juan Perez',
      'Estudiante Maria Lopez',
      'Departamento Academico',
      'Subdireccion Administrativa',
      'Comite de Vinculacion',
      'Coordinacion de Tutorias',
      'Departamento de Sistemas',
      'Biblioteca Central',
      'Consejo Academico',
      'Area de Mantenimiento',
      'Departamento de Finanzas',
      'Jefatura de Laboratorios'
    ];

    const descripciones = [
      'Documento de prueba para flujo de oficialia.',
      'Se solicita seguimiento antes del cierre de mes.',
      'Adjunta evidencia y listado de responsables.',
      'Requiere respuesta oficial por escrito.',
      'Coordinado con el area administrativa.',
      'Solicitud con prioridad media.',
      'Revisar anexos antes de turnar.',
      'Documento urgente por vencimiento.',
      'Incluye firma digital y sellos.',
      'Se requiere validacion de jefatura.'
    ];

    const observacionesTurno = [
      'Turno inicial de prueba.',
      'Revisar antes de dar cierre.',
      'Pendiente de respuesta del area.',
      'Se asigna seguimiento prioritario.',
      'Solicitar apoyo al responsable.'
    ];

    const estados = ['Recibido', 'Turnado', 'Atendido', 'Completado', 'Archivado'];
    const deptos = Object.values(deptMap);
    const year = new Date().getFullYear();

    const registros = [];
    for (let i = 0; i < registrosPorCrear; i += 1) {
      const index = registrosCount + i;
      const estado = estados[index % estados.length];
      const depto = deptos[index % deptos.length];
      const dias = (index % 18) + 1;
      const createdAt = new Date(Date.now() - dias * 24 * 60 * 60 * 1000);

      registros.push({
        folio: `TEC-${year}-${String(index + 1).padStart(3, '0')}`,
        remitente: remitentes[index % remitentes.length],
        asunto: asuntos[index % asuntos.length],
        descripcion: descripciones[index % descripciones.length],
        estado,
        departamentoAsignado: depto?._id || null,
        createdAt,
        updatedAt: createdAt
      });
    }

    const created = await Registro.insertMany(registros);

    const usuarioTurno = oficialia || admin;
    if (usuarioTurno) {
      const turnos = created
        .filter((doc) => doc.estado !== 'Recibido')
        .map((doc, idx) => ({
          documento: doc._id,
          usuario: usuarioTurno._id,
          estadoAnterior: 'Recibido',
          estadoNuevo: doc.estado,
          departamentoDestino: doc.departamentoAsignado || null,
          observaciones: observacionesTurno[idx % observacionesTurno.length]
        }));

      if (turnos.length > 0) {
        await Turno.insertMany(turnos);
      }
    }
  }

  console.log('Seed completado.');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Error en seed', err);
  process.exit(1);
});
