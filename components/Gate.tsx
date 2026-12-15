"use client";
import { useEffect, useRef, useState } from "react";
import { TimonMark } from "./Logo";

export const PASSWORD = "timon2026";

export default function Gate({ titulo, detalle, onOk }: { titulo: string; detalle: string; onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  function entrar(e: React.FormEvent) {
    e.preventDefault();
    if (pw === PASSWORD) onOk();
    else { setErr("Contraseña incorrecta. Probá de nuevo."); setShake(true); setTimeout(() => setShake(false), 400); }
  }
  return (
    <div className="gate-page">
      <form className={`pw card ${shake ? "shake" : ""}`} onSubmit={entrar}>
        <div className="lock"><TimonMark size={30} color="#F5EDE0" /></div>
        <div className="eyebrow" style={{ marginBottom: 6 }}>Contenido protegido</div>
        <h3>{titulo}</h3>
        <p>{detalle}</p>
        <input ref={ref} className="pw-input" type="password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} />
        <div className="err">{err}</div>
        <button className="btn primary lg" style={{ width: "100%" }} type="submit">Ingresar</button>
      </form>
    </div>
  );
}
