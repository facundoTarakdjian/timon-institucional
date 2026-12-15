// Datos simulados para la demo del Panel Institucional de Timon.
// Todo se genera de forma determinística (misma semilla = mismos datos).

export const INSTITUCION = "Institución ejemplo";
export const COHORTE = "5.º año · Ciclo 2026";
export const HOY = new Date("2026-12-15T12:00:00-03:00");

export const MODULOS = [
  "Bienvenida y consentimiento",
  "Punto de partida",
  "Estilo de pensamiento (Herrmann) I",
  "Estilo de pensamiento (Herrmann) II",
  "Intereses (RIASEC) I",
  "Intereses (RIASEC) II",
  "Inteligencias (Gardner) I",
  "Inteligencias (Gardner) II",
  "Personalidad (Millon) I",
  "Personalidad (Millon) II",
  "Proyectiva",
  "Exploración de carreras",
  "Cierre y claridad final",
];
export const TOTAL_MODULOS = MODULOS.length; // 13

export type Estado = "completado" | "en_curso" | "sin_iniciar";
export type NivelAlerta = "alta" | "media" | "baja";
export interface Alerta { tipo: string; nivel: NivelAlerta; detalle: string }
export interface CarreraMatch { nombre: string; area: string; compat: number; universidades: string[] }
export interface Respuesta { modulo: number; pregunta: string; respuesta: string }
export type EstadoDecision = "Carrera definida" | "Entre 2 o 3 opciones" | "Sigue explorando";
export type Plan = "Universidad" | "Estudiar y trabajar" | "Carrera terciaria" | "Estudiar en el exterior" | "Año sabático / no definido";
export const UNIV_PUBLICAS = ["UBA", "UNSAM", "UNLP"];
export const AREAS_STEM = ["Ingeniería y Tecnología", "Ciencias Exactas y Naturales"];
export const GRUPOS_AREA: Record<string, string> = {
  "Ingeniería y Tecnología": "STEM (Ingeniería y Exactas)",
  "Ciencias Exactas y Naturales": "STEM (Ingeniería y Exactas)",
  "Ciencias de la Salud": "Salud",
  "Economía y Negocios": "Negocios y Derecho",
  "Derecho y Ciencias Políticas": "Negocios y Derecho",
  "Diseño y Arquitectura": "Arte, Diseño y Comunicación",
  "Comunicación y Medios": "Arte, Diseño y Comunicación",
  "Ciencias Sociales y Humanidades": "Sociales y Educación",
  "Deporte y Actividad Física": "Deporte y Turismo",
  "Turismo y Gastronomía": "Deporte y Turismo",
};

export interface Alumno {
  id: string;
  nombre: string;
  apellido: string;
  division: "5.º A" | "5.º B";
  genero: "F" | "M";
  ideaInicial: string | null; // área que tenía en mente al empezar (null = no tenía idea)
  plan: Plan;
  primeraUniversidad: string | null;
  fuerteEnMateriaClave: boolean;
  estado: Estado;
  modulo: number; // módulos completados (0..13)
  inicio: Date | null;
  fin: Date | null;
  ultimaActividad: Date | null;
  horasActivas: number;
  consentimiento: boolean;
  claridadInicial: number | null;
  claridadFinal: number | null;
  decision: EstadoDecision | null;
  alertas: Alerta[];
  liberadoInicial: boolean;
  perfil: {
    areaPrincipal: string;
    areaSecundaria: string;
    riasec: Record<RiasecKey, number>;
    codigo: string;
    herrmann: Record<HerrmannKey, number>;
    gardner: string[];
    materias: string[];
    carreras: CarreraMatch[];
    universidades: string[];
    modalidad: string;
    sintesis: string;
  };
  respuestas: Respuesta[];
}

export type RiasecKey = "R" | "I" | "A" | "S" | "E" | "C";
export const RIASEC_NOMBRES: Record<RiasecKey, string> = {
  R: "Realista", I: "Investigador", A: "Artístico", S: "Social", E: "Emprendedor", C: "Convencional",
};
export type HerrmannKey = "A" | "B" | "C" | "D";
export const HERRMANN_NOMBRES: Record<HerrmannKey, string> = {
  A: "Analítico", B: "Organizado", C: "Interpersonal", D: "Creativo",
};

