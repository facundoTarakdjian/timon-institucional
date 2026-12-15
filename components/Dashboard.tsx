"use client";
import { Alumno, HOY, MODULOS, TOTAL_MODULOS, UNIV_PUBLICAS, GRUPOS_AREA, MATERIA_CLAVE, Plan } from "@/lib/data";
import { dias, pct, fmtHoras } from "@/lib/format";
import { abrir } from "./Students";

type Props = {
  alumnos: Alumno[];
  liberados: Set<string>;
  onGoStudents: (filtro?: string) => void;
};

function countBy<T>(arr: T[], key: (x: T) => string | string[]) {
  const m = new Map<string, number>();
  arr.forEach((x) => { const k = key(x); (Array.isArray(k) ? k : [k]).forEach((kk) => m.set(kk, (m.get(kk) ?? 0) + 1)); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Bars({ data, total, color = "var(--ocean)", showN = false }: { data: [string, number][]; total: number; color?: string; showN?: boolean }) {
  const top = Math.max(...data.map((d) => d[1]), 1);
  return (
    <div className="bars">
      {data.map(([k, v], i) => (
        <div className="bar-row" key={k} style={showN ? { gridTemplateColumns: "minmax(120px, 190px) 1fr 70px" } : undefined}>
          <span className="lbl" title={k}>{k}</span>
          <div className="track"><div className="fill" style={{ width: `${(v / top) * 100}%`, background: color, opacity: i === 0 ? 1 : 0.5 + 0.5 * (v / top) }} /></div>
          <span className="val">{pct(v, total)}%{showN ? ` · ${v}` : ""}</span>
        </div>
      ))}
    </div>
  );
}

function Q({ n, q, children, ans, cols = 2 }: { n: string; q: string; ans: React.ReactNode; children: React.ReactNode; cols?: 1 | 2 | 3 }) {
  return (
    <section className="bq">
      <div className="q-top">
        <div><div className="q-n">PREGUNTA {n}</div><h3>{q}</h3></div>
        <div className="q-ans">{ans}</div>
      </div>
      <div className={`q-body ${cols === 2 ? "c2" : cols === 3 ? "c3" : ""}`}>{children}</div>
    </section>
  );
}

function npsBuckets(vals: number[]) {
  const det = vals.filter((v) => v <= 6).length, pas = vals.filter((v) => v === 7 || v === 8).length, pro = vals.filter((v) => v >= 9).length;
  const n = vals.length || 1;
  return { det: pct(det, n), pas: pct(pas, n), pro: pct(pro, n), nps: Math.round(((pro - det) / n) * 100) };
}

const orden = { alta: 0, media: 1, baja: 2 } as const;
const minNivel = (a: Alumno) => a.alertas.reduce((m, x) => (orden[x.nivel] < orden[m] ? x.nivel : m), "baja" as Alumno["alertas"][number]["nivel"]);

export default function Dashboard({ alumnos, liberados, onGoStudents }: Props) {
  const N = alumnos.length;
  const comp = alumnos.filter((a) => a.estado === "completado");
  const curso = alumnos.filter((a) => a.estado === "en_curso");
  const sinIni = alumnos.filter((a) => a.estado === "sin_iniciar");
  const iniciados = alumnos.filter((a) => a.estado !== "sin_iniciar");
  const consent = alumnos.filter((a) => a.consentimiento).length;
  const libs = comp.filter((a) => liberados.has(a.id)).length;
  const C = comp.length || 1;
  const durDias = comp.reduce((s, a) => s + dias(a.inicio!, a.fin!), 0) / C;
  const durHoras = comp.reduce((s, a) => s + a.horasActivas, 0) / C;
  const avgMod = curso.reduce((s, a) => s + a.modulo, 0) / (curso.length || 1);

  // Claridad
  const ini = comp.map((a) => a.claridadInicial!), fin = comp.map((a) => a.claridadFinal!);
  const avgIni = ini.reduce((s, v) => s + v, 0) / C, avgFin = fin.reduce((s, v) => s + v, 0) / C;
  const bIni = npsBuckets(ini), bFin = npsBuckets(fin);
  const subieron = comp.filter((a) => a.claridadFinal! - a.claridadInicial! >= 3).length;
  const decisiones = countBy(comp, (a) => a.decision!);

  // Alertas
  const alertasOrden = alumnos.filter((a) => a.alertas.length).sort((a, b) => orden[minNivel(a)] - orden[minNivel(b)]);
  const altas = alertasOrden.filter((a) => minNivel(a) === "alta").length;
  const tiposAlerta = countBy(alumnos.flatMap((a) => a.alertas), (x) => x.tipo.startsWith("Inactivo") ? "Inactivo hace 10+ días" : x.tipo);

  // 01 Áreas y carreras
  const conIntereses = alumnos.filter((a) => a.modulo >= 6);
  const NI = conIntereses.length || 1;
  const areas = countBy(conIntereses, (a) => a.perfil.areaPrincipal);
  const carreras = countBy(comp, (a) => a.perfil.carreras[0].nombre).slice(0, 8);
  const top2 = areas.slice(0, 2);
  const top2pct = pct(top2.reduce((s, x) => s + x[1], 0), NI);

  // 02 / 09 Universidades
  const univ = countBy(comp, (a) => a.primeraUniversidad ?? "—");
  const tipoU = (u: string) => UNIV_PUBLICAS.includes(u) ? "Pública" : u === "Universidad en el exterior" ? "Exterior" : u === "Instituto terciario" ? "Terciario" : "Privada";
  const univRank = univ.filter(([u]) => tipoU(u) === "Pública" || tipoU(u) === "Privada");
  const split = countBy(comp, (a) => tipoU(a.primeraUniversidad ?? ""));
  const sp = (k: string) => split.find((x) => x[0] === k)?.[1] ?? 0;
  const univMencion = countBy(comp, (a) => a.perfil.universidades).slice(0, 6);

  // 03 Cambio de idea
  const confirmo = comp.filter((a) => a.ideaInicial === a.perfil.areaPrincipal);
  const cambio = comp.filter((a) => a.ideaInicial && a.ideaInicial !== a.perfil.areaPrincipal);
  const sinIdea = comp.filter((a) => a.ideaInicial === null);
  const sinIdeaOk = sinIdea.filter((a) => a.claridadFinal! >= 7).length;

  // 04 Preparación
  const prep = areas.filter(([, n]) => n >= 5).slice(0, 6).map(([area, n]) => {
    const grupo = conIntereses.filter((a) => a.perfil.areaPrincipal === area);
    return { area, n, materia: MATERIA_CLAVE[area], p: pct(grupo.filter((a) => a.fuerteEnMateriaClave).length, grupo.length) };
  });
  const peor = [...prep].sort((a, b) => a.p - b.p)[0];

  // 06 Familias
  const NInf = alumnos.filter((a) => a.modulo >= 2).length || 1;
  const infl = countBy(alumnos.filter((a) => a.modulo >= 2), (a) => a.respuestas.find((r) => r.pregunta.startsWith("¿Quiénes influyen"))?.respuesta ?? "—");
  const familia = pct(infl.find((x) => x[0] === "Mi familia")?.[1] ?? 0, NInf);
  const sinConsent = alumnos.filter((a) => !a.consentimiento).length;

  // 07 Embudo
  const embudo = MODULOS.map((m, i) => ({ m, n: iniciados.filter((a) => a.modulo >= i + 1).length }));
  let caida = 1;
  embudo.forEach((e, i) => { if (i > 0 && embudo[i - 1].n - e.n > embudo[caida - 1].n - embudo[caida].n) caida = i; });
  const inactivos = curso.filter((a) => dias(a.ultimaActividad!, HOY) >= 10).length;

  // 08 Género
  const F = conIntereses.filter((a) => a.genero === "F"), M = conIntereses.filter((a) => a.genero === "M");
  const grupos = Array.from(new Set(Object.values(GRUPOS_AREA)));
  const genero = grupos.map((g) => ({
    g, f: pct(F.filter((a) => GRUPOS_AREA[a.perfil.areaPrincipal] === g).length, F.length), m: pct(M.filter((a) => GRUPOS_AREA[a.perfil.areaPrincipal] === g).length, M.length),
  })).sort((a, b) => (b.f + b.m) - (a.f + a.m));
  const stem = genero.find((x) => x.g.startsWith("STEM"))!;

  // 10 Planes
  const planes = countBy(iniciados, (a) => a.plan) as [Plan, number][];
  const NP = iniciados.length || 1;
  const trabajan = pct(planes.find((x) => x[0] === "Estudiar y trabajar")?.[1] ?? 0, NP);
  const modalidad = countBy(comp, (a) => a.perfil.modalidad);

  return (
    <>
      {/* KPIs */}
      <div className="grid g-kpi">
        <div className="card kpi"><div className="label">Alumnos inscriptos</div><div className="value">{N}</div><div className="foot">{iniciados.length} iniciaron el proceso</div></div>
        <div className="card kpi accent"><div className="label">Completaron</div><div className="value">{comp.length}<small>{pct(comp.length, N)}%</small></div><div className="bar"><span style={{ width: `${pct(comp.length, N)}%` }} /></div></div>
        <div className="card kpi"><div className="label">En curso</div><div className="value">{curso.length}<small>{sinIni.length} sin iniciar</small></div><div className="foot">Avance promedio: módulo {avgMod.toFixed(1)}/{TOTAL_MODULOS}</div></div>
        <div className="card kpi"><div className="label">Duración promedio</div><div className="value">{durDias.toFixed(0)}<small>días</small></div><div className="foot">{fmtHoras(durHoras)} de uso activo</div></div>
        <div className="card kpi"><div className="label">Consentimientos firmados</div><div className="value">{consent}<small>/ {N}</small></div><div className="bar"><span style={{ width: `${pct(consent, N)}%`, background: "var(--ok)" }} /></div></div>
        <div className="card kpi"><div className="label">Informes liberados</div><div className="value">{libs}<small>/ {comp.length}</small></div><div className="foot"><button className="btn ghost" style={{ padding: 0, color: "var(--ocean)" }} onClick={() => onGoStudents("pendientes")}>{comp.length - libs} listos para revisar →</button></div></div>
      </div>

      {/* Claridad + priorizar */}
      <div className="grid g-21" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="q-n">¿EL PROCESO ESTÁ SIRVIENDO?</div>
          <h3 style={{ fontSize: 17, marginTop: 4 }}>Evolución de la claridad para decidir</h3>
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
                <span className="pill ocean">{pct(subieron, C)}% mejoró 3+ puntos</span>
              </div>
            </div>
            <div>
              {([["Inicio", bIni], ["Final", bFin]] as const).map(([lbl, bb]) => (
                <div key={lbl}>
                  <div className="stack-label"><b>{lbl}</b><span className="mono" style={{ color: lbl === "Final" ? "var(--ocean)" : "var(--hueso)", fontWeight: 600 }}>Índice de claridad {bb.nps > 0 ? "+" : ""}{bb.nps}</span></div>
                  <div className="stack">
                    <div style={{ width: `${bb.det}%`, background: "var(--terra)" }}>{bb.det > 8 ? `${bb.det}%` : ""}</div>
                    <div style={{ width: `${bb.pas}%`, background: "#D9A441" }}>{bb.pas > 8 ? `${bb.pas}%` : ""}</div>
                    <div style={{ width: `${bb.pro}%`, background: "var(--ocean)" }}>{bb.pro > 8 ? `${bb.pro}%` : ""}</div>
                  </div>
                </div>
              ))}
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
                  <div key={d} className="tile">
                    <div className="big" style={{ fontSize: 24, color: ["var(--ocean)", "var(--navy)", "var(--terra)"][i] }}>{pct(n, C)}%</div>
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
          <p className="sub">{alertasOrden.length} alumnos con alguna alerta · tocá para ver sus respuestas</p>
          <div className="alert-list">
            {alertasOrden.slice(0, 6).map((a) => {
              const al = [...a.alertas].sort((x, y) => orden[x.nivel] - orden[y.nivel])[0];
              return (
                <button key={a.id} className="alert-item" onClick={() => abrir(a.id, "respuestas")} disabled={a.estado === "sin_iniciar"}>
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

      {/* ---------------- Colegio ---------------- */}
      <div className="q-group">
        <div className="q-group-head"><span className="pill navy">Para el colegio</span><h2>Lo que el equipo directivo y de orientación necesita saber</h2></div>
      </div>

      <Q n="01" q="¿Hacia qué áreas y carreras se inclinan nuestros alumnos?"
        ans={<><b>{top2pct}%</b> se inclina por <b>{top2[0]?.[0]}</b> o <b>{top2[1]?.[0]}</b>. La carrera que más aparece como primera opción es <b>{carreras[0]?.[0]}</b>.<span className="act">→ Priorizar charlas de carrera y profesionales invitados de esas dos áreas.</span></>}>
        <div className="panel"><h4>Área de mayor afinidad · {conIntereses.length} alumnos</h4><Bars data={areas} total={NI} showN /></div>
        <div className="panel"><h4>Carrera n.º 1 recomendada · {comp.length} alumnos con informe</h4><Bars data={carreras} total={C} color="var(--terra)" showN /></div>
      </Q>

      <Q n="02" q="¿A qué universidades apuntan? ¿A cuáles conviene invitar o visitar?"
        ans={<><b>{univRank[0]?.[0]}</b>, <b>{univRank[1]?.[0]}</b> y <b>{univRank[2]?.[0]}</b> concentran el <b>{pct((univRank[0]?.[1] ?? 0) + (univRank[1]?.[1] ?? 0) + (univRank[2]?.[1] ?? 0), C)}%</b> de las primeras opciones.<span className="act">→ Armar el calendario de visitas y ferias con esas universidades primero.</span></>}>
        <div className="panel">
          <h4>Primera opción de universidad · ranking</h4>
          {univRank.slice(0, 8).map(([u, n], i) => (
            <div className="rank" key={u}><span className="i">{String(i + 1).padStart(2, "0")}</span><span>{u}<span className="tag">{tipoU(u)}</span></span><span className="n">{n} alumnos</span></div>
          ))}
        </div>
        <div className="panel"><h4>Universidades sugeridas en sus informes (cualquier posición)</h4><Bars data={univMencion} total={C} color="var(--navy-mid)" />
          <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>Un alumno puede tener varias universidades sugeridas: los porcentajes no suman 100.</p></div>
      </Q>

      <Q n="03" q="¿El proceso cambió lo que pensaban estudiar?" cols={3}
        ans={<><b>{pct(cambio.length + sinIdea.length, C)}%</b> terminó con un rumbo distinto al que traía, o encontró uno sin tenerlo. De los que <b>no tenían idea</b>, {sinIdeaOk} de {sinIdea.length} terminaron con claridad de 7 o más.<span className="act">→ El valor no está solo en confirmar: también en abrir opciones.</span></>}>
        <div className="tile"><div className="big" style={{ color: "var(--ocean)" }}>{pct(confirmo.length, C)}%</div><div className="t">Confirmó su idea inicial</div><div className="d">{confirmo.length} alumnos llegaron con un área en mente y el proceso la respaldó con fundamentos.</div></div>
        <div className="tile"><div className="big" style={{ color: "var(--terra)" }}>{pct(cambio.length, C)}%</div><div className="t">Descubrió otra área</div><div className="d">{cambio.length} alumnos terminaron con mayor afinidad por un área distinta a la que pensaban.</div></div>
        <div className="tile"><div className="big" style={{ color: "var(--navy)" }}>{pct(sinIdea.length, C)}%</div><div className="t">No tenía idea al empezar</div><div className="d">{sinIdea.length} alumnos empezaron sin ninguna carrera en mente; hoy tienen 6 opciones concretas.</div></div>
      </Q>

      <Q n="04" q="¿Se sienten fuertes en las materias que piden las carreras que eligen?" cols={1}
        ans={<>En <b>{peor?.area}</b> solo el <b>{peor?.p}%</b> se siente fuerte en <b>{peor?.materia}</b>, la materia base de esas carreras.<span className="act">→ Oportunidad: talleres de refuerzo o nivelación antes del ingreso.</span></>}>
        <div className="panel">
          <h4>% de alumnos de cada área que menciona la materia clave como una de sus fortalezas</h4>
          {prep.map((p) => (
            <div className="prep" key={p.area}>
              <span><b>{p.area}</b><span className="muted" style={{ fontSize: 12 }}> · {p.materia} · {p.n} alumnos</span></span>
              <div className="track"><div className="fill" style={{ width: `${p.p}%`, background: p.p < 55 ? "var(--terra)" : "var(--ok)" }} /></div>
              <span className="val">{p.p}%</span>
            </div>
          ))}
        </div>
      </Q>

      <Q n="05" q="¿Cuántos alumnos necesitan acompañamiento extra, y por qué?"
        ans={<><b>{alertasOrden.length}</b> alumnos tienen alguna alerta; <b>{altas}</b> son de prioridad alta (baja claridad al terminar o señales de malestar).<span className="act">→ Devolución individual del informe con el equipo de orientación antes de liberarlo.</span></>}>
        <div className="panel"><h4>Alertas por motivo</h4><Bars data={tiposAlerta} total={tiposAlerta.reduce((s, x) => s + x[1], 0)} color="var(--terra)" showN /></div>
        <div className="panel">
          <h4>Alumnos por prioridad</h4>
          <div className="tiles" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
            {(["alta", "media", "baja"] as const).map((nv) => {
              const n = alertasOrden.filter((a) => minNivel(a) === nv).length;
              return <div className="tile" key={nv}><div className="big" style={{ color: nv === "alta" ? "var(--terra)" : nv === "media" ? "#B8862B" : "var(--ocean-light)" }}>{n}</div><div className="t" style={{ textTransform: "capitalize" }}>{nv}</div></div>;
            })}
          </div>
          <button className="btn" style={{ marginTop: 14 }} onClick={() => onGoStudents("alertas")}>Ver alumnos con alerta →</button>
        </div>
      </Q>

      <Q n="06" q="¿Cómo involucramos a las familias?"
        ans={<>Para el <b>{familia}%</b> de los alumnos la familia es quien más influye en la decisión, y faltan <b>{sinConsent}</b> consentimientos familiares.<span className="act">→ Una reunión de padres con la guía «para la charla en casa» destraba las dos cosas.</span></>}>
        <div className="panel"><h4>«¿Quiénes influyen más en tu decisión?» · {NInf} alumnos</h4><Bars data={infl} total={NInf} color="var(--terra)" /></div>
        <div className="panel">
          <h4>Consentimiento familiar</h4>
          <div className="split">
            <div style={{ width: `${pct(consent, N)}%`, background: "var(--ok)" }}>{consent} firmados</div>
            <div style={{ width: `${pct(sinConsent, N)}%`, background: "var(--terra)" }}>{sinConsent}</div>
          </div>
          <p className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>Sin consentimiento no se puede liberar el informe al alumno.</p>
          <button className="btn" onClick={() => onGoStudents("sin_consentimiento")}>Ver quiénes faltan →</button>
        </div>
      </Q>

      <Q n="07" q="¿Dónde se traba el proceso?" cols={1}
        ans={<>La mayor caída está entre el módulo <b>{caida}</b> y el <b>{caida + 1}</b> ({MODULOS[caida]}). Hay <b>{inactivos}</b> alumnos sin actividad hace más de 10 días y <b>{sinIni.length}</b> que no empezaron.<span className="act">→ Un recordatorio del tutor del curso suele reactivar el avance en una semana.</span></>}>
        <div className="panel">
          <h4>Alumnos que completaron cada módulo</h4>
          <div className="funnel">
            {embudo.map((e, i) => (
              <div className="col" key={i} title={`${i + 1}. ${e.m}: ${e.n} alumnos`}>
                <span className="n">{e.n}</span>
                <div className="b" style={{ height: `${(e.n / (iniciados.length || 1)) * 120}px`, background: i === caida ? "var(--terra)" : undefined }} />
                <span className="m">{i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      </Q>

      {/* ---------------- Ciudad ---------------- */}
      <div className="q-group">
        <div className="q-group-head"><span className="pill terra">Para la Ciudad</span><h2>Lo que le sirve al sistema educativo</h2></div>
        <p>En la vista de la Ciudad estas preguntas se responden sumando todas las escuelas participantes. Acá se ven con los datos de esta institución.</p>
      </div>

      <Q n="08" q="¿Hay brecha de género en la elección de carreras STEM?" cols={1}
        ans={<>El <b>{stem.m}%</b> de los varones se inclina por STEM, contra el <b>{stem.f}%</b> de las mujeres.<span className="act">→ Insumo para programas de vocaciones científicas y tecnológicas para chicas.</span></>}>
        <div className="panel">
          <h4>% de cada género cuya área principal pertenece a cada grupo</h4>
          {genero.map((x) => (
            <div className="gbar" key={x.g}>
              <span style={{ fontWeight: x.g.startsWith("STEM") ? 700 : 500 }}>{x.g}</span>
              <div className="two">
                <div className="ln"><div className="track"><div className="fill" style={{ width: `${Math.min(100, x.f * 2)}%`, background: "var(--terra)" }} /></div><span className="val">{x.f}%</span></div>
                <div className="ln"><div className="track"><div className="fill" style={{ width: `${Math.min(100, x.m * 2)}%`, background: "var(--ocean)" }} /></div><span className="val">{x.m}%</span></div>
              </div>
            </div>
          ))}
          <div className="legend"><span><i style={{ background: "var(--terra)" }} />Mujeres ({F.length})</span><span><i style={{ background: "var(--ocean)" }} />Varones ({M.length})</span></div>
        </div>
      </Q>

      <Q n="09" q="¿Cómo se distribuye la demanda esperada entre universidades públicas y privadas?"
        ans={<>Si cada alumno se inscribe en su primera opción, el <b>{pct(sp("Pública"), C)}%</b> iría a universidades públicas y el <b>{pct(sp("Privada"), C)}%</b> a privadas.<span className="act">→ Permite anticipar la demanda de vacantes y de becas por institución.</span></>}>
        <div className="panel">
          <h4>Primera opción por tipo de institución · {comp.length} alumnos</h4>
          <div className="split">
            {([["Pública", "var(--ocean)"], ["Privada", "var(--navy-mid)"], ["Terciario", "var(--ocean-light)"], ["Exterior", "var(--terra)"]] as const).map(([k, c]) => sp(k) > 0 && (
              <div key={k} style={{ width: `${pct(sp(k), C)}%`, background: c }} title={`${k}: ${sp(k)}`}>{pct(sp(k), C) >= 12 ? `${k} ${pct(sp(k), C)}%` : ""}</div>
            ))}
          </div>
          <div className="legend">
            {([["Pública", "var(--ocean)"], ["Privada", "var(--navy-mid)"], ["Terciario", "var(--ocean-light)"], ["Exterior", "var(--terra)"]] as const).map(([k, c]) => <span key={k}><i style={{ background: c }} />{k} · {sp(k)} ({pct(sp(k), C)}%)</span>)}
          </div>
        </div>
        <div className="panel">
          <h4>Demanda esperada por institución</h4>
          {univ.slice(0, 6).map(([u, n], i) => (
            <div className="rank" key={u}><span className="i">{String(i + 1).padStart(2, "0")}</span><span>{u}<span className="tag">{tipoU(u)}</span></span><span className="n">{pct(n, C)}%</span></div>
          ))}
        </div>
      </Q>

      <Q n="10" q="¿Qué planean hacer al terminar el secundario?"
        ans={<>El <b>{trabajan}%</b> planea estudiar y trabajar al mismo tiempo, y la modalidad preferida es <b>{modalidad[0]?.[0].toLowerCase()}</b> ({pct(modalidad[0]?.[1] ?? 0, C)}%).<span className="act">→ Dato clave para la oferta de horarios, modalidades híbridas y becas.</span></>}>
        <div className="panel"><h4>Plan al egresar · {iniciados.length} alumnos</h4><Bars data={planes} total={NP} showN /></div>
        <div className="panel"><h4>Modalidad de cursada preferida · {comp.length} alumnos</h4><Bars data={modalidad} total={C} color="var(--navy-mid)" /></div>
      </Q>
    </>
  );
}
