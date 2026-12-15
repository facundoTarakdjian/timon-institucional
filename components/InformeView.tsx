"use client";
import { useEffect, useState } from "react";
import { ALUMNOS } from "@/lib/data";
import Gate from "./Gate";
import ViewBar from "./ViewBar";

export default function InformeView({ id }: { id: string }) {
  const a = ALUMNOS.find((x) => x.id === id);
  const [ok, setOk] = useState(false);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!ok || !a) return;
    let url = "";
    fetch("/informe-ejemplo.html").then((r) => r.text()).then((html) => {
      // Demo: el mismo informe de ejemplo, personalizado con el nombre del alumno.
      const out = html
        .replace('"name":"Facundo"', `"name":${JSON.stringify(a.nombre)}`)
        .replace(/<title>[^<]*<\/title>/, `<title>${a.nombre} - Resultado Timon - 2026</title>`);
      url = URL.createObjectURL(new Blob([out], { type: "text/html" }));
      setSrc(url);
    });
    document.title = `${a.nombre} ${a.apellido} · Informe · Timon`;
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [ok, a]);

  if (!a) return <div className="gate-page"><div className="card pw"><h3>Alumno no encontrado</h3></div></div>;
  if (a.estado !== "completado") return (
    <div className="gate-page"><div className="card pw"><h3>El informe todavía no está listo</h3><p>{a.nombre} va por el módulo {a.modulo + 1} de 13. El informe se genera al completar el proceso.</p></div></div>
  );
  if (!ok) return <Gate titulo={`Informe de ${a.nombre} ${a.apellido}`} detalle="El informe contiene información sensible del alumno. Ingresá la contraseña del equipo de orientación para verlo." onOk={() => setOk(true)} />;
  return (
    <>
      <ViewBar a={a} vista="informe" />
      {src ? <iframe className="report-frame" src={src} title={`Informe de ${a.nombre}`} /> : <div className="raw-wrap muted">Cargando informe…</div>}
    </>
  );
}
