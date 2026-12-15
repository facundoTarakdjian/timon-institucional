"use client";
import { useState } from "react";
import { Alumno, INSTITUCION } from "@/lib/data";
import { useLiberados } from "@/lib/liberados";
import { TimonMark } from "./Logo";
import ConfirmLiberar from "./Confirm";

export default function ViewBar({ a, vista }: { a: Alumno; vista: "informe" | "respuestas" }) {
  const { liberados, liberar } = useLiberados();
  const [conf, setConf] = useState(false);
  const [toast, setToast] = useState("");
  const done = a.estado === "completado";
  const lib = liberados.has(a.id);
  return (
    <>
      <div className="viewbar">
        <div className="l">
          <TimonMark size={24} />
          <b>{a.nombre} {a.apellido}</b>
          <span>{vista === "informe" ? "Informe individual" : "Preguntas y respuestas en crudo"} · {a.division} · {INSTITUCION}</span>
        </div>
        <div className="r">
          {done && (lib
            ? <button className="btn ok" disabled>✓ Informe liberado</button>
            : <button className="btn primary" disabled={!a.consentimiento} title={a.consentimiento ? "" : "Falta el consentimiento familiar"} onClick={() => setConf(true)}>Liberar informe</button>)}
          <button className="btn" onClick={() => window.close()}>Cerrar ✕</button>
        </div>
      </div>
      {conf && <ConfirmLiberar alumno={a} onCancel={() => setConf(false)} onOk={() => {
        liberar(a.id); setConf(false); setToast(`Informe liberado. ${a.nombre} ya puede verlo en su cuenta de Timon.`); setTimeout(() => setToast(""), 3500);
      }} />}
      {toast && <div className="toast">✓ {toast}</div>}
    </>
  );
}
