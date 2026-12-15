"use client";
import { useEffect, useRef, useState } from "react";
import { Alumno, MODULOS, TOTAL_MODULOS, RIASEC_NOMBRES, RiasecKey, HERRMANN_NOMBRES, HerrmannKey } from "@/lib/data";
import { fmtFechaLarga, fmtHoras } from "@/lib/format";
import { EstadoInforme, puedeLiberar } from "./Students";
import { TimonMark } from "./Logo";

export const PASSWORD = "timon2026";

type Props = { alumno: Alumno; liberados: Set<string>; onClose: () => void; onLiberar: (a: Alumno) => void };

export default function StudentDrawer({ alumno: a, liberados, onClose, onLiberar }: Props) {
  const [ok, setOk] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(false);
  const [vista, setVista] = useState<"informe" | "respuestas">("informe");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (pw === PASSWORD) { setOk(true); setErr(""); }
    else { setErr("Contraseña incorrecta. Probá de nuevo."); setShake(true); setTimeout(() => setShake(false), 400); }
  }

  const done = a.estado === "completado";
  const p = a.perfil;
  const riasec = (Object.keys(RIASEC_NOMBRES) as RiasecKey[]).sort((x, y) => p.riasec[y] - p.riasec[x]);

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label={`Informe de ${a.nombre} ${a.apellido}`}>
        <div className="drawer-head">
          <div>
            <div className="eyebrow">{a.division} · Legajo {a.id}</div>
            <h2>{a.nombre} {a.apellido}</h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span className="pill navy" style={{ background: "rgba(245,237,224,.12)" }}>
                {done ? `Proceso completo · ${TOTAL_MODULOS}/${TOTAL_MODULOS}` : `Módulo ${a.modulo + 1}/${TOTAL_MODULOS} · ${MODULOS[a.modulo]}`}
              </span>
              <EstadoInforme a={a} liberados={liberados} />
            </div>
          </div>
          <button className="close" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        <div className="drawer-body">
          {!ok ? (
            <form className={`pw ${shake ? "shake" : ""}`} onSubmit={entrar}>
              <div className="lock"><TimonMark size={30} color="#F5EDE0" /></div>
              <h3>Contenido protegido</h3>
              <p>El informe y las respuestas contienen información sensible del alumno. Ingresá la contraseña del equipo de orientación para continuar.</p>
              <input ref={inputRef} className="pw-input" type="password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} />
              <div className="err">{err}</div>
              <button className="btn primary lg" style={{ width: "100%" }} type="submit">Ingresar</button>
            </form>
          ) : (
            <>
              <div className="subtabs seg">
                <button className={vista === "informe" ? "on" : ""} onClick={() => setVista("informe")}>Informe individual</button>
                <button className={vista === "respuestas" ? "on" : ""} onClick={() => setVista("respuestas")}>Preguntas y respuestas ({a.respuestas.length})</button>
              </div>

              {a.alertas.length > 0 && (
                <div className="card" style={{ background: "var(--terra-tint)", borderColor: "var(--terra-soft)", marginBottom: 16, padding: 16 }}>
                  {a.alertas.map((al, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginTop: i ? 10 : 0 }}>
                      <span className={`dot ${al.nivel}`} />
                      <div><b>{al.tipo}</b> <span className="mono" style={{ fontSize: 11, textTransform: "uppercase" }}>· prioridad {al.nivel}</span><div style={{ fontSize: 13 }}>{al.detalle}</div></div>
                    </div>
                  ))}
                </div>
              )}

              {vista === "informe" ? (
                done ? <Informe a={a} riasec={riasec} /> : (
                  <div className="card" style={{ textAlign: "center", padding: 32 }}>
                    <h3>El informe se genera al completar el proceso</h3>
                    <p className="muted" style={{ margin: "6px 0 18px" }}>{a.nombre} va por el módulo {a.modulo + 1} de {TOTAL_MODULOS}. Mientras tanto podés revisar sus respuestas.</p>
                    <div className="mini" style={{ height: 8, maxWidth: 360, margin: "0 auto" }}><span style={{ width: `${(a.modulo / TOTAL_MODULOS) * 100}%` }} /></div>
                    <div className="grid g-3" style={{ marginTop: 22, textAlign: "left" }}>
                      <Dato k="Inicio" v={fmtFechaLarga(a.inicio)} />
                      <Dato k="Última actividad" v={fmtFechaLarga(a.ultimaActividad)} />
                      <Dato k="Claridad inicial" v={a.claridadInicial !== null ? `${a.claridadInicial}/10` : "—"} />
                    </div>
                  </div>
                )
              ) : (
                <div>
                  {MODULOS.map((m, i) => {
                    const rs = a.respuestas.filter((r) => r.modulo === i + 1);
                    if (!rs.length) return null;
                    return (
                      <div className="qa-mod" key={i}>
                        <div className="eyebrow">Módulo {i + 1} · {m}</div>
                        {rs.map((r, j) => (
                          <div className="qa" key={j}><div className="q">{r.pregunta}</div><div className="a">{r.respuesta}</div></div>
                        ))}
                      </div>
                    );
                  })}
                  {!done && <p className="muted" style={{ marginTop: 18 }}>Los módulos {a.modulo + 1} a {TOTAL_MODULOS} todavía no fueron respondidos.</p>}
                </div>
              )}
            </>
          )}
        </div>

        <div className="drawer-foot">
          <span className="muted" style={{ fontSize: 12.5 }}>
            {liberados.has(a.id) ? `${a.nombre} ya puede ver su informe en app.timonear.com` :
              !done ? "El informe se podrá liberar al completar el proceso" :
              !a.consentimiento ? "Para liberar el informe falta el consentimiento familiar" :
              "Revisá el informe antes de liberarlo al alumno"}
          </span>
          <button className="btn primary lg" disabled={!puedeLiberar(a, liberados)} onClick={() => onLiberar(a)}>
            {liberados.has(a.id) ? "✓ Informe liberado" : "Liberar informe al alumno"}
          </button>
        </div>
      </aside>
    </>
  );
}

