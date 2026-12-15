"use client";
import { useMemo, useState } from "react";
import { ALUMNOS, Alumno, INSTITUCION, COHORTE, HOY } from "@/lib/data";
import { fmtFechaLarga } from "@/lib/format";
import { useLiberados } from "@/lib/liberados";
import Dashboard from "@/components/Dashboard";
import Students from "@/components/Students";
import ConfirmLiberar from "@/components/Confirm";
import { TimonMark } from "@/components/Logo";

export default function Page() {
  const [tab, setTab] = useState<"dashboard" | "alumnos">("dashboard");
  const [division, setDivision] = useState<"Todas" | "5.º A" | "5.º B">("Todas");
  const { liberados, liberar, reset } = useLiberados();
  const [confirmar, setConfirmar] = useState<Alumno | null>(null);
  const [toast, setToast] = useState("");
  const [filtroAlumnos, setFiltroAlumnos] = useState("todos");
  const [tablaKey, setTablaKey] = useState(0);

  function ok() {
    if (!confirmar) return;
    liberar(confirmar.id);
    setToast(`Informe liberado. ${confirmar.nombre} ya puede verlo en su cuenta de Timon.`);
    setConfirmar(null);
    setTimeout(() => setToast(""), 3500);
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
              ? "Las preguntas que el colegio necesita responder para acompañar la decisión de sus alumnos."
              : "Revisá el informe y las respuestas de cada alumno, y liberá el informe cuando esté listo."}</p>
          </div>
          <div className="seg">
            {(["Todas", "5.º A", "5.º B"] as const).map((d) => (
              <button key={d} className={division === d ? "on" : ""} onClick={() => setDivision(d)}>{d === "Todas" ? "Todas las divisiones" : d}</button>
            ))}
          </div>
        </div>

        {tab === "dashboard"
          ? <Dashboard alumnos={alumnos} liberados={liberados} onGoStudents={irAlumnos} />
          : <Students key={tablaKey} alumnos={alumnos} liberados={liberados} filtroInicial={filtroAlumnos} onLiberar={setConfirmar} />}

        <div className="footer-note">
          Demo con datos simulados · Timon · timonear.com · <button onClick={reset}>Restablecer demo</button>
        </div>
      </main>

      {confirmar && <ConfirmLiberar alumno={confirmar} onCancel={() => setConfirmar(null)} onOk={ok} />}
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