interface Area {
  nombre: string; riasec: string; herrmann: HerrmannKey[]; peso: number;
  carreras: string[]; materias: string[]; universidades: string[];
}

export const AREAS: Area[] = [
  { nombre: "Ingeniería y Tecnología", riasec: "IRC", herrmann: ["A", "B"], peso: 14,
    carreras: ["Ingeniería Informática", "Ingeniería Industrial", "Ciencia de Datos", "Ingeniería Civil", "Ingeniería Mecánica", "Ingeniería Biomédica"],
    materias: ["Matemática", "Física"], universidades: ["ITBA", "UBA", "UTDT", "Austral"] },
  { nombre: "Economía y Negocios", riasec: "ECI", herrmann: ["A", "B"], peso: 14,
    carreras: ["Administración de Empresas", "Economía", "Contador Público", "Marketing", "Negocios Digitales", "Finanzas"],
    materias: ["Matemática", "Economía"], universidades: ["UTDT", "UdeSA", "UCA", "UADE", "UBA"] },
  { nombre: "Ciencias de la Salud", riasec: "ISR", herrmann: ["A", "C"], peso: 12,
    carreras: ["Medicina", "Psicología", "Nutrición", "Kinesiología", "Odontología", "Enfermería"],
    materias: ["Biología", "Química"], universidades: ["UBA", "Austral", "UCA", "Favaloro"] },
  { nombre: "Derecho y Ciencias Políticas", riasec: "ESA", herrmann: ["B", "C"], peso: 9,
    carreras: ["Abogacía", "Relaciones Internacionales", "Ciencia Política"],
    materias: ["Historia", "Lengua y Literatura"], universidades: ["UBA", "UTDT", "UCA", "Austral", "UdeSA"] },
  { nombre: "Diseño y Arquitectura", riasec: "ARI", herrmann: ["D", "B"], peso: 8,
    carreras: ["Arquitectura", "Diseño Gráfico", "Diseño UX/UI", "Diseño Industrial", "Diseño de Indumentaria"],
    materias: ["Arte", "Matemática"], universidades: ["UBA", "Universidad de Palermo", "UTDT"] },
  { nombre: "Comunicación y Medios", riasec: "AES", herrmann: ["D", "C"], peso: 7,
    carreras: ["Comunicación Social", "Publicidad", "Producción Audiovisual", "Periodismo"],
    materias: ["Lengua y Literatura", "Arte"], universidades: ["Austral", "UdeSA", "Universidad de Palermo", "UBA"] },
  { nombre: "Ciencias Sociales y Humanidades", riasec: "SAI", herrmann: ["C", "D"], peso: 6,
    carreras: ["Ciencias de la Educación", "Sociología", "Psicopedagogía", "Historia", "Filosofía"],
    materias: ["Historia", "Filosofía"], universidades: ["UBA", "UCA", "UNSAM"] },
  { nombre: "Ciencias Exactas y Naturales", riasec: "IRA", herrmann: ["A", "D"], peso: 5,
    carreras: ["Biotecnología", "Ciencias Ambientales", "Física", "Química", "Matemática Aplicada"],
    materias: ["Biología", "Química", "Matemática"], universidades: ["UBA", "UNSAM", "ITBA"] },
  { nombre: "Deporte y Actividad Física", riasec: "RSE", herrmann: ["C", "B"], peso: 4,
    carreras: ["Profesorado de Educación Física", "Gestión Deportiva", "Licenciatura en Alto Rendimiento"],
    materias: ["Educación Física", "Biología"], universidades: ["UADE", "Universidad de Palermo", "UBA"] },
  { nombre: "Turismo y Gastronomía", riasec: "ESC", herrmann: ["C", "B"], peso: 3,
    carreras: ["Hotelería", "Turismo", "Gastronomía"],
    materias: ["Geografía", "Inglés"], universidades: ["UADE", "Universidad de Palermo", "UCA"] },
];

