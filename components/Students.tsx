"use client";
import { useMemo, useState } from "react";
import { Alumno, MODULOS, TOTAL_MODULOS, HOY } from "@/lib/data";
import { fmtFecha, dias } from "@/lib/format";

type Props = {
  alumnos: Alumno[];
  liberados: Set<string>;
  filtroInicial: string;
  onLiberar: (a: Alumno) => void;
};

export function abrir(id: string, vista: "informe" | "respuestas") {
  window.open(`/alumno/${id}/${vista}`, "_blank");
}

const orden = { alta: 0, media: 1, baja: 2 } as const;

export function puedeLiberar(a: Alumno, liberados: Set<string>) {
  return a.estado === "completado" && a.consentimiento && !liberados.has(a.id);
}

export function EstadoInforme({ a, liberados }: { a: Alumno; liberados: Set<string> }) {
  if (a.estado !== "completado") return <span className="pill no">En preparación</span>;
  if (liberados.has(a.id)) return <span className="pill ok">✓ Liberado</span>;
  if (!a.consentimiento) return <span className="pill warn">Falta consentimiento</span>;
  return <span className="pill ocean">Listo para liberar</span>;
}

export default function Students({ alumnos, liberados, filtroInicial, onLiberar }: Props) {
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState(filtroInicial || "todos");
  const [orderBy, setOrderBy] = useState<"apellido" | "avance" | "alerta">(filtroInicial === "alertas" ? "alerta" : "apellido");

  const rows = useMemo(() => {
    let r = alumnos.filter((a) => `${a.nombre} ${a.apellido}`.toLowerCase().includes(q.toLowerCase()));
    if (filtro === "completado" || filtro === "en_curso" || filtro === "sin_iniciar") r = r.filter((a) => a.estado === filtro);
    if (filtro === "alertas") r = r.filter((a) => a.alertas.length);
    if (filtro === "pendientes") r = r.filter((a) => puedeLiberar(a, liberados));
    if (filtro === "sin_consentimiento") r = r.filter((a) => !a.consentimiento);
    const minN = (a: Alumno) => a.alertas.length ? Math.min(...a.alertas.map((x) => orden[x.nivel])) : 9;
    if (orderBy === "avance") r = [...r].sort((a, b) => b.modulo - a.modulo);
    if (orderBy === "alerta") r = [...r].sort((a, b) => minN(a) - minN(b));
    return r;
  }, [alumnos, q, filtro, orderBy, liberados]);

  const pendientes = alumnos.filter((a) => puedeLiberar(a, liberados)).length;

  return (
    <>
      <div className="toolbar">
        <input className="search" placeholder="Buscar alumno…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="todos">Todos los alumnos</option>
          <option value="completado">Completaron</option>
          <option value="en_curso">En curso</option>
          <option value="sin_iniciar">Sin iniciar</option>
          <option value="alertas">Con alertas</option>
          <option value="pendientes">Informes listos para liberar ({pendientes})</option>
          <option value="sin_consentimiento">Sin consentimiento</option>
        </select>
        <select className="select" value={orderBy} onChange={(e) => setOrderBy(e.target.value as typeof orderBy)}>
          <option value="apellido">Ordenar por apellido</option>
          <option value="avance">Ordenar por avance</option>
          <option value="alerta">Ordenar por prioridad de alerta</option>
        </select>
        <span className="muted" style={{ marginLeft: "auto", fontSize: 13 }}>{rows.length} alumnos</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Alumno</th>
              <th>Módulo actual</th>
              <th>Inicio</th>
              <th>Últ. actividad</th>
              <th>Compl.</th>
              <th>Consent.</th>
              <th>Alerta</th>
              <th>Informe</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const done = a.estado === "completado";
              const modNombre = a.modulo === 0 ? "No inició" : done ? "Proceso completo" : MODULOS[a.modulo];
              const modNum = done ? TOTAL_MODULOS : a.modulo === 0 ? 0 : a.modulo + 1;
              const al = [...a.alertas].sort((x, y) => orden[x.nivel] - orden[y.nivel])[0];
              const inact = a.ultimaActividad ? dias(a.ultimaActividad, HOY) : null;
              return (
                <tr key={a.id}>
                  <td>
                    <div className="stu-name">{a.apellido}, {a.nombre}</div>
                    <div className="stu-sub">{a.division}</div>
                  </td>
                  <td className="mod">
                    <div className="t"><span className="x">{modNum}/{TOTAL_MODULOS}</span><span className="nm" title={modNombre}>{modNombre}</span></div>
                    <div className={`mini ${done ? "done" : ""}`}><span style={{ width: `${(a.modulo / TOTAL_MODULOS) * 100}%` }} /></div>
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>{fmtFecha(a.inicio)}</td>
                  <td style={{ fontSize: 12 }}>
                    <span className="mono">{fmtFecha(a.ultimaActividad)}</span>
                    {inact !== null && !done && <div className="stu-sub">hace {inact} {inact === 1 ? "día" : "días"}</div>}
                  </td>
                  <td>{done ? <span className="pill ok">Sí</span> : <span className="pill no">No</span>}</td>
                  <td>{a.consentimiento ? <span className="pill ok">Sí</span> : <span className="pill no">No</span>}</td>
                  <td>
                    {al ? (
                      <span className={`pill ${al.nivel === "alta" ? "terra" : al.nivel === "media" ? "warn" : "ocean"}`} title={al.detalle} style={{ display: "inline-block", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", verticalAlign: "middle" }}>
                        {al.tipo}{a.alertas.length > 1 ? ` +${a.alertas.length - 1}` : ""}
                      </span>
                    ) : <span className="muted">—</span>}
                  </td>
                  <td><EstadoInforme a={a} liberados={liberados} /></td>
                  <td>
                    <div className="actions">
                      <button className="btn sm" onClick={() => abrir(a.id, "informe")} disabled={!done} title={done ? "Ver el informe (pide contraseña)" : "El informe se genera al completar el proceso"}>🔒 Informe</button>
                      <button className="btn sm" onClick={() => abrir(a.id, "respuestas")} disabled={a.estado === "sin_iniciar"} title="Ver preguntas y respuestas en crudo (pide contraseña)">🔒 Crudo</button>
                      {done && !liberados.has(a.id) && (
                        <button className="btn sm primary" onClick={() => onLiberar(a)} disabled={!a.consentimiento}
                          title={a.consentimiento ? "Liberar el informe al alumno" : "Falta el consentimiento familiar"}>Liberar</button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
