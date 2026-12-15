"use client";
import { useEffect, useState } from "react";
import { ALUMNOS, MODULOS, TOTAL_MODULOS } from "@/lib/data";
import { fmtFechaLarga } from "@/lib/format";
import Gate from "./Gate";
import ViewBar from "./ViewBar";

export default function RespuestasView({ id }: { id: string }) {
  const a = ALUMNOS.find((x) => x.id === id);
  const [ok, setOk] = useState(false);
  useEffect(() => { if (a) document.title = `${a.nombre} ${a.apellido} · Respuestas · Timon`; }, [a]);
  if (!a) return <div className="gate-page"><div className="card pw"><h3>Alumno no encontrado</h3></div></div>;
  if (!ok) return <Gate titulo={`Respuestas de ${a.nombre} ${a.apellido}`} detalle="Las respuestas en crudo son información sensible del alumno. Ingresá la contraseña del equipo de orientación para verlas." onOk={() => setOk(true)} />;
  const done = a.estado === "completado";
  return (
    <>
      <ViewBar a={a} vista="respuestas" />
      <div className="raw-wrap">
        <div className="eyebrow">Preguntas y respuestas en crudo</div>
        <h1 style={{ margin: "4px 0 6px", fontSize: 28, letterSpacing: "-.025em" }}>{a.nombre} {a.apellido}</h1>
        <p className="muted" style={{ margin: 0 }}>Tal como las respondió en la plataforma, sin procesar.</p>

        <div className="grid g-kpi" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginTop: 18 }}>
          <div className="card kpi"><div className="label">Avance</div><div className="value" style={{ fontSize: 22 }}>{done ? TOTAL_MODULOS : a.modulo}/{TOTAL_MODULOS}</div><div className="foot">{done ? "Proceso completo" : `En curso · ${MODULOS[a.modulo]}`}</div></div>
          <div className="card kpi"><div className="label">Inicio</div><div className="value" style={{ fontSize: 18 }}>{fmtFechaLarga(a.inicio)}</div></div>
          <div className="card kpi"><div className="label">Última actividad</div><div className="value" style={{ fontSize: 18 }}>{fmtFechaLarga(a.ultimaActividad)}</div></div>
          <div className="card kpi"><div className="label">Claridad para decidir</div><div className="value" style={{ fontSize: 22 }}>{a.claridadInicial ?? "—"}{a.claridadFinal !== null ? ` → ${a.claridadFinal}` : ""}<small>/10</small></div></div>
        </div>

        {a.alertas.length > 0 && (
          <div className="card" style={{ background: "var(--terra-tint)", borderColor: "var(--terra-soft)", marginTop: 14, padding: 16 }}>
            {a.alertas.map((al, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginTop: i ? 10 : 0 }}>
                <span className={`dot ${al.nivel}`} />
                <div><b>{al.tipo}</b> <span className="mono" style={{ fontSize: 11, textTransform: "uppercase" }}>· prioridad {al.nivel}</span><div style={{ fontSize: 13 }}>{al.detalle}</div></div>
              </div>
            ))}
          </div>
        )}

        {MODULOS.map((m, i) => {
          const rs = a.respuestas.filter((r) => r.modulo === i + 1);
          const pend = i + 1 > a.modulo;
          return (
            <div className={`raw-mod ${pend ? "pend" : ""}`} key={i}>
              <div className="hd">
                <div><span className="mono" style={{ fontSize: 12, color: "var(--terra)", fontWeight: 600 }}>MÓDULO {i + 1}/{TOTAL_MODULOS}</span> <b style={{ marginLeft: 6 }}>{m}</b></div>
                {pend ? <span className="pill no">Sin responder</span> : <span className="pill ok">Respondido</span>}
              </div>
              {!pend && (rs.length ? rs.map((r, j) => (
                <div className="qa" key={j}><div className="q">{r.pregunta}</div><div className="a">{r.respuesta}</div></div>
              )) : <div className="qa"><div className="q">Ejercicios interactivos (sin texto libre). Resultados incluidos en el informe.</div></div>)}
            </div>
          );
        })}
      </div>
    </>
  );
}