export const MATERIA_CLAVE: Record<string, string> = {
  "Ingeniería y Tecnología": "Matemática", "Economía y Negocios": "Matemática", "Ciencias de la Salud": "Biología",
  "Derecho y Ciencias Políticas": "Lengua y Literatura", "Diseño y Arquitectura": "Arte", "Comunicación y Medios": "Lengua y Literatura",
  "Ciencias Sociales y Humanidades": "Historia", "Ciencias Exactas y Naturales": "Química", "Deporte y Actividad Física": "Educación Física",
  "Turismo y Gastronomía": "Inglés",
};
const P_FUERTE: Record<string, number> = {
  "Ingeniería y Tecnología": 0.5, "Economía y Negocios": 0.42, "Ciencias de la Salud": 0.62, "Derecho y Ciencias Políticas": 0.75,
  "Diseño y Arquitectura": 0.7, "Comunicación y Medios": 0.8, "Ciencias Sociales y Humanidades": 0.7, "Ciencias Exactas y Naturales": 0.6,
  "Deporte y Actividad Física": 0.9, "Turismo y Gastronomía": 0.6,
};
const TODAS_MATERIAS = ["Matemática", "Física", "Química", "Biología", "Historia", "Geografía", "Lengua y Literatura", "Inglés", "Arte", "Economía", "Filosofía", "Educación Física"];
const PESO_GENERO: Record<"F" | "M", Record<string, number>> = {
  F: { "Ingeniería y Tecnología": 0.45, "Ciencias Exactas y Naturales": 0.8, "Ciencias de la Salud": 1.5, "Comunicación y Medios": 1.3, "Ciencias Sociales y Humanidades": 1.6, "Diseño y Arquitectura": 1.3, "Deporte y Actividad Física": 0.5 },
  M: { "Ingeniería y Tecnología": 1.6, "Ciencias Exactas y Naturales": 1.1, "Ciencias de la Salud": 0.65, "Ciencias Sociales y Humanidades": 0.5, "Deporte y Actividad Física": 1.6, "Economía y Negocios": 1.15 },
};

const NOMBRES_F = ["Sofía", "Valentina", "Martina", "Catalina", "Julieta", "Camila", "Lucía", "Agustina", "Josefina", "Delfina", "Emilia", "Victoria", "Malena", "Paula", "Florencia", "Milagros", "Bianca", "Olivia", "Clara", "Abril", "Pilar", "Renata", "Trinidad", "Manuela", "Isabella", "Juana", "Lola", "Guadalupe", "Mora", "Candela"];
const NOMBRES_M = ["Santiago", "Mateo", "Tomás", "Benjamín", "Joaquín", "Lautaro", "Felipe", "Nicolás", "Juan Cruz", "Bautista", "Facundo", "Ignacio", "Lucas", "Thiago", "Agustín", "Franco", "Valentín", "Bruno", "Manuel", "Federico", "Gonzalo", "Pedro", "Ramiro", "Simón", "Dante", "Julián", "Martín", "Lorenzo", "Ezequiel", "Máximo"];
const APELLIDOS = ["González", "Rodríguez", "Fernández", "López", "Martínez", "García", "Pérez", "Romero", "Sosa", "Álvarez", "Torres", "Ruiz", "Ramírez", "Flores", "Acosta", "Benítez", "Medina", "Herrera", "Aguirre", "Pereyra", "Gutiérrez", "Giménez", "Molina", "Silva", "Castro", "Rojas", "Ortiz", "Núñez", "Luna", "Juárez", "Cabrera", "Ríos", "Ferreyra", "Godoy", "Morales", "Domínguez", "Moreno", "Peralta", "Vega", "Carrizo", "Quiroga", "Ponce", "Vera", "Ledesma", "Iglesias", "Ibarra", "Etchegaray", "Bianchi", "Rossi", "Mancini", "Lombardi", "Costa", "Olivera", "Bravo", "Paz", "Arias", "Campos", "Figueroa", "Navarro", "Sánchez"];

