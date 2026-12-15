"use client";
import { Alumno, HOY, MODULOS, TOTAL_MODULOS, RIASEC_NOMBRES, RiasecKey, HERRMANN_NOMBRES, HerrmannKey } from "@/lib/data";
import { dias, pct, fmtHoras } from "@/lib/format";

type Props = {
  alumnos: Alumno[];
  liberados: Set<string>;
  onOpen: (a: Alumno) => void;
  onGoStudents: (filtro?: string) => void;
};

function countBy<T>(arr: T[], key: (x: T) => string | string[]) {
  const m = new Map<string, number>();
  arr.forEach((x) => { const k = key(x); (Array.isArray(k) ? k : [k]).forEach((kk) => m.set(kk, (m.get(kk) ?? 0) + 1)); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Bars({ data, total, color = "var(--ocean)", max }: { data: [string, number][]; total: number; color?: string; max?: number }) {
  const top = max ?? Math.max(...data.map((d) => d[1]), 1);
  return (
    <div className="bars">
      {data.map(([k, v], i) => (
        <div className="bar-row" key={k}>
          <span className="lbl" title={k}>{k}</span>
          <div className="track"><div className="fill" style={{ width: `${(v / top) * 100}%`, background: i === 0 ? color : undefined, opacity: i === 0 ? 1 : 0.55 + 0.45 * (v / top) }} /></div>
          <span className="val">{pct(v, total)}%</span>
        </div>
      ))}
    </div>
  );
}

function npsBuckets(vals: number[]) {
  const det = vals.filter((v) => v <= 6).length, pas = vals.filter((v) => v === 7 || v === 8).length, pro = vals.filter((v) => v >= 9).length;
  const n = vals.length || 1;
  return { det: pct(det, n), pas: pct(pas, n), pro: pct(pro, n), nps: Math.round(((pro - det) / n) * 100) };
}

export default function Dashboard({ alumnos, liberados, onOpen, onGoStudents }: Props) {
  const N = alumnos.length;
  const comp = alumnos.filter((a) => a.estado === "completado");
  const curso = alumnos.filter((a) => a.estado === "en_curso");
  const sinIni = alumnos.filter((a) => a.estado === "sin_iniciar");
  const consent = alumnos.filter((a) => a.consentimiento).length;
  const libs = comp.filter((a) => liberados.has(a.id)).length;
  const durDias = comp.reduce((s, a) => s + dias(a.inicio!, a.fin!), 0) / (comp.length || 1);
  const durHoras = comp.reduce((s, a) => s + a.horasActivas, 0) / (comp.length || 1);
  const avgMod = curso.reduce((s, a) => s + a.modulo, 0) / (curso.length || 1);

  // Claridad
  const ini = comp.map((a) => a.claridadInicial!), fin = comp.map((a) => a.claridadFinal!);
  const avgIni = ini.reduce((s, v) => s + v, 0) / (ini.length || 1);
  const avgFin = fin.reduce((s, v) => s + v, 0) / (fin.length || 1);
  const bIni = npsBuckets(ini), bFin = npsBuckets(fin);
  const subieron = comp.filter((a) => a.claridadFinal! - a.claridadInicial! >= 3).length;
  const decisiones = countBy(comp, (a) => a.decision!);

  // Alertas
  const orden = { alta: 0, media: 1, baja: 2 };
  function minNivel(a: Alumno) { return a.alertas.reduce((m, x) => (orden[x.nivel] < orden[m] ? x.nivel : m), "baja" as Alumno["alertas"][number]["nivel"]); }
  const alertasOrden = alumnos.filter((a) => a.alertas.length).sort((a, b) => orden[minNivel(a)] - orden[minNivel(b)]);
  const altas = alertasOrden.filter((a) => minNivel(a) === "alta").length;

  // Embudo
  const iniciados = alumnos.filter((a) => a.estado !== "sin_iniciar");
  const embudo = MODULOS.map((m, i) => ({ m, n: iniciados.filter((a) => a.modulo >= i + 1).length }));
  let caida = 0;
  embudo.forEach((e, i) => { if (i > 0 && embudo[i - 1].n - e.n > embudo[caida > 0 ? caida - 1 : 0].n - embudo[caida].n) caida = i; });

  // Intereses (alumnos con módulo de intereses completo)
  const conIntereses = alumnos.filter((a) => a.modulo >= 6);
  const NI = conIntereses.length;
  const areas = countBy(conIntereses, (a) => a.perfil.areaPrincipal).slice(0, 8);
  const carreras = countBy(comp, (a) => a.perfil.carreras.slice(0, 3).map((c) => c.nombre)).slice(0, 8);
  const univs = countBy(comp, (a) => a.perfil.universidades).slice(0, 8);
  const materias = countBy(alumnos.filter((a) => a.modulo >= 7), (a) => a.perfil.materias).slice(0, 7);
  const NM = alumnos.filter((a) => a.modulo >= 7).length;
  const riasecAvg = (Object.keys(RIASEC_NOMBRES) as RiasecKey[]).map((k) => [`${k} · ${RIASEC_NOMBRES[k]}`, Math.round(conIntereses.reduce((s, a) => s + a.perfil.riasec[k], 0) / (NI || 1))] as [string, number]).sort((a, b) => b[1] - a[1]);
  const conHerr = alumnos.filter((a) => a.modulo >= 4);
  const herr = (Object.keys(HERRMANN_NOMBRES) as HerrmannKey[]).map((k) => ({ k, v: Math.round(conHerr.reduce((s, a) => s + a.perfil.herrmann[k], 0) / (conHerr.length || 1)) }));
  const modalidad = countBy(comp, (a) => a.perfil.modalidad);

  // Influencias (respuesta del módulo 2)
  const infl = countBy(alumnos.filter((a) => a.modulo >= 2), (a) => a.respuestas.find((r) => r.pregunta.startsWith("¿Quiénes influyen"))?.respuesta ?? "—");
  const NInf = alumnos.filter((a) => a.modulo >= 2).length;

  // Insights
  const top2 = areas.slice(0, 2);
  const top2pct = pct(top2.reduce((s, x) => s + x[1], 0), NI);
  const bajaIni = comp.filter((a) => a.claridadInicial! <= 4);
  const bajaIniMejoro = bajaIni.filter((a) => a.claridadFinal! >= 7).length;
  const inactivos = curso.filter((a) => dias(a.ultimaActividad!, HOY) >= 10).length;
  const sinClaridad = comp.filter((a) => a.claridadFinal! <= 6).length;

  const herrColors: Record<HerrmannKey, string> = { A: "var(--ocean)", B: "var(--navy-mid)", C: "var(--terra)", D: "var(--ocean-light)" };

  return (
    <>
      {/* KPIs */}
      <div className="grid g-kpi">
        <div className="card kpi">
          <div className="label">Alumnos inscriptos</div>
          <div className="value">{N}</div>
          <div className="foot">{iniciados.length} iniciaron el proceso</div>
        </div>
        <div className="card kpi accent">
          <div className="label">Completaron</div>
          <div className="value">{comp.length}<small>{pct(comp.length, N)}%</small></div>
          <div className="bar"><span style={{ width: `${pct(comp.length, N)}%` }} /></div>
        </div>
        <div className="card kpi">
          <div className="label">En curso</div>
          <div className="value">{curso.length}<small>{sinIni.length} sin iniciar</small></div>
          <div className="foot">Avance promedio: módulo {avgMod.toFixed(1)}/{TOTAL_MODULOS}</div>
        </div>
        <div className="card kpi">
          <div className="label">Duración promedio</div>
          <div className="value">{durDias.toFixed(0)}<small>días</small></div>
          <div className="foot">{fmtHoras(durHoras)} de uso activo</div>
        </div>
        <div className="card kpi">
          <div className="label">Consentimientos firmados</div>
          <div className="value">{consent}<small>/ {N}</small></div>
          <div className="bar"><span style={{ width: `${pct(consent, N)}%`, background: "var(--ok)" }} /></div>
        </div>
        <div className="card kpi">
          <div className="label">Informes liberados</div>
          <div className="value">{libs}<small>/ {comp.length}</small></div>
          <div className="foot"><button className="btn ghost" style={{ padding: 0, color: "var(--ocean)" }} onClick={() => onGoStudents("pendientes")}>{comp.length - libs} listos para revisar →</button></div>
        </div>
      </div>

      {/* Claridad + Alertas */}
      <div className="grid g-21" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Evolución de la claridad para decidir</h3>
          <p className="sub">«Del 0 al 10, ¿qué tan claro tenés qué vas a estudiar?» · al inicio y al finalizar · {comp.length} alumnos que completaron</p>
          <div className="grid g-2" style={{ gap: 24 }}>
            <div>
              <div className="clarity">
                <div className="side"><div className="eyebrow">Inicio</div><div className="big" style={{ color: "var(--hueso)" }}>{avgIni.toFixed(1)}</div></div>
                <div className="arrow">→</div>
                <div className="side"><div className="eyebrow">Final</div><div className="big" style={{ color: "var(--ocean)" }}>{avgFin.toFixed(1)}</div></div>
              </div>
              <div style={{ textAlign: "center" }}>
                <span className="pill ok">+{(avgFin - avgIni).toFixed(1)} puntos promedio</span>{" "}
                <span className="pill ocean">{pct(subieron, comp.length)}% mejoró 3+ puntos</span>
              </div>
            </div>
            <div>
              <div className="stack-label"><b>Inicio</b><span className="mono muted">Índice de claridad {bIni.nps > 0 ? "+" : ""}{bIni.nps}</span></div>
              <div className="stack">
                <div style={{ width: `${bIni.det}%`, background: "var(--terra)" }}>{bIni.det > 8 ? `${bIni.det}%` : ""}</div>
                <div style={{ width: `${bIni.pas}%`, background: "#D9A441" }}>{bIni.pas > 8 ? `${bIni.pas}%` : ""}</div>
                <div style={{ width: `${bIni.pro}%`, background: "var(--ocean)" }}>{bIni.pro > 8 ? `${bIni.pro}%` : ""}</div>
              </div>
              <div className="stack-label"><b>Final</b><span className="mono" style={{ color: "var(--ocean)", fontWeight: 600 }}>Índice de claridad {bFin.nps > 0 ? "+" : ""}{bFin.nps}</span></div>
              <div className="stack">
                <div style={{ width: `${bFin.det}%`, background: "var(--terra)" }}>{bFin.det > 8 ? `${bFin.det}%` : ""}</div>
                <div style={{ width: `${bFin.pas}%`, background: "#D9A441" }}>{bFin.pas > 8 ? `${bFin.pas}%` : ""}</div>
                <div style={{ width: `${bFin.pro}%`, background: "var(--ocean)" }}>{bFin.pro > 8 ? `${bFin.pro}%` : ""}</div>
              </div>
              <div className="legend">
                <span><i style={{ background: "var(--terra)" }} />0–6 poca claridad</span>
                <span><i style={{ background: "#D9A441" }} />7–8 en camino</span>
                <span><i style={{ background: "var(--ocean)" }} />9–10 decidido</span>
              </div>
            </div>
          </div>
          <div style={{ borderTop: "1px solid var(--border-soft)", marginTop: 18, paddingTop: 16 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Estado de la decisión al finalizar</div>
            <div className="grid g-3">
              {(["Carrera definida", "Entre 2 o 3 opciones", "Sigue explorando"] as const).map((d, i) => {
                const n = decisiones.find((x) => x[0] === d)?.[1] ?? 0;
                return (
                  <div key={d} style={{ background: "var(--cream)", borderRadius: 10, padding: "12px 14px" }}>
                    <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-.03em", color: ["var(--ocean)", "var(--navy)", "var(--terra)"][i] }}>{pct(n, comp.length)}%</div>
                    <div style={{ fontSize: 12.5 }}>{d} <span className="muted">· {n}</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <h3>Alumnos para priorizar</h3>
            <span className="pill terra">{altas} prioridad alta</span>
          </div>
          <p className="sub">{alertasOrden.length} alumnos con alguna alerta · ordenados por prioridad</p>
          <div className="alert-list">
            {alertasOrden.slice(0, 6).map((a) => {
              const al = [...a.alertas].sort((x, y) => orden[x.nivel] - orden[y.nivel])[0];
              return (
                <button key={a.id} className="alert-item" onClick={() => onOpen(a)}>
                  <span className={`dot ${al.nivel}`} />
                  <span style={{ flex: 1 }}>
                    <div className="who">{a.nombre} {a.apellido} <span className="muted" style={{ fontWeight: 500, fontSize: 12 }}>· {a.division}</span></div>
                    <div className="what">{al.tipo}{a.alertas.length > 1 ? ` · +${a.alertas.length - 1}` : ""}</div>
                  </span>
                </button>
              );
            })}
          </div>
          <button className="btn" style={{ marginTop: 12, width: "100%" }} onClick={() => onGoStudents("alertas")}>Ver todas las alertas</button>
        </div>
      </div>

      {/* Embudo */}
      <div className="grid g-21" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Avance por módulo</h3>
          <p className="sub">Cantidad de alumnos que completaron cada uno de los {TOTAL_MODULOS} módulos</p>
          <div className="funnel">
            {embudo.map((e, i) => (
              <div className="col" key={i} title={`${i + 1}. ${e.m}: ${e.n} alumnos`}>
                <span className="n">{e.n}</span>
                <div className="b" style={{ height: `${(e.n / (iniciados.length || 1)) * 120}px` }} />
                <span className="m">{i + 1}</span>
              </div>
            ))}
          </div>
          {caida > 0 && <p className="muted" style={{ fontSize: 12, margin: "10px 0 0" }}>La mayor caída está entre el módulo {caida} ({MODULOS[caida - 1]}) y el {caida + 1} ({MODULOS[caida]}): ahí conviene el recordatorio.</p>}
        </div>
        <div className="card">
          <h3>¿Quién influye en su decisión?</h3>
          <p className="sub">Respuesta del módulo 2 · {NInf} alumnos</p>
          <Bars data={infl} total={NInf} color="var(--terra)" />
          <div style={{ borderTop: "1px solid var(--border-soft)", marginTop: 16, paddingTop: 14 }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Modalidad preferida</div>
            <Bars data={modalidad} total={comp.length} />
          </div>
        </div>
      </div>

      {/* Intereses */}
      <div className="section-title"><h2>¿Qué les interesa a tus alumnos?</h2><span className="muted" style={{ fontSize: 13 }}>Basado en {NI} alumnos que ya completaron el módulo de intereses</span></div>
      <div className="grid g-3">
        <div className="card"><h3>Áreas de estudio</h3><p className="sub">Área de mayor afinidad de cada alumno</p><Bars data={areas} total={NI} /></div>
        <div className="card"><h3>Carreras más recomendadas</h3><p className="sub">Aparecen en el top 3 de compatibilidad</p><Bars data={carreras} total={comp.length} color="var(--terra)" /></div>
        <div className="card"><h3>Universidades de interés</h3><p className="sub">Sugeridas para sus carreras principales</p><Bars data={univs} total={comp.length} color="var(--navy-mid)" /></div>
      </div>
      <div className="grid g-3" style={{ marginTop: 16 }}>
        <div className="card"><h3>Materias donde se destacan</h3><p className="sub">«¿En qué materias te va mejor sin tanto esfuerzo?»</p><Bars data={materias} total={NM} color="var(--ocean-light)" /></div>
        <div className="card"><h3>Perfil de intereses del curso (RIASEC)</h3><p className="sub">Puntaje promedio 0–100</p><Bars data={riasecAvg} total={100} max={100} /></div>
        <div className="card">
          <h3>Estilos de pensamiento (Herrmann)</h3><p className="sub">Distribución promedio del curso</p>
          <div className="herr">
            {herr.map(({ k, v }) => (
              <div key={k} style={{ background: herrColors[k], color: "#fff", opacity: 0.6 + v / 80 }}>
                <b>{v}%</b><span>{k} · {HERRMANN_NOMBRES[k]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Conclusiones */}
      <div className="section-title"><h2>Conclusiones para el colegio</h2><span className="muted" style={{ fontSize: 13 }}>Lectura automática de los resultados, para conversar con el equipo de orientación</span></div>
      <div className="grid g-2">
        <div className="card insight">
          <div className="num">{top2pct}%</div>
          <p>de los alumnos se inclina por <b>{top2[0]?.[0]}</b> o <b>{top2[1]?.[0]}</b>.</p>
          <div className="act">→ Oportunidad: charlas de carrera y visitas a universidades enfocadas en esas dos áreas.</div>
        </div>
        <div className="card insight">
          <div className="num">{bajaIniMejoro} de {bajaIni.length}</div>
          <p>alumnos que empezaron con muy poca claridad (4 o menos) terminaron el proceso con 7 o más.</p>
          <div className="act">→ El proceso tiene el mayor impacto en quienes llegan más perdidos.</div>
        </div>
        <div className="card insight terra">
          <div className="num">{sinClaridad}</div>
          <p>alumnos terminaron con claridad de 6 o menos, y {altas} tienen alertas de prioridad alta.</p>
          <div className="act" style={{ color: "var(--terra-deep)" }}>→ Sugerimos una devolución individual con el informe antes de las inscripciones.</div>
        </div>
        <div className="card insight terra">
          <div className="num">{inactivos + sinIni.length}</div>
          <p>alumnos están frenados: {inactivos} sin actividad hace más de 10 días y {sinIni.length} que todavía no empezaron.</p>
          <div className="act" style={{ color: "var(--terra-deep)" }}>→ Un recordatorio del tutor del curso suele reactivar el avance en menos de una semana.</div>
        </div>
      </div>
    </>
  );
}