function Dato({ k, v }: { k: string; v: string }) {
  return <div style={{ background: "var(--cream)", borderRadius: 10, padding: "10px 12px" }}><div className="eyebrow">{k}</div><div style={{ fontWeight: 700, marginTop: 2 }}>{v}</div></div>;
}

function Informe({ a, riasec }: { a: Alumno; riasec: RiasecKey[] }) {
  const p = a.perfil;
  return (
    <div className="grid" style={{ gap: 16 }}>
      <div className="grid g-kpi" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        <Dato k="Código RIASEC" v={p.codigo} />
        <Dato k="Claridad" v={`${a.claridadInicial} → ${a.claridadFinal} / 10`} />
        <Dato k="Decisión" v={a.decision ?? "—"} />
        <Dato k="Tiempo activo" v={fmtHoras(a.horasActivas)} />
      </div>

      <div className="card navy">
        <div className="eyebrow" style={{ color: "#9fb0c9" }}>Síntesis del perfil</div>
        <p style={{ margin: "8px 0 0", fontSize: 14.5, lineHeight: 1.6 }}>{p.sintesis}</p>
      </div>

      <div className="card">
        <h3>Carreras de mayor compatibilidad</h3>
        <p className="sub">Las 6 «puertas» que se le presentan al alumno, con universidades sugeridas</p>
        {p.carreras.map((c, i) => (
          <div className="career" key={c.nombre}>
            <span className="rk">0{i + 1}</span>
            <div><div className="nm">{c.nombre}</div><div className="ar">{c.area} · {c.universidades.join(", ")}</div></div>
            <span className="compat">{c.compat}%</span>
          </div>
        ))}
      </div>

      <div className="grid g-2">
        <div className="card">
          <h3>Intereses (RIASEC)</h3><p className="sub">Puntaje 0–100</p>
          <div className="bars">
            {riasec.map((k, i) => (
              <div className="bar-row" key={k} style={{ gridTemplateColumns: "120px 1fr 34px" }}>
                <span className="lbl">{k} · {RIASEC_NOMBRES[k]}</span>
                <div className="track"><div className="fill" style={{ width: `${p.riasec[k]}%`, opacity: i < 3 ? 1 : 0.45 }} /></div>
                <span className="val">{p.riasec[k]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Estilo de pensamiento (Herrmann)</h3><p className="sub">Preferencia por cuadrante</p>
          <div className="herr">
            {(Object.keys(HERRMANN_NOMBRES) as HerrmannKey[]).map((k) => (
              <div key={k} style={{ background: p.herrmann[k] >= 30 ? "var(--ocean)" : "var(--cream-deep)", color: p.herrmann[k] >= 30 ? "#fff" : "var(--navy)" }}>
                <b>{p.herrmann[k]}%</b><span>{k} · {HERRMANN_NOMBRES[k]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid g-3">
        <div className="card"><h3>Inteligencias destacadas</h3><p className="sub">Gardner</p>{p.gardner.map((g) => <div key={g} style={{ marginBottom: 6 }}><span className="pill ocean">{g}</span></div>)}</div>
        <div className="card"><h3>Materias fuertes</h3><p className="sub">Autopercepción</p>{p.materias.map((g) => <div key={g} style={{ marginBottom: 6 }}><span className="pill terra">{g}</span></div>)}</div>
        <div className="card"><h3>Proceso</h3><p className="sub">Fechas</p>
          <div style={{ fontSize: 13 }}>Inicio: <b>{fmtFechaLarga(a.inicio)}</b></div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Fin: <b>{fmtFechaLarga(a.fin)}</b></div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Modalidad preferida: <b>{p.modalidad}</b></div>
        </div>
      </div>

      <p className="muted" style={{ fontSize: 12, margin: 0 }}>Vista institucional. El alumno recibe una versión adaptada de este informe en tres actos: El Espejo, Las Puertas y El Mapa.</p>
    </div>
  );
}