const GARDNER = ["Lógico-matemática", "Lingüística", "Interpersonal", "Intrapersonal", "Espacial", "Corporal-kinestésica", "Musical", "Naturalista"];
const GARDNER_POR_AREA: Record<string, string[]> = {
  "Ingeniería y Tecnología": ["Lógico-matemática", "Espacial"],
  "Economía y Negocios": ["Lógico-matemática", "Interpersonal"],
  "Ciencias de la Salud": ["Interpersonal", "Naturalista"],
  "Derecho y Ciencias Políticas": ["Lingüística", "Interpersonal"],
  "Diseño y Arquitectura": ["Espacial", "Intrapersonal"],
  "Comunicación y Medios": ["Lingüística", "Musical"],
  "Ciencias Sociales y Humanidades": ["Intrapersonal", "Lingüística"],
  "Ciencias Exactas y Naturales": ["Naturalista", "Lógico-matemática"],
  "Deporte y Actividad Física": ["Corporal-kinestésica", "Interpersonal"],
  "Turismo y Gastronomía": ["Interpersonal", "Corporal-kinestésica"],
};

// ---------- RNG determinístico ----------
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261215);
const r = (a: number, b: number) => a + rnd() * (b - a);
const ri = (a: number, b: number) => Math.floor(r(a, b + 1));
const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
function pickWeighted<T extends { peso: number; nombre?: string }>(arr: T[], excluir?: T, mult?: Record<string, number>): T {
  const pool = arr.filter((x) => x !== excluir);
  const w = (x: T) => x.peso * (mult?.[x.nombre ?? ""] ?? 1);
  const tot = pool.reduce((s, x) => s + w(x), 0);
  let n = rnd() * tot;
  for (const x of pool) { n -= w(x); if (n <= 0) return x; }
  return pool[pool.length - 1];
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ---------- Banco de preguntas ----------
const LIKERT = ["Nada", "Poco", "Algo", "Bastante", "Mucho"];
const PREGUNTAS: { modulo: number; pregunta: string; tipo: "likert" | "abierta" | "opcion" | "claridad"; opciones?: string[] }[] = [
  { modulo: 1, pregunta: "¿Cómo te sentís al empezar este proceso?", tipo: "opcion", opciones: ["Con curiosidad", "Ansioso/a", "Tranquilo/a", "Con presión", "Entusiasmado/a"] },
  { modulo: 2, pregunta: "Del 0 al 10, ¿qué tan claro tenés qué vas a estudiar?", tipo: "claridad" },
  { modulo: 2, pregunta: "¿Qué carreras estás considerando hoy?", tipo: "abierta" },
  { modulo: 2, pregunta: "¿Quiénes influyen más en tu decisión?", tipo: "opcion", opciones: ["Mi familia", "Amigos", "Profesores", "Redes sociales", "Nadie en particular"] },
  { modulo: 3, pregunta: "Cuando tenés que resolver un problema, ¿preferís analizar datos antes de actuar?", tipo: "likert" },
  { modulo: 4, pregunta: "¿Disfrutás planificar y organizar los detalles de un proyecto?", tipo: "likert" },
  { modulo: 4, pregunta: "¿Te entusiasma imaginar ideas nuevas aunque no sepas cómo hacerlas?", tipo: "likert" },
  { modulo: 5, pregunta: "¿Cuánto te atrae investigar cómo funcionan las cosas?", tipo: "likert" },
  { modulo: 5, pregunta: "¿Cuánto te atrae ayudar o enseñar a otras personas?", tipo: "likert" },
  { modulo: 6, pregunta: "Si pudieras pasar un día en cualquier trabajo, ¿cuál elegirías y por qué?", tipo: "abierta" },
  { modulo: 7, pregunta: "¿En qué materias sentís que te va mejor sin tanto esfuerzo?", tipo: "abierta" },
  { modulo: 8, pregunta: "¿Te resulta fácil entender lo que sienten los demás?", tipo: "likert" },
  { modulo: 9, pregunta: "¿Preferís trabajar solo/a o en equipo?", tipo: "opcion", opciones: ["Solo/a", "En equipo", "Depende de la tarea"] },
  { modulo: 10, pregunta: "¿Cómo reaccionás ante situaciones nuevas o inciertas?", tipo: "opcion", opciones: ["Me adapto rápido", "Necesito tiempo", "Me generan ansiedad", "Me motivan"] },
  { modulo: 11, pregunta: "Imaginate dentro de 10 años un día cualquiera. Describilo.", tipo: "abierta" },
  { modulo: 12, pregunta: "De las carreras sugeridas, ¿cuál te sorprendió más?", tipo: "abierta" },
  { modulo: 13, pregunta: "Del 0 al 10, ¿qué tan claro tenés ahora qué vas a estudiar?", tipo: "claridad" },
  { modulo: 13, pregunta: "¿Qué te llevás de este proceso?", tipo: "abierta" },
];

const TRABAJO_IDEAL: Record<string, string[]> = {
  "Ingeniería y Tecnología": ["En una empresa de tecnología armando una app, me gusta crear cosas que usen muchas personas.", "En una planta industrial viendo cómo mejorar procesos."],
  "Economía y Negocios": ["En una startup, para ver cómo se arma un negocio desde cero.", "En un banco o fondo de inversión, me interesan los mercados."],
  "Ciencias de la Salud": ["En un hospital, acompañando a un médico en la guardia.", "En un consultorio de psicología, me interesa entender a las personas."],
  "Derecho y Ciencias Políticas": ["En un estudio de abogados o en un juzgado.", "En una embajada o en un organismo internacional."],
  "Diseño y Arquitectura": ["En un estudio de arquitectura diseñando una casa.", "En una agencia de diseño haciendo la identidad de una marca."],
  "Comunicación y Medios": ["En un set de filmación o en una productora.", "En una agencia de publicidad armando una campaña."],
  "Ciencias Sociales y Humanidades": ["En una escuela, enseñando.", "En una ONG trabajando en proyectos sociales."],
  "Ciencias Exactas y Naturales": ["En un laboratorio investigando algo nuevo.", "En un parque nacional estudiando el ambiente."],
  "Deporte y Actividad Física": ["Con un equipo profesional como preparador físico.", "En un club organizando torneos."],
  "Turismo y Gastronomía": ["En un hotel grande o en un crucero.", "En la cocina de un restaurante."],
};
const FUTURO = [
  "Me levanto temprano, voy a un lugar donde trabajo con gente que me cae bien y resuelvo problemas distintos todos los días.",
  "Vivo en otro país, trabajo en algo que me apasiona y viajo bastante.",
  "Tengo mi propio emprendimiento y manejo mis horarios.",
  "Trabajo en un equipo grande, aprendo cosas nuevas y siento que lo que hago sirve.",
  "No me lo imagino muy claro todavía, pero quiero algo que no sea rutinario.",
];
const LLEVO = [
  "Me ayudó a ordenar lo que me gusta y descubrir carreras que no conocía.",
  "Ahora tengo 2 o 3 opciones concretas para ir a ver.",
  "Confirmé lo que pensaba, pero con más fundamentos.",
  "Me sirvió para hablar con mis viejos con más información.",
  "Todavía tengo dudas, pero sé por dónde seguir buscando.",
];

function sintesis(nombre: string, a1: Area, a2: Area, codigo: string, g: string[]): string {
  return `${nombre} muestra un perfil ${codigo.split("").map((k) => RIASEC_NOMBRES[k as RiasecKey].toLowerCase()).slice(0, 2).join("-")}, con mayor afinidad por el área de ${a1.nombre} y un interés complementario en ${a2.nombre}. Se destacan sus inteligencias ${g[0].toLowerCase()} y ${g[1].toLowerCase()}. Se recomienda profundizar en las carreras de mayor compatibilidad, visitar las universidades sugeridas y conversar con profesionales del área antes de la inscripción.`;
}

const PESO_UNIV: Record<string, number> = { UBA: 3.2, UTDT: 1.2, Austral: 1, UCA: 1, UdeSA: 0.9, ITBA: 1, UADE: 0.8, UNSAM: 0.8, UNLP: 0.6 };
function primeraOpcion(us: string[]): string {
  const tot = us.reduce((s, u) => s + (PESO_UNIV[u] ?? 0.7), 0);
  let n = rnd() * tot;
  for (const u of us) { n -= PESO_UNIV[u] ?? 0.7; if (n <= 0) return u; }
  return us[0];
}

// ---------- Generación ----------
function generar(): Alumno[] {
  const N = 60;
  // Estados: 42 completados (70 %), 14 en curso, 4 sin iniciar
  const estados: Estado[] = shuffle([
    ...Array(42).fill("completado"), ...Array(14).fill("en_curso"), ...Array(4).fill("sin_iniciar"),
  ]);
  const nombresF = shuffle(NOMBRES_F), nombresM = shuffle(NOMBRES_M), apellidos = shuffle(APELLIDOS);
  // Cupos de área principal por género (30 y 30), para una distribución realista
  const cupo = (c: [string, number][]) => shuffle(c.flatMap(([n, k]) => Array(k).fill(n) as string[]));
  const areasF = cupo([["Ciencias de la Salud", 7], ["Economía y Negocios", 5], ["Ciencias Sociales y Humanidades", 4], ["Comunicación y Medios", 4], ["Diseño y Arquitectura", 3], ["Derecho y Ciencias Políticas", 3], ["Ingeniería y Tecnología", 2], ["Ciencias Exactas y Naturales", 1], ["Turismo y Gastronomía", 1]]);
  const planes = cupo([["Universidad", 38], ["Estudiar y trabajar", 11], ["Carrera terciaria", 4], ["Estudiar en el exterior", 3], ["Año sabático / no definido", 4]]) as Plan[];
  const areasM = cupo([["Ingeniería y Tecnología", 8], ["Economía y Negocios", 7], ["Derecho y Ciencias Políticas", 3], ["Ciencias de la Salud", 3], ["Deporte y Actividad Física", 3], ["Ciencias Exactas y Naturales", 2], ["Diseño y Arquitectura", 2], ["Comunicación y Medios", 1], ["Turismo y Gastronomía", 1]]);
  const alumnos: Alumno[] = [];

  for (let i = 0; i < N; i++) {
    const fem = i % 2 === 0;
    const nombre = fem ? nombresF[Math.floor(i / 2)] : nombresM[Math.floor(i / 2)];
    const apellido = apellidos[i];
    const estado = estados[i];
    const genero: "F" | "M" = fem ? "F" : "M";
    const a1 = AREAS.find((x) => x.nombre === (fem ? areasF : areasM)[Math.floor(i / 2)])!;
    const a2 = pickWeighted(AREAS, a1, PESO_GENERO[genero]);
    const xIdea = rnd();
    const ideaInicial: string | null = xIdea < 0.44 ? null : xIdea < 0.64 ? a1.nombre : pick(AREAS.filter((x) => x !== a1)).nombre;
    const fuerteEnMateriaClave = rnd() < P_FUERTE[a1.nombre];
    const plan = planes[i];

    // RIASEC
    const riasec: Record<RiasecKey, number> = { R: ri(20, 50), I: ri(20, 50), A: ri(20, 50), S: ri(20, 50), E: ri(20, 50), C: ri(20, 50) };
    a1.riasec.split("").forEach((k, idx) => (riasec[k as RiasecKey] += [40, 28, 14][idx]));
    a2.riasec.split("").forEach((k, idx) => (riasec[k as RiasecKey] += [16, 8, 4][idx]));
    (Object.keys(riasec) as RiasecKey[]).forEach((k) => (riasec[k] = clamp(riasec[k], 10, 100)));
    const codigo = (Object.keys(riasec) as RiasecKey[]).sort((x, y) => riasec[y] - riasec[x]).slice(0, 3).join("");

    const herrmann: Record<HerrmannKey, number> = { A: ri(15, 30), B: ri(15, 30), C: ri(15, 30), D: ri(15, 30) };
    herrmann[a1.herrmann[0]] += 22; herrmann[a1.herrmann[1]] += 10; herrmann[a2.herrmann[0]] += 6;
    const hs = Object.values(herrmann).reduce((s, v) => s + v, 0);
    (Object.keys(herrmann) as HerrmannKey[]).forEach((k) => (herrmann[k] = Math.round((herrmann[k] / hs) * 100)));

    const g = [...GARDNER_POR_AREA[a1.nombre]];
    const extra = shuffle(GARDNER.filter((x) => !g.includes(x)))[0];
    const gardner = [g[0], g[1], extra];

    const clave = MATERIA_CLAVE[a1.nombre];
    const materias = Array.from(new Set([
      ...(fuerteEnMateriaClave ? [clave] : []),
      pick(TODAS_MATERIAS.filter((m) => m !== clave)),
      pick(a2.materias.filter((m) => m !== clave).length ? a2.materias.filter((m) => m !== clave) : ["Inglés"]),
    ]));

    // Carreras: 4 del área principal, 2 de la secundaria
    const c1 = shuffle(a1.carreras).slice(0, 4), c2 = shuffle(a2.carreras).slice(0, 2);
    let compat = ri(88, 96);
    const carreras: CarreraMatch[] = [...c1.slice(0, 2), c2[0], ...c1.slice(2), c2[1]].filter(Boolean).map((c) => {
      const area = a1.carreras.includes(c) ? a1 : a2;
      const m: CarreraMatch = { nombre: c, area: area.nombre, compat, universidades: shuffle(area.universidades).slice(0, 3) };
      compat -= ri(2, 6);
      return m;
    });
    const universidades = Array.from(new Set(carreras.slice(0, 3).flatMap((c) => c.universidades))).slice(0, 4);

    // Fechas y avance
    let modulo = 0, inicio: Date | null = null, fin: Date | null = null, ult: Date | null = null, horas = 0;
    if (estado !== "sin_iniciar") {
      inicio = addDays(new Date("2026-10-19T10:00:00-03:00"), ri(0, 32));
      if (estado === "completado") {
        modulo = TOTAL_MODULOS;
        fin = addDays(inicio, ri(8, 28));
        if (fin > HOY) fin = addDays(HOY, -ri(1, 4));
        ult = fin;
        horas = r(2.1, 3.6);
      } else {
        modulo = ri(2, 11);
        const diasDesde = Math.round((HOY.getTime() - inicio.getTime()) / 86400000);
        ult = addDays(HOY, -ri(1, Math.min(17, Math.max(1, diasDesde - 2))));
        if (ult < inicio) ult = addDays(inicio, 1);
        horas = (modulo / TOTAL_MODULOS) * r(2.2, 3.4);
      }
    }

    const consentimiento = estado === "sin_iniciar" ? rnd() < 0.5 : rnd() < 0.9;
    const claridadInicial = modulo >= 2 ? clamp(Math.round(r(1, 5.5)), 0, 10) : null;
    let claridadFinal: number | null = null, decision: EstadoDecision | null = null;
    if (estado === "completado" && claridadInicial !== null) {
      claridadFinal = clamp(claridadInicial + ri(2, 6), 0, 10);
      if (rnd() < 0.08) claridadFinal = clamp(claridadInicial + ri(0, 1), 0, 10);
      decision = claridadFinal >= 9 ? "Carrera definida" : claridadFinal >= 7 ? "Entre 2 o 3 opciones" : "Sigue explorando";
    }

    // Respuestas en crudo
    const respuestas: Respuesta[] = [];
    for (const p of PREGUNTAS) {
      if (p.modulo > modulo) continue;
      let resp = "";
      if (p.tipo === "likert") resp = pick(LIKERT.slice(1));
      else if (p.pregunta.startsWith("¿Quiénes influyen")) { const x = rnd(); resp = x < 0.42 ? "Mi familia" : x < 0.58 ? "Nadie en particular" : x < 0.73 ? "Profesores" : x < 0.87 ? "Amigos" : "Redes sociales"; }
      else if (p.tipo === "opcion") resp = pick(p.opciones!);
      else if (p.tipo === "claridad") resp = String(p.modulo === 2 ? claridadInicial : claridadFinal);
      else if (p.modulo === 2) resp = ideaInicial === null ? "No tengo idea todavía." : `${pick(AREAS.find((x) => x.nombre === ideaInicial)!.carreras)}, tal vez algo más.`;
      else if (p.modulo === 6) resp = pick(TRABAJO_IDEAL[a1.nombre]);
      else if (p.modulo === 7) resp = materias.join(", ") + ".";
      else if (p.modulo === 11) resp = pick(FUTURO);
      else if (p.modulo === 12) resp = `${carreras[2].nombre}, no la tenía en el radar.`;
      else if (p.modulo === 13) resp = pick(LLEVO);
      respuestas.push({ modulo: p.modulo, pregunta: p.pregunta, respuesta: resp });
    }

    alumnos.push({
      id: `A${String(i + 1).padStart(3, "0")}`,
      nombre, apellido, division: i < 30 ? "5.º A" : "5.º B",
      genero, ideaInicial, plan, fuerteEnMateriaClave,
      primeraUniversidad: plan === "Estudiar en el exterior" ? "Universidad en el exterior" : plan === "Carrera terciaria" ? "Instituto terciario" : primeraOpcion(carreras[0].universidades),
      estado, modulo, inicio, fin, ultimaActividad: ult, horasActivas: horas,
      consentimiento, claridadInicial, claridadFinal, decision,
      alertas: [], liberadoInicial: false,
      perfil: {
        areaPrincipal: a1.nombre, areaSecundaria: a2.nombre, riasec, codigo, herrmann, gardner, materias,
        carreras, universidades,
        modalidad: pick(["Presencial", "Presencial", "Presencial", "Híbrida", "Híbrida", "A distancia"]),
        sintesis: sintesis(nombre, a1, a2, codigo, gardner),
      },
      respuestas,
    });
  }

  // ---------- Alertas ----------
  const completados = alumnos.filter((a) => a.estado === "completado");
  // Indicadores de malestar en la Proyectiva (2 alumnos)
  shuffle(completados).slice(0, 2).forEach((a) =>
    a.alertas.push({ tipo: "Señales de malestar emocional", nivel: "alta", detalle: "Respuestas de la Proyectiva con indicadores de angustia frente al futuro. Sugerimos una conversación con el equipo de orientación." }));
  completados.filter((a) => (a.claridadFinal ?? 10) <= 5).forEach((a) =>
    a.alertas.push({ tipo: "Baja claridad al finalizar", nivel: "alta", detalle: `Terminó el proceso con claridad ${a.claridadFinal}/10. Conviene una devolución acompañada del informe.` }));
  shuffle(completados.filter((a) => a.alertas.length === 0)).slice(0, 2).forEach((a) =>
    a.alertas.push({ tipo: "Respondió muy rápido", nivel: "media", detalle: "Tiempos de respuesta muy por debajo del promedio en Personalidad. Revisar la consistencia antes de liberar el informe." }));
  alumnos.filter((a) => a.estado === "en_curso").forEach((a) => {
    const dias = Math.round((HOY.getTime() - a.ultimaActividad!.getTime()) / 86400000);
    if (dias >= 10) a.alertas.push({ tipo: `Inactivo hace ${dias} días`, nivel: "media", detalle: `Se frenó en el módulo ${a.modulo + 1}/${TOTAL_MODULOS} (${MODULOS[a.modulo]}). Un recordatorio desde el colegio suele reactivar el avance.` });
  });
  alumnos.filter((a) => a.estado !== "sin_iniciar" && !a.consentimiento).forEach((a) =>
    a.alertas.push({ tipo: "Falta consentimiento familiar", nivel: "baja", detalle: "El alumno avanza, pero la familia todavía no firmó el consentimiento. El informe no puede liberarse sin él." }));
  alumnos.filter((a) => a.estado === "sin_iniciar").forEach((a) =>
    a.alertas.push({ tipo: "No inició el proceso", nivel: "media", detalle: "Todavía no ingresó a la plataforma. Verificar que haya recibido el acceso." }));

  // Informes ya liberados: ~60 % de los completados sin alertas altas y con consentimiento
  shuffle(completados.filter((a) => a.consentimiento && !a.alertas.some((x) => x.nivel === "alta")))
    .slice(0, 24).forEach((a) => (a.liberadoInicial = true));

  return alumnos.sort((x, y) => x.apellido.localeCompare(y.apellido, "es"));
}

export const ALUMNOS: Alumno[] = generar();
