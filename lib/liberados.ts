"use client";
import { useCallback, useEffect, useState } from "react";
import { ALUMNOS } from "./data";

const KEY = "timon-demo-liberados";
const inicial = () => new Set(ALUMNOS.filter((a) => a.liberadoInicial).map((a) => a.id));

function leer(): Set<string> {
  try { const s = localStorage.getItem(KEY); if (s) return new Set(JSON.parse(s)); } catch {}
  return inicial();
}

/** Estado de informes liberados, compartido entre pestañas del mismo navegador. */
export function useLiberados() {
  const [liberados, setLiberados] = useState<Set<string>>(inicial);
  useEffect(() => {
    setLiberados(leer());
    const h = (e: StorageEvent) => { if (e.key === KEY || e.key === null) setLiberados(leer()); };
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);
  const liberar = useCallback((id: string) => {
    const s = leer(); s.add(id);
    try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch {}
    setLiberados(s);
  }, []);
  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch {}
    setLiberados(inicial());
  }, []);
  return { liberados, liberar, reset };
}
