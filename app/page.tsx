"use client";
import { useEffect, useMemo, useState } from "react";
import { ALUMNOS, Alumno, INSTITUCION, COHORTE, HOY } from "@/lib/data";
import { fmtFechaLarga } from "@/lib/format";
import Dashboard from "@/components/Dashboard";
import Students from "@/components/Students";
import StudentDrawer from "@/components/StudentDrawer";
import { TimonMark } from "@/components/Logo";

const KEY = "timon-demo-liberados";
const inicial = () => new Set(ALUMNOS.filter((a) => a.liberadoInicial).map((a) => a.id));

export default function Page() {
  const [tab, setTab] = useState<"dashboard" | "alumnos">("dashboard");
  const [division, setDivision] = useState<"Todas" | "5.º A" | "5.º B">("Todas");
  const [liberados, setLiberados] = useState<Set<string>>(inicial);
  const [abierto, setAbierto] = useState<Alumno | null>(null);
  const [confirmar, setConfirmar] = useState<Alumno | null>(null);
  const [toast, setToast] = useState("");
  const [filtroAlumnos, setFiltroAlumnos] = useState("todos");
  const [tablaKey, setTablaKey] = useState(0);

  useEffect(() => {
    try { const s = localStorage.getItem(KEY); if (s) setLiberados(new Set(JSON.parse(s))); } catch {}
  }, []);
  function guardar(s: Set<string>) {
    setLiberados(s);
    try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch {}
  }
  function liberar() {
    if (!confirmar) return;
    const s = new Set(liberados); s.add(confirmar.id); guardar(s);
    setToast(`Informe liberado. ${confirmar.nombre} ya puede verlo en su cuenta de Timon.`);
    setConfirmar(null);
    setTimeout(() => setToast(""), 3500);
  }
  function reset() {
    try { localStorage.removeItem(KEY); } catch {}
    setLiberados(inicial());
  }

  const alumnos = useMemo(() => division === "Todas" ? ALUMNOS : ALUMNOS.filter((a) => a.division === division), [division]);
  const pendientes = alumnos.filter((a) => a.estado === "completado" && a.consentimiento && !liberados.has(a.id)).length;

  function irAlumnos(f?: string) { setFiltroAlumnos(f ?? "todos"); setTablaKey((k) => k + 1); setTab("alumnos"); window.scrollTo({ top: 0 }); }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-row">
            <div className="brand">
              <TimonMark size={34} />
              <span className="word">Timon</span>
              <span className="sep" />
              <span className="inst">{INSTITUCION}<small>Panel institucional · {COHORTE}</small></span>
            </div>
            <div className="top-meta">
              <span>Actualizado al {fmtFechaLarga(HOY)}</span>
              <span className="avatar">EO</span>
            </div>
          </div>
          <nav className="tabs">
            <button className={`tab ${tab === "dashboard" ? "active" : ""}`} onClick={() => setTab("dashboard")}>Resumen del curso</button>
            <button className={`tab ${tab === "alumnos" ? "active" : ""}`} onClick={() => irAlumnos()}>
              Avance por alumno {pendientes > 0 && <span className="count">{pendientes}</span>}
            </button>
          </nav>
        </div>
      </header>

      <main className="main">
        <div className="page-head">
          <div>
            <div className="eyebrow">{tab === "dashboard" ? "Conclusiones" : "Seguimiento individual"}</div>
            <h1>{tab === "dashboard" ? "¿Cómo viene el proceso de orientación?" : "Avance de cada alumno"}</h1>
            <p>{tab === "dashboard"
              ? "Una mirada del curso para acompañar mejor la decisión de cada alumno."
              : "Revisá el informe de cada alumno y liberalo cuando esté listo."}</p>
          </div>
          <div className="seg">
            {(["Todas", "5.º A", "5.º B"] as const).map((d) => (
              <button key={d} className={division === d ? "on" : ""} onClick={() => setDivision(d)}>{d === "Todas" ? "Todas las divisiones" : d}</button>
            ))}
          </div>
        </div>

        {tab === "dashboard"
          ? <Dashboard alumnos={alumnos} liberados={liberados} onOpen={setAbierto} onGoStudents={irAlumnos} />
          : <Students key={tablaKey} alumnos={alumnos} liberados={liberados} filtroInicial={filtroAlumnos} onOpen={setAbierto} onLiberar={setConfirmar} />}

        <div className="footer-note">
          Demo con datos simulados · Timon · timonear.com · <button onClick={reset}>Restablecer demo</button>
        </div>
      </main>

      {abierto && <StudentDrawer key={abierto.id} alumno={abierto} liberados={liberados} onClose={() => setAbierto(null)} onLiberar={setConfirmar} />}

      {confirmar && (
        <>
          <div className="overlay top" onClick={() => setConfirmar(null)} />
          <div className="modal" role="alertdialog" aria-modal="true">
            <span className="pill ocean">Liberar informe</span>
            <h3>¿Estás seguro?</h3>
            <p>Vas a liberar el informe de <b style={{ color: "var(--navy)" }}>{confirmar.nombre} {confirmar.apellido}</b>. Le va a llegar una notificación y va a poder verlo en su cuenta de Timon. Esta acción no se puede deshacer.</p>
            <div className="row">
              <button className="btn lg" onClick={() => setConfirmar(null)}>Cancelar</button>
              <button className="btn primary lg" onClick={liberar} autoFocus>Sí, liberar</button>
            </div>
          </div>
        </>
      )}

      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
